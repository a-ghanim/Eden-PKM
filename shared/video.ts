/** The player for a video link, or null when its site has none that other pages may show. */
export function videoOf(link: string): { src: string; tall?: boolean } | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  const parts = url.pathname.split("/").filter(Boolean);
  if (host === "youtube.com" || host === "youtu.be") {
    const id = host === "youtu.be" ? parts[0] : url.searchParams.get("v") ?? (/^(shorts|live|embed)$/.test(parts[0] ?? "") ? parts[1] : "");
    if (!/^[\w-]{11}$/.test(id ?? "")) return null;
    const start = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(url.searchParams.get("t") ?? "");
    const at = start ? Number(start[1] ?? 0) * 3600 + Number(start[2] ?? 0) * 60 + Number(start[3] ?? 0) : 0;
    return { src: `https://www.youtube-nocookie.com/embed/${id}${at ? `?start=${at}` : ""}`, tall: parts[0] === "shorts" };
  }
  if (host === "vimeo.com") {
    const id = parts.find((p) => /^\d{5,}$/.test(p));
    return id ? { src: `https://player.vimeo.com/video/${id}?dnt=1` } : null;
  }
  if (host === "tiktok.com") {
    const id = parts[parts.indexOf("video") + 1];
    return parts.includes("video") && /^\d+$/.test(id ?? "") ? { src: `https://www.tiktok.com/player/v1/${id}`, tall: true } : null;
  }
  return null;
}
