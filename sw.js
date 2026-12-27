/* 마이 잉글리쉬룸 서비스 워커 — 네트워크 우선, 오프라인 시 캐시 대체 */
const CACHE = "my-english-room-v26";
const SHELL = ["./", "./index.html", "./parent.html", "./parent-manifest.json", "./manifest.json", "./icon-192.png", "./icon-512.png", "./assets/open-book.png", "./assets/pencil.png", "./assets/book-stack.png", "./assets/potted-plant.png", "./assets/notebook.png", "./assets/highlighters.png", "./assets/books-headphones.png", "./audio/manifest.json", "./audio/words/w01.mp3", "./audio/words/w02.mp3", "./audio/words/w03.mp3", "./audio/words/w04.mp3", "./audio/words/w05.mp3", "./audio/words/w06.mp3", "./audio/words/w07.mp3", "./audio/words/w08.mp3", "./audio/words/w09.mp3", "./audio/words/w10.mp3", "./audio/words/w14.mp3", "./audio/words/w15.mp3", "./audio/words/w17.mp3", "./audio/words/w18.mp3", "./audio/words/w19.mp3", "./audio/words/w26.mp3", "./audio/words/w27.mp3", "./audio/words/w28.mp3", "./audio/words/w29.mp3", "./audio/words/w30.mp3", "./audio/words/w31.mp3", "./audio/words/w35.mp3", "./audio/words/w36.mp3", "./audio/words/w38.mp3", "./audio/words/w39.mp3", "./audio/words/w40.mp3", "./audio/words/w41.mp3", "./audio/words/w42.mp3", "./audio/words/w45.mp3", "./audio/words/w46.mp3", "./audio/questions/g11.mp3", "./audio/questions/g12.mp3", "./audio/questions/g13.mp3", "./audio/questions/g14.mp3", "./audio/questions/g21.mp3", "./audio/questions/g22.mp3", "./audio/questions/g23.mp3", "./audio/questions/g24.mp3", "./audio/questions/g32.mp3", "./audio/questions/g34.mp3", "./audio/questions/r11.mp3", "./audio/questions/r12.mp3", "./audio/questions/r13.mp3", "./audio/questions/r14.mp3", "./audio/questions/r21.mp3", "./audio/questions/r22.mp3", "./audio/questions/r23.mp3", "./audio/questions/r24.mp3", "./audio/questions/r32.mp3", "./audio/questions/r33.mp3", "./audio/questions/w11.mp3", "./audio/questions/w12.mp3", "./audio/questions/w13.mp3", "./audio/questions/w14.mp3", "./audio/questions/w15.mp3", "./audio/questions/w16.mp3", "./audio/questions/w17.mp3", "./audio/questions/w21.mp3", "./audio/questions/w22.mp3", "./audio/questions/w23.mp3", "./audio/questions/w24.mp3", "./audio/questions/w31.mp3", "./audio/questions/w32.mp3", "./audio/questions/w33.mp3", "./audio/questions/w34.mp3", "./audio/listening/l11-s1.mp3", "./audio/listening/l11-s2.mp3", "./audio/listening/l12-s1.mp3", "./audio/listening/l12-s2.mp3", "./audio/listening/l13-s1.mp3", "./audio/listening/l13-s2.mp3", "./audio/listening/l13-s3.mp3", "./audio/listening/l21-s1.mp3", "./audio/listening/l21-s2.mp3", "./audio/listening/l22-s1.mp3", "./audio/listening/l22-s2.mp3", "./audio/listening/l23-s1.mp3", "./audio/listening/l23-s2.mp3", "./audio/listening/l31-s1.mp3", "./audio/listening/l31-s2.mp3", "./audio/listening/l31-s3.mp3", "./audio/listening/l32-s1.mp3", "./audio/listening/l32-s2.mp3", "./data/vocab_pool.json", "./data/grammar_curriculum_v4.json", "./data/reading_types_v4.json"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.indexOf("my-english-room-") === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // API(Supabase)·CDN 폰트 등 외부 요청은 캐시하지 않고 Network Only
  if (url.origin !== location.origin || /(^|\.)supabase\.co$/i.test(url.hostname)) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((m) => {
          if (m) return m;
          if (req.mode === "navigate") {
            return url.pathname.endsWith("/parent.html") ? caches.match("./parent.html") : caches.match("./index.html");
          }
          return undefined;
        })
      )
  );
});
