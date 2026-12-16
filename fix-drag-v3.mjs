import fs from "node:fs";

const file = "src/main.tsx";
let code = fs.readFileSync(file, "utf8");

const start = code.indexOf(
  '<div className="bar" onPointerDown='
);

const end = code.indexOf(
  '<Content id={w.id}',
  start
);

if (start < 0 || end < 0) {
  throw new Error("Window title bar not found. No changes made.");
}

const titlebar = `
<div className="bar">
  <div
    className="drag-handle"
    onPointerDown={e => {
      if (e.button !== 0) return;

      e.preventDefault();
      e.stopPropagation();

      const handle = e.currentTarget;
      const panel = handle.closest(".window") as HTMLElement;
      const desktop = panel.parentElement!;

      const startX = e.clientX;
      const startY = e.clientY;
      const initialX = panel.offsetLeft;
      const initialY = panel.offsetTop;

      W(old => old.map(v => v.id === w.id
        ? {...v, z: Math.max(10, ...old.map(a => a.z)) + 1}
        : v
      ));

      handle.setPointerCapture(e.pointerId);

      handle.onpointermove = ev => {
        const x = Math.max(0, Math.min(
          desktop.clientWidth - panel.offsetWidth,
          initialX + ev.clientX - startX
        ));

        const y = Math.max(0, Math.min(
          desktop.clientHeight - panel.offsetHeight,
          initialY + ev.clientY - startY
        ));

        W(old => old.map(v => v.id === w.id
          ? {...v, x, y}
          : v
        ));
      };

      const stop = () => {
        handle.onpointermove = null;
        handle.onpointerup = null;
        handle.onpointercancel = null;
        handle.onlostpointercapture = null;

        if (handle.hasPointerCapture(e.pointerId)) {
          handle.releasePointerCapture(e.pointerId);
        }
      };

      handle.onpointerup = stop;
      handle.onpointercancel = stop;
      handle.onlostpointercapture = stop;
    }}
  >
    {apps.find(a => a[0] === w.id)?.[fa ? 3 : 2]}
  </div>

  <div className="window-actions"
    onPointerDown={e => e.stopPropagation()}
  >
    <button
      type="button"
      title="Minimize"
      onClick={e => {
        e.stopPropagation();
        W(old => old.map(v => v.id === w.id
          ? {...v, min: true}
          : v
        ));
      }}
    >_</button>

    <button
      type="button"
      title="Maximize"
      onClick={e => {
        e.stopPropagation();
        const panel = e.currentTarget.closest(".window");
        panel?.classList.toggle("maximized");
      }}
    >□</button>

    <button
      type="button"
      title="Close"
      className="close-window"
      onClick={e => {
        e.stopPropagation();
        W(old => old.filter(v => v.id !== w.id));
      }}
    >×</button>
  </div>
</div>
`;

code = code.slice(0, start) +
  titlebar +
  code.slice(end);

fs.writeFileSync(file, code, "utf8");
console.log("WINDOW MANAGER V3 INSTALLED");
