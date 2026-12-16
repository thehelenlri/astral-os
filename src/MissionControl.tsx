import {usePersianText} from "./translate";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import "./mission-control.css";

function Earth() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current!;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, .1, 100);
    camera.position.z = 3.6;

    const material = new THREE.MeshStandardMaterial({
      color: 0xffffff
    });

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 48),
      material
    );

    scene.add(earth);
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));

    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(3, 2, 4);
    scene.add(light);

    let alive = true;

    new THREE.TextureLoader().load(
      "https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg",
      texture => {
        if (!alive) {
          texture.dispose();
          return;
        }

        texture.colorSpace = THREE.SRGBColorSpace;
        material.map = texture;
        material.needsUpdate = true;
      },
      undefined,
      () => material.color.set("#367a9a")
    );

    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    el.appendChild(renderer.domElement);

    const resize = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();

    let frame = 0;

    function animate() {
      frame = requestAnimationFrame(animate);
      earth.rotation.y += .003;
      renderer.render(scene, camera);
    }

    animate();

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      material.map?.dispose();
      material.dispose();
      earth.geometry.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="mc-earth" ref={ref}/>;
}

function Signal() {
  const [time, setTime] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(t => t + .2);
    }, 60);

    return () => clearInterval(timer);
  }, []);

  return (
    <svg viewBox="0 0 360 120">
      {Array.from({length: 12}, (_, i) =>
        <path key={i} d={`M${i*30} 0 V120`}
          stroke="#203c35" strokeWidth=".5"/>
      )}

      {Array.from({length: 6}, (_, i) =>
        <path key={i} d={`M0 ${i*20} H360`}
          stroke="#203c35" strokeWidth=".5"/>
      )}

      <polyline
        fill="none"
        stroke="#8dffd0"
        strokeWidth="1.5"
        points={Array.from({length: 180}, (_, i) =>
          `${i*2},${60 +
            Math.sin(i*2+time)*8 +
            Math.sin(i*.7+time)*42 *
            Math.exp(-((i-90)**2)/180)
          }`
        ).join(" ")}
      />
    </svg>
  );
}

function Orbits() {
  const [time, setTime] = useState(0);

  const colors = [
    "#b9a99b", "#d9b477", "#65a9df", "#c46c48",
    "#dfb47d", "#e7d09e", "#85c6ca", "#6389c5"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(t => t + .025);
    }, 40);

    return () => clearInterval(timer);
  }, []);

  return (
    <svg viewBox="0 0 360 200">
      <circle cx="180" cy="100" r="11" fill="#ffce78"/>
      {colors.map((color, i) => {
        const r = 23 + i*19;
        const a = time/(i+1) + i*2;

        return (
          <g key={i}>
            <ellipse
              cx="180" cy="100"
              rx={r} ry={r*.52}
              fill="none"
              stroke="#60736e"
              strokeDasharray="2 4"
            />
            <circle
              cx={180+Math.cos(a)*r}
              cy={100+Math.sin(a)*r*.52}
              r={i===4 ? 6 : 3.5}
              fill={color}
            />
          </g>
        );
      })}
    </svg>
  );
}

export default function MissionControl({
  fa,
  open,
  tile
}: {
  fa: boolean;
  open: (id: string) => void;
  tile: () => void;
}) {
  const [now, N] = useState(Date.now());
      const [apod, A] = useState<any>(null);

  const apodTitle = usePersianText(apod?.title || "", fa);
  const apodDescription = usePersianText(apod?.explanation || "", fa);
  const [nasaStatus, NS] = useState("loading");
  const [iss, I] = useState<any>(null);
  const [video, V] = useState("");
  const [cinema, C] = useState(false);
  const [fx, F] = useState(true);
  const [logs, L] = useState([
    "[ OK ] ASTRAL OS INITIALIZED",
    "[ OK ] MISSION CONTROL READY",
    "[ -- ] CONNECTING TO NASA"
  ]);
  const [cmd, Q] = useState("");

  const tr = (en: string, persian: string) =>
    fa ? persian : en;

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const clock = setInterval(() => N(Date.now()), 1000);

    const get = async (
      url: string,
      callback: (data: any) => void
    ) => {
      try {
        const response = await fetch(url, {
          signal: controller.signal
        });

        if (!response.ok) throw Error();

        const data = await response.json();

        if (active) callback(data);
      } catch {
        // Keep the dashboard usable when an API is unavailable.
      }
    };

    // ASTRAL_NASA_V42
    let nasaBusy = false;

    const pollNASA = async () => {
      if (!active || nasaBusy) return;
      nasaBusy = true;

      try {
        const key = import.meta.env.VITE_NASA_API_KEY || "DEMO_KEY";

        const response = await fetch(
          "https://api.nasa.gov/planetary/apod?thumbs=true&api_key=" +
          encodeURIComponent(key),
          { signal: controller.signal }
        );

        if (!response.ok) throw new Error(String(response.status));

        const data = await response.json();

        if (!data.url || !data.title) throw new Error("Invalid APOD");

        if (!active) return;

        A(data);
        NS("online");

        try {
          localStorage.setItem("astral-apod-cache", JSON.stringify(data));
        } catch {}

        L(old => [...old.slice(-30), "[ OK ] NASA APOD RECEIVED"]);

      } catch {
        if (!active) return;

        try {
          const saved = localStorage.getItem("astral-apod-cache");

          if (saved) {
            const cached = JSON.parse(saved);

            if (cached.url && cached.title) {
              A(cached);
              NS("cached");
              return;
            }
          }
        } catch {}

        try {
          const response = await fetch(
            "https://images-api.nasa.gov/search?q=nebula&media_type=image&page_size=10",
            { signal: controller.signal }
          );

          if (!response.ok) throw new Error("Archive unavailable");

          const data = await response.json();

          const item = data.collection.items.find(
            (x: any) => x.links?.[0]?.href && x.data?.[0]
          );

          if (!item) throw new Error("No archive images");

          if (!active) return;

          A({
            media_type: "image",
            url: item.links[0].href.replace(/^http:/, "https:"),
            title: item.data[0].title,
            explanation: item.data[0].description,
            date: item.data[0].date_created?.slice(0, 10)
          });

          NS("archive");

        } catch {
          if (active) NS("offline");
        }

      } finally {
        nasaBusy = false;
      }
    };

    pollNASA();
    const nasaTimer = setInterval(pollNASA, 300000);


    const pollISS = () => get(
      "https://api.wheretheiss.at/v1/satellites/25544",
      I
    );

    pollISS();
    const poll = setInterval(pollISS, 15000);

    get(
      "https://images-api.nasa.gov/search?q=nebula%20visualization&media_type=video&page_size=5",
      data => {
        const id = data.collection.items[0]?.data[0]?.nasa_id;
        if (!id) return;

        get(
          "https://images-api.nasa.gov/asset/" +
          encodeURIComponent(id),
          asset => {
            const urls: string[] =
              asset.collection.items.map((x: any) => x.href);

            const url =
              urls.find(x => /~medium\.mp4$/i.test(x)) ||
              urls.find(x => /\.mp4$/i.test(x));

            if (url) V(url.replace(/^http:/, "https:"));
          }
        );
      }
    );

    return () => {
      active = false;
      controller.abort();
      clearInterval(clock);
      clearInterval(poll); clearInterval(nasaTimer);
    };
  }, []);

  useEffect(() => {
    const desktop = document.querySelector(".desktop");

    desktop?.classList.toggle("mc-cinema", cinema);
    desktop?.classList.toggle("mc-fx", fx);

    return () => {
      desktop?.classList.remove("mc-cinema", "mc-fx");
    };
  }, [cinema, fx]);

  useEffect(() => {
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") C(false);
    };

    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, []);

  const next = new Date(now);
  next.setUTCHours(24, 0, 0, 0);
  const left = Math.floor((+next-now)/1000);

  function execute() {
    const [action, target] = cmd.trim().toLowerCase().split(" ");

    const modules = [
      "solar", "stars", "scope", "black",
      "gravity", "archive", "scale", "galaxy",
      "nasa", "history", "signal", "mission",
      "game", "terminal"
    ];

    if (action === "open" && modules.includes(target)) {
      open(target);
      L(old => [...old, "[ OK ] OPEN / " + target]);
    } else if (action === "clear") {
      L([]);
    } else if (action === "status") {
      L(old => [...old, "SYSTEM READY / UTC " +
        new Date(now).toISOString().slice(11,19)]);
    } else if (action === "tile") {
      tile();
    } else if (action === "cinema") {
      C(v => !v);
    } else {
      L(old => [...old,
        "COMMANDS: help | status | clear | tile | cinema | open solar"
      ]);
    }

    Q("");
  }

  return (
    <>
      <div className="mc-back">
        {video && (
          <video src={video} autoPlay muted loop playsInline/>
        )}
      </div>

      <div className="mc-tools">
        <button onClick={tile}>▦ {tr("TILE WINDOWS","مرتب‌سازی پنجره‌ها")}</button>
        <button onClick={() => F(v => !v)}>
          CRT {fx ? "ON" : "OFF"}
        </button>
        <button onClick={() => C(v => !v)}>
          {cinema ? tr("EXIT CINEMA","خروج از سینما") : tr("CINEMA","حالت سینما")}
        </button>
        <button onClick={() => {
          if (document.fullscreenElement) {
            document.exitFullscreen?.().catch(() => {});
          } else {
            document.documentElement.requestFullscreen?.().catch(() => {});
          }
        }}>⛶ {tr("FULLSCREEN","تمام صفحه")}</button>
      </div>

      <div className="mc-grid">

        <section className="mc-panel mc-apod">
          <h3>01 / {tr("DEEP SPACE — APOD", "تصویر نجومی روز")}</h3>

          {apod?.media_type === "image" ? (
            <img src={apod.url} alt={apod.title}/>
          ) : (
            <div className="mc-placeholder">
              <a href={apod?.url || "https://apod.nasa.gov/"}
                target="_blank" rel="noreferrer">
                {apod ? tr("OPEN NASA VIDEO","نمایش ویدیوی ناسا") : tr("NASA APOD / LOADING OR OFFLINE","در انتظار اتصال به ناسا")}
              </a>
            </div>
          )}

          <div className={"nasa-status nasa-" + nasaStatus}>
  {nasaStatus === "online"
    ? tr("LIVE NASA APOD", "دریافت مستقیم از ناسا")
    : nasaStatus === "cached"
    ? tr("CACHED APOD", "آخرین تصویر ذخیره‌شده")
    : nasaStatus === "archive"
    ? tr("NASA ARCHIVE / FALLBACK", "تصویر جایگزین از آرشیو ناسا")
    : nasaStatus === "offline"
    ? tr("NASA OFFLINE / RETRY IN 5 MIN", "قطع ارتباط با ناسا")
    : tr("CONNECTING TO NASA", "در حال اتصال به ناسا")}
</div>
          <h4>{apodTitle || tr("DEEP SPACE OBSERVATION","رصد اعماق فضا")}</h4>
          <p>{apodDescription || tr("Awaiting archive data...","در انتظار دریافت اطلاعات آرشیو...")}</p>
          <small>{apod?.date} {apod?.copyright}</small>

          <button onClick={() => open("nasa")}>
            {tr("OPEN NASA ARCHIVE","باز کردن آرشیو ناسا")}
          </button>
        </section>

        <section className="mc-panel">
          <h3>02 / {tr("EARTH TELEMETRY", "پایش زمین")}</h3>
          <Earth/>

          <div className="mc-label">{tr("ISS TRACKING / ONLINE DATA","ردیابی ایستگاه فضایی")}</div>

          {iss ? (
            <>
              <svg viewBox="0 0 360 180" className="mc-map">
                <path d="M0 90 H360 M180 0 V180" stroke="#567"/>
                <circle cx={iss.longitude+180}
                  cy={90-iss.latitude} r="10"
                  fill="none" stroke="#ffd08a"/>
                <circle cx={iss.longitude+180}
                  cy={90-iss.latitude} r="4" fill="#ffd08a"/>
              </svg>
              <p>LAT: {iss.latitude.toFixed(2)}°</p>
              <p>LON: {iss.longitude.toFixed(2)}°</p>
              <p>ALT: {Math.round(iss.altitude)} KM</p>
              <p>VEL: {Math.round(iss.velocity)} KM/H</p>
              <small>
                UPDATED / {new Date(iss.timestamp*1000)
                  .toISOString().slice(11,19)} UTC
              </small>
            </>
          ) : (
            <p>{tr("ISS / DATA UNAVAILABLE OR LOADING","در انتظار اطلاعات ایستگاه فضایی")}</p>
          )}
        </section>

        <section className="mc-panel">
          <h3>03 / {tr("SIGNAL ANALYZER", "تحلیل سیگنال")}</h3>
          <div className="mc-label">FREQ / 1420 MHz</div>
          <Signal/>
          <p>{tr("SIMULATED RADIO SIGNAL","سیگنال رادیویی شبیه‌سازی‌شده")}</p>
          <button onClick={() => open("signal")}>{tr("SCAN SIGNAL","اسکن سیگنال")}</button>
        </section>

        <section className="mc-panel">
          <h3>04 / {tr("ORBITAL TRACKING", "مدار سیارات")}</h3>
          <Orbits/>
          <p>{tr("08 OBJECTS / ILLUSTRATIVE MODEL","۸ سیاره / مدل نمایشی")}</p>
          <button onClick={() => open("solar")}>
            {tr("OPEN SOLAR SYSTEM","باز کردن منظومه شمسی")}
          </button>
        </section>

        <section className="mc-panel">
          <h3>05 / {tr("OBSERVATORY CLOCK", "ساعت رصدخانه")}</h3>

          <div className="mc-clock">
            {new Date(now).toISOString().slice(11,19)}
          </div>

          <div className="mc-label">{tr("UNIVERSAL TIME / UTC","زمان جهانی")}</div>
          <p>{new Date(now).toISOString().slice(0,10)}</p>

          <div className="mc-divider"/>

          <small>{tr("NEXT DAILY RESET","زمان باقی‌مانده تا روز بعد")}</small>
          <h4>
            {Math.floor(left/3600)}H :
            {Math.floor(left%3600/60)}M :
            {left%60}S
          </h4>

          <div className="mc-label">● {tr("SYSTEM ACTIVE","سیستم فعال")}</div>
        </section>

        <section className="mc-panel">
          <h3>06 / {tr("SYSTEM TERMINAL", "ترمینال سیستم")}</h3>

          <pre className="mc-terminal">
            {logs.slice(-8).join("\n")}
          </pre>

          <form onSubmit={e => {
            e.preventDefault();
            execute();
          }}>
            <input value={cmd}
              onChange={e => Q(e.target.value)}
              placeholder="> help"/>
            <button type="submit">{tr("RUN","اجرا")}</button>
          </form>
        </section>

      </div>
    </>
  );
}
