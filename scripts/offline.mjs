// Produce a double-clickable, self-contained copy alongside the standard Vite build.
import { readFileSync, writeFileSync, copyFileSync } from "node:fs";

const html = readFileSync("dist/index.html", "utf8");
function dataUrl(path, type) {
  return "data:" + type + ";base64," + readFileSync("dist/" + path, "base64");
}
const [, scriptPath] = html.match(/<script [^>]+src="([^"]+)"/);
const [, cssPath] = html.match(/rel="stylesheet" [^>]+href="([^"]+)"/);
const [, iconPath] = html.match(/rel="icon" href="([^"]+)"/);
const icon = dataUrl(iconPath, "image/svg+xml");
const script = readFileSync("dist/" + scriptPath, "utf8").replaceAll(
  iconPath.split("/").pop(),
  icon,
);
const styles = readFileSync("dist/" + cssPath, "utf8").replace(
  /url\((?:["']?)(?:\.\/)?([\w.-]+\.woff2)["']?\)/g,
  (_, font) => "url(" + dataUrl("assets/" + font, "font/woff2") + ")",
);
const licenses = ["inter", "manrope"].map((font) => {
  const file = "node_modules/@fontsource-variable/" + font + "/LICENSE";
  copyFileSync(file, "dist/" + font + "-OFL.txt");
  return readFileSync(file, "utf8");
});
const offline = html
  .replace(iconPath, icon)
  .replace(
    /<script [^>]+><\/script>/,
    () => '<script type="module">' + script + "</script>",
  )
  .replace(
    /<link rel="stylesheet" [^>]+>/,
    () => "<style>" + styles + "</style>",
  )
  .replace(
    "</body>",
    () => "<!-- " + licenses.join("\n").replaceAll("--", "—") + " -->\n</body>",
  );
if (offline.includes("./assets/") || /url\([^)]*\.woff2/.test(styles))
  throw Error("Missing inline asset");
writeFileSync("dist/NovaSkill.html", offline);
