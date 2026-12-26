/**
 * What a visitor's network address counts as in a limit. One home line or phone is handed a whole IPv6 /64 and
 * can use any address in it, so the first four groups stand for all of them. An IPv4 address counts whole.
 */
export function addressKey(address: string): string {
  // IPv4, or a stand-in such as "local".
  if (!address.includes(":")) return address;
  const [head, tail] = address.toLowerCase().split("%")[0].split("::");
  // A dotted ending (an IPv4 address written inside an IPv6 one) is two groups.
  const groups = (part = "") =>
    part.split(":").filter(Boolean).flatMap((group) => {
      if (!group.includes(".")) return [parseInt(group, 16)];
      const [a, b, c, d] = group.split(".").map(Number);
      return [(a << 8) | b, (c << 8) | d];
    });
  const left = groups(head);
  const right = groups(tail);
  // "::" stands for as many zero groups as make eight.
  const all = tail === undefined ? left : [...left, ...Array<number>(Math.max(0, 8 - left.length - right.length)).fill(0), ...right];
  if (all.length !== 8 || all.some(Number.isNaN)) return address;
  // ::ffff:1.2.3.4 is an IPv4 address, and keeps all of itself.
  if (all.slice(0, 5).every((group) => group === 0) && all[5] === 0xffff) return [all[6] >> 8, all[6] & 255, all[7] >> 8, all[7] & 255].join(".");
  return `${all.slice(0, 4).map((group) => group.toString(16)).join(":")}::/64`;
}
