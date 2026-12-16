import fs from "node:fs";

const file = "src/main.tsx";
let code = fs.readFileSync(file, "utf8");

if (code.includes("import MissionControl")) {
  console.log("Mission Control already installed.");
  process.exit(0);
}

const start = code.indexOf('<div className="bar"');
const end = code.indexOf('<Content id={w.id}', start);

if (
  start < 0 ||
  end < 0 ||
  !code.includes('<div className="desktop">')
) {
  throw Error(
    "Source structure differs. No changes made."
  );
}

const bar = `
<div className="bar">

  <div className="mc-drag"
    onPointerDown={e => {
      if(e.button !== 0) return;

      e.stopPropagation();
      e.preventDefault();

      const handle = e.currentTarget;
      const panel = handle.closest(".window") as HTMLElement;
      const desktop = panel.parentElement!;

      if(panel.classList.contains("maximized")) return;

      const sx = e.clientX;
      const sy = e.clientY;
      const x = panel.offsetLeft;
      const y = panel.offsetTop;

      W(old => old.map(v => v.id === w.id
        ? {...v, z: Math.max(10,...old.map(a=>a.z))+1}
        : v
      ));

      handle.setPointerCapture(e.pointerId);

      handle.onpointermove = ev => {
        W(old => old.map(v => v.id === w.id
          ? {
              ...v,
              x: Math.max(0, Math.min(
                desktop.clientWidth-panel.offsetWidth,
                x+ev.clientX-sx
              )),
              y: Math.max(0, Math.min(
                desktop.clientHeight-panel.offsetHeight,
                y+ev.clientY-sy
              ))
            }
          : v
        ));
      };

      const stop = () => {
        handle.onpointermove = null;
        handle.onpointerup = null;
        handle.onpointercancel = null;
        handle.onlostpointercapture = null;

        if(handle.hasPointerCapture(e.pointerId)) {
          handle.releasePointerCapture(e.pointerId);
        }
      };

      handle.onpointerup = stop;
      handle.onpointercancel = stop;
      handle.onlostpointercapture = stop;
    }}
  >
    {apps.find(a=>a[0]===w.id)?.[fa?3:2]}
  </div>

  <div className="mc-actions"
    onPointerDown={e=>e.stopPropagation()}
  >

    <button
      type="button"
      title="Minimize"
      onClick={e=>{
        e.stopPropagation();
        W(old=>old.map(v=>v.id===w.id
          ? {...v,min:true}
          : v
        ));
      }}
    >_</button>

    <button
      type="button"
      title="Maximize"
      onClick={e=>{
        e.stopPropagation();
        e.currentTarget.closest(".window")
          ?.classList.toggle("maximized");
      }}
    >□</button>

    <button
      type="button"
      title="Close"
      onClick={e=>{
        e.stopPropagation();
        W(old=>old.filter(v=>v.id!==w.id));
      }}
    >×</button>

  </div>
</div>
`;

code = code.slice(0,start) + bar + code.slice(end);

code = code.replace(
  '<div className="desktop">',
  `<div className="desktop">
    <MissionControl
      fa={fa}
      open={open}
      tile={()=>W(old=>{
        const d=document.querySelector(".desktop") as HTMLElement;
        const cols=Math.max(1,Math.floor((d.clientWidth-220)/360));

        return old.map((v,i)=>({
          ...v,
          min:false,
          x:Math.min(
            Math.max(0,d.clientWidth-360),
            220+(i%cols)*360
          ),
          y:Math.min(
            Math.max(0,d.clientHeight-180),
            45+Math.floor(i/cols)*210
          )
        }));
      })}
    />
  `
);

code = 'import MissionControl from "./MissionControl";\n' + code;

const marker = "box(0,-.2,0,18,.4,18,'#373b3d');";

if(code.includes(marker)) {
  code = code.replace(marker, marker + `
    for(let i=-8;i<=8;i++){
      box(i,.015,0,.025,.02,16,'#20272a');
      box(0,.015,i,16,.02,.025,'#20272a');
    }

    for(let i=-7;i<=7;i+=2){
      box(i,3,-3.6,.035,6,.05,'#222b30');
    }

    for(let i=0;i<5;i++){
      box(5.5,1+i*.55,-2,.9,.42,.6,'#303a3e','signal');
      box(5.5,1+i*.55,-1.68,.65,.06,.02,'#8bd5a6','signal');
    }

    box(-3,1.5,.4,.4,.18,.4,'#d7c6a5');
    box(2,1.45,.7,.7,.08,.45,'#8d5035');
  `);

  console.log("Observatory details added.");
} else {
  console.log("Room marker not found. Room unchanged.");
}

fs.writeFileSync(file,code,"utf8");

console.log("====================================");
console.log(" ASTRAL OS / MISSION CONTROL READY");
console.log("====================================");

