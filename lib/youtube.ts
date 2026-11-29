export function extractYouTubeId(url: string) {
  const value = url.trim();
  if (!value) return "";
  const patterns = [
    /(?:youtube\.com\/watch\?[^#]*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = value.match(pattern);
    if (match?.[1]) return match[1];
  }
  return "";
}

export function isYouTubeUrl(url: string) {
  return Boolean(extractYouTubeId(url));
}

export function youtubeWatchUrl(url: string) {
  const id = extractYouTubeId(url);
  return id ? `https://www.youtube.com/watch?v=${id}` : url.trim();
}

export function youtubeThumbnailUrl(url: string) {
  const id = extractYouTubeId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
}

export async function fetchYouTubeTitle(url: string) {
  const watch = youtubeWatchUrl(url);
  if (!extractYouTubeId(watch)) return "";
  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watch)}&format=json`,
    );
    if (!response.ok) return "";
    const data = (await response.json()) as { title?: string };
    return String(data.title ?? "").trim();
  } catch {
    return "";
  }
}

export type YouTubeBulkDraft = {
  youtubeUrl: string;
  title: string;
  occurredAt: string;
};

export function parseDateToken(token: string) {
  const value = token.trim();
  if (!value) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const match = value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!match) return "";
  const day = match[1].padStart(2, "0");
  const month = match[2].padStart(2, "0");
  const year = match[3];
  const d = Number(day);
  const m = Number(month);
  if (m < 1 || m > 12 || d < 1 || d > 31) return "";
  return `${year}-${month}-${day}`;
}

export function parseYouTubeBulkLines(raw: string): YouTubeBulkDraft[] {
  const seen = new Set<string>();
  const drafts: YouTubeBulkDraft[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const urlMatch = trimmed.match(
      /https?:\/\/[^\s,;|]+|(?:www\.)?youtu(?:\.be|be\.com)[^\s,;|]*/i,
    );
    const candidate = urlMatch?.[0] ?? trimmed;
    const withProtocol = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
    const youtubeUrl = youtubeWatchUrl(withProtocol);
    const id = extractYouTubeId(youtubeUrl);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const rest = urlMatch
      ? `${trimmed.slice(0, urlMatch.index)} ${trimmed.slice((urlMatch.index ?? 0) + urlMatch[0].length)}`
      : "";
    const tokens = rest
      .split(/[\s,;|]+/)
      .map((token) => token.trim())
      .filter(Boolean);
    let occurredAt = "";
    const titleParts: string[] = [];
    for (const token of tokens) {
      const date = parseDateToken(token);
      if (date && !occurredAt) {
        occurredAt = date;
      } else {
        titleParts.push(token);
      }
    }
    drafts.push({ youtubeUrl, title: titleParts.join(" "), occurredAt });
    if (drafts.length >= 500) break;
  }
  return drafts;
}
