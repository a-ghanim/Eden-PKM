import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import { BlockList, isIP } from "node:net";
import { Agent, fetch, type RequestInit, type Response } from "undici";

/** A saved link pointed somewhere the server must never reach: itself, the private network, cloud metadata. */
export class BlockedUrlError extends Error {
  constructor(message = "This address can't be saved.") {
    super(message);
    this.name = "BlockedUrlError";
  }
}

const blocked = new BlockList();
// IPv4: "this" network, private, carrier-grade NAT, loopback, link-local (cloud metadata), IETF and
// documentation ranges, benchmarking, multicast and reserved.
for (const [net, prefix] of [
  ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
  ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.0.2.0", 24], ["192.88.99.0", 24], ["192.168.0.0", 16],
  ["198.18.0.0", 15], ["198.51.100.0", 24], ["203.0.113.0", 24], ["224.0.0.0", 4], ["240.0.0.0", 4],
] as const) blocked.addSubnet(net, prefix, "ipv4");
// IPv6: unspecified, loopback and IPv4-compatible, NAT64, discard, IETF and Teredo, documentation,
// unique local, link-local, site-local and multicast.
for (const [net, prefix] of [
  ["::", 96], ["64:ff9b::", 96], ["100::", 64], ["2001::", 23], ["2001:db8::", 32],
  ["fc00::", 7], ["fe80::", 10], ["fec0::", 10], ["ff00::", 8],
] as const) blocked.addSubnet(net, prefix, "ipv6");

/** True for any address a fetch from the server must not reach, and for anything that isn't an address. */
export function isBlockedAddress(raw: string): boolean {
  const address = raw.replace(/^\[|\]$/g, "").split("%")[0].toLowerCase();
  const family = isIP(address);
  if (family === 4) return blocked.check(address, "ipv4");
  if (family !== 6) return true;
  // The URL parser writes every IPv6 form the same way, so an IPv4 address dressed as IPv6
  // (0:0:0:0:0:ffff:127.0.0.1, ::ffff:7f00:1) is caught and judged as the IPv4 address it is.
  const canonical = new URL(`http://[${address}]/`).hostname.slice(1, -1);
  const mapped = canonical.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mapped) {
    const hi = parseInt(mapped[1], 16);
    const lo = parseInt(mapped[2], 16);
    return blocked.check(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`, "ipv4");
  }
  return blocked.check(canonical, "ipv6");
}

type LookupCallback = (error: NodeJS.ErrnoException | null, address: string | LookupAddress[], family?: number) => void;

/**
 * Every name is checked at the moment it is resolved for the connection, so a name that resolves to a
 * public address when checked and a private one when used (DNS rebinding) is still refused.
 */
function guardedLookup(hostname: string, options: { all?: boolean } & Record<string, unknown>, callback: LookupCallback) {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "");
    const list = addresses as LookupAddress[];
    if (list.length === 0 || list.some((entry) => isBlockedAddress(entry.address))) {
      return callback(new BlockedUrlError(), "");
    }
    if (options.all) callback(null, list);
    else callback(null, list[0].address, list[0].family);
  });
}

const agent = new Agent({ connect: { lookup: guardedLookup as never } });

function assertAllowed(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new BlockedUrlError();
  if (url.username || url.password) throw new BlockedUrlError();
  // A literal address never goes through a lookup, so it is checked here.
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) && isBlockedAddress(host)) throw new BlockedUrlError();
}

const MAX_REDIRECTS = 5;

/**
 * Fetch a URL a reader gave us. Only public http(s) addresses are reached; each redirect is checked
 * again before it is followed.
 */
export async function safeFetch(input: string, init: RequestInit = {}): Promise<Response> {
  let url = new URL(input);
  for (let hop = 0; ; hop++) {
    assertAllowed(url);
    let response: Response;
    try {
      response = await fetch(url, { ...init, redirect: "manual", dispatcher: agent });
    } catch (error) {
      if ((error as { cause?: unknown })?.cause instanceof BlockedUrlError) throw (error as { cause: BlockedUrlError }).cause;
      throw error;
    }
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      await response.body?.cancel().catch(() => undefined);
      if (hop >= MAX_REDIRECTS) throw new Error("Too many redirects");
      url = new URL(location, url);
      continue;
    }
    return response;
  }
}
