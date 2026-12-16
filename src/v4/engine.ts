import * as Astronomy from "astronomy-engine";

export const planets = [
  Astronomy.Body.Mercury,
  Astronomy.Body.Venus,
  Astronomy.Body.Earth,
  Astronomy.Body.Mars,
  Astronomy.Body.Jupiter,
  Astronomy.Body.Saturn,
  Astronomy.Body.Uranus,
  Astronomy.Body.Neptune
];

export function planetPositions() {
  const date = new Date();

  return planets.map(body => {
    const v = Astronomy.HelioVector(body, date);

    return {
      name: String(body),
      x: v.x,
      y: v.y,
      z: v.z,
      distance: Math.hypot(v.x,v.y,v.z)
    };
  });
}

export function moonData() {
  const angle = Astronomy.MoonPhase(new Date());

  const names = [
    "New Moon",
    "Waxing Crescent",
    "First Quarter",
    "Waxing Gibbous",
    "Full Moon",
    "Waning Gibbous",
    "Last Quarter",
    "Waning Crescent"
  ];

  return {
    angle,
    phase: names[Math.round(angle/45)%8],
    illumination: (1-Math.cos(angle*Math.PI/180))/2
  };
}

export function lunarEvents() {
  const events = [];
  let q = Astronomy.SearchMoonQuarter(new Date());

  for(let i=0;i<8;i++){
    events.push({
      title: ["New Moon","First Quarter","Full Moon","Last Quarter"][q.quarter],
      date: q.time.date.toISOString()
    });

    q = Astronomy.NextMoonQuarter(q);
  }

  return events;
}

export function read<T>(key:string,fallback:T):T {
  try {
    const value = localStorage.getItem("astral-v4-"+key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key:string,value:unknown) {
  try {
    localStorage.setItem("astral-v4-"+key,JSON.stringify(value));
  } catch {}
}

export function beep(freq=440,duration=.08) {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type="square";
    osc.frequency.value=freq;
    gain.gain.value=.025;

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    gain.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+duration);
    osc.stop(ctx.currentTime+duration);
    osc.onended=()=>{void ctx.close()};
  } catch {}
}
