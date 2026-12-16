const cache = new Map<string, {
  data: any;
  time: number;
}>();

const previews = new Map<string, HTMLImageElement>();

export async function cachedNASA(
  url: string,
  signal?: AbortSignal
): Promise<any> {
  const saved = cache.get(url);

  if (saved && Date.now() - saved.time < 1800000) {
    return saved.data;
  }

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("NASA unavailable");
  }

  const data = await response.json();

  if (cache.size >= 60) {
    const first = cache.keys().next().value;
    if (first) cache.delete(first);
  }

  cache.set(url, {
    data,
    time: Date.now()
  });

  return data;
}

export function preloadNASA(url?: string) {
  if (!url || previews.has(url)) return;

  if (previews.size >= 30) {
    const first = previews.keys().next().value;
    if (first) previews.delete(first);
  }

  const image = new Image();

  image.decoding = "async";
  image.setAttribute("fetchpriority", "low");

  image.onerror = () => previews.delete(url);

  previews.set(url, image);
  image.src = url;
}