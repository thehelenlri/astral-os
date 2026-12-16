import fs from "node:fs";

const file = "src/main.tsx";
let code = fs.readFileSync(file, "utf8");

if (code.includes("function LegacyContent(")) {
  console.log("Upgrade already installed.");
  process.exit(0);
}

if (!code.includes("function Content(")) {
  throw new Error("Original Content component not found.");
}

code = code.replace(
  "function Content(",
  "function LegacyContent("
);

code = 'import SpaceMedia from "./SpaceMedia";\n' + code;

const wrapper = `
function Content({
  id, fa, open
}: {
  id: string;
  fa: boolean;
  open: (id: string) => void;
}) {
  const [real, setReal] = useState(true);

  const supported = [
    "solar",
    "black",
    "gravity",
    "stars",
    "scope",
    "galaxy",
    "history",
    "archive",
    "scale"
  ].includes(id);

  if (!supported) {
    return <LegacyContent id={id} fa={fa} open={open}/>;
  }

  return (
    <>
      <div className="media-switch">
        <button
          className={real ? "active" : ""}
          onClick={() => setReal(true)}
        >
          {fa ? "آرشیو واقعی" : "NASA ARCHIVE"}
        </button>

        <button
          className={!real ? "active" : ""}
          onClick={() => setReal(false)}
        >
          {fa ? "حالت قبلی" : "EXPLORER MODE"}
        </button>
      </div>

      {real
        ? <SpaceMedia id={id} fa={fa}/>
        : <LegacyContent id={id} fa={fa} open={open}/>
      }
    </>
  );
}
`;

const marker = "createRoot(document.getElementById";

if (!code.includes(marker)) {
  throw new Error("React root not found.");
}

code = code.replace(marker, wrapper + "\n" + marker);

fs.writeFileSync(file, code, "utf8");

console.log("ASTRAL OS / NASA MEDIA UPGRADE COMPLETE");
