const CACHE = "astral-nasa-images-v44";
const LIMIT = 300;

self.addEventListener("install", event => {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", event => {
    const request = event.request;
    const url = new URL(request.url);

    const nasa =
        url.hostname === "nasa.gov" ||
        url.hostname.endsWith(".nasa.gov");

    if (
        request.method !== "GET" ||
        request.destination !== "image" ||
        !nasa
    ) return;

    event.respondWith((async () => {
        let cache;

        try {
            cache = await caches.open(CACHE);
            const saved = await cache.match(request);

            if (saved) return saved;
        } catch {}

        const response = await fetch(request);

        if (cache && (response.ok || response.type === "opaque")) {
            try {
                await cache.put(request, response.clone());

                const keys = await cache.keys();

                while (keys.length > LIMIT) {
                    await cache.delete(keys.shift());
                }
            } catch {}
        }

        return response;
    })());
});