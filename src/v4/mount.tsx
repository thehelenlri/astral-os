import {createRoot} from "react-dom/client";
import AstralV4 from "./AstralV4";

const mount=document.createElement("div");
mount.id="astral-v4-mount";
document.body.appendChild(mount);

createRoot(mount).render(<AstralV4/>);
