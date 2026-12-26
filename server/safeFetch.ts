/** A saved link pointed somewhere the server must never reach: itself, the private network, cloud metadata. */
export class BlockedUrlError extends Error {
  constructor(message = "Orchard can’t open this address. Check it, or save a screenshot of the page.") {
    super(message);
    this.name = "BlockedUrlError";
  }
}

type Range = { bits: 32 | 128; base: bigint; prefix: number };

function ipv4ToBigInt(address: string): bigint | null {
  const parts = address.split(".");
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) return null;
  return parts.reduce((acc, p) => (acc << 8n) | BigInt(Number(p)), 0n);
}

/** A canonical IPv6 address (as the URL parser writes it) to its 128-bit value. */
function ipv6ToBigInt(address: string): bigint | null {
  if (!address.includes(":")) return null;
  let [head, tail] = address.split("::") as [string, string | undefined];
  const groups = (s: string | undefined) => (s ? s.split(":") : []);
  let left = groups(head);
  let right = groups(tail);
  // An embedded IPv4 tail (::ffff:127.0.0.1) becomes two groups.
  const last = (tail !== undefined ? right : left).at(-1);
  if (last?.includes(".")) {
    const v4 = ipv4ToBigInt(last);
    if (v4 === null) return null;
    const pair = [(v4 >> 16n).toString(16), (v4 & 0xffffn).toString(16)];
    if (tail !== undefined) right = [...right.slice(0, -1), ...pair];
    else left = [...left.slice(0, -1), ...pair];
  }
  const missing = 8 - left.length - right.length;
  if (tail === undefined ? missing !== 0 : missing < 0) return null;
  const all = [...left, ...Array(tail === undefined ? 0 : missing).fill("0"), ...right];
  if (all.some((g) => !/^[0-9a-f]{1,4}$/i.test(g))) return null;
  return all.reduce((acc, g) => (acc << 16n) | BigInt(parseInt(g, 16)), 0n);
}

function range(cidr: string): Range {
  const [net, prefix] = cidr.split("/");
  const v4 = ipv4ToBigInt(net);
  if (v4 !== null) return { bits: 32, base: v4, prefix: Number(prefix) };
  return { bits: 128, base: ipv6ToBigInt(net)!, prefix: Number(prefix) };
}

// IPv4: "this" network, private, carrier-grade NAT, loopback, link-local (cloud metadata), IETF and
// documentation ranges, benchmarking, multicast and reserved.
const V4 = [
  "0.0.0.0/8", "10.0.0.0/8", "100.64.0.0/10", "127.0.0.0/8", "169.254.0.0/16", "172.16.0.0/12",
  "192.0.0.0/24", "192.0.2.0/24", "192.88.99.0/24", "192.168.0.0/16", "198.18.0.0/15",
  "198.51.100.0/24", "203.0.113.0/24", "224.0.0.0/4", "240.0.0.0/4",
].map(range);
// IPv6: unspecified, loopback and IPv4-compatible, NAT64, discard, IETF and Teredo, documentation,
// unique local, link-local, site-local and multicast.
const V6 = [
  "::/96", "64:ff9b::/96", "100::/64", "2001::/23", "2001:db8::/32", "fc00::/7", "fe80::/10",
  "fec0::/10", "ff00::/8",
].map(range);

function inRange(value: bigint, r: Range): boolean {
  const shift = BigInt(r.bits - r.prefix);
  return value >> shift === r.base >> shift;
}

/** True for any address a fetch from the server must not reach, and for anything that isn't an address. */
export function isBlockedAddress(raw: string): boolean {
  const address = raw.replace(/^\[|\]$/g, "").split("%")[0].toLowerCase();
  const v4 = ipv4ToBigInt(address);
  if (v4 !== null) return V4.some((r) => inRange(v4, r));
  let v6: bigint | null;
  try {
    // The URL parser writes every IPv6 form the same way.
    v6 = ipv6ToBigInt(new URL(`http://[${address}]/`).hostname.slice(1, -1));
  } catch {
    return true;
  }
  if (v6 === null) return true;
  // An IPv4 address dressed as IPv6 (::ffff:127.0.0.1) is judged as the IPv4 address it is.
  if (v6 >> 32n === 0xffffn) {
    const inner = v6 & 0xffffffffn;
    return V4.some((r) => inRange(inner, r));
  }
  return V6.some((r) => inRange(v6!, r));
}

const isIpLiteral = (host: string) => ipv4ToBigInt(host) !== null || host.includes(":");

/**
 * Names that only ever mean this machine or the local network. On Cloudflare, a public name that
 * resolves to a private address is refused by the platform itself ("DNS points to prohibited IP").
 */
function isLocalName(host: string): boolean {
  return (
    !host.includes(".") ||
    host === "localhost" ||
    /\.(localhost|local|internal|lan|home\.arpa)$/.test(host)
  );
}

function assertAllowed(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new BlockedUrlError();
  if (url.username || url.password) throw new BlockedUrlError();
  // The URL parser has already turned 2130706433, 0x7f.1 and the like into dotted addresses.
  // A trailing dot ("localhost.") names the same host.
  const host = url.hostname.replace(/^\[|\]$/g, "").replace(/\.+$/, "").toLowerCase();
  if (isIpLiteral(host) ? isBlockedAddress(host) : isLocalName(host)) throw new BlockedUrlError();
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
    const response = await fetch(url, { ...init, redirect: "manual" });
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
