import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const visualsDir = path.join(root, "visuals");
const required = [
  "bar-column",
  "line-area",
  "pie-donut",
  "maps",
  "table-matrix",
  "scatter",
  "kpi-gauge",
  "funnel-waterfall",
  "statistical",
  "treemap-radar-heatmap",
];

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
}

const guids = new Set();
const errors = [];

for (const family of required) {
  const dir = path.join(visualsDir, family);
  for (const file of ["package.json", "pbiviz.json", "capabilities.json", "tsconfig.json", "src/visual.ts", "src/settings.ts", "assets/icon.svg", "style/visual.less"]) {
    if (!fs.existsSync(path.join(dir, file))) errors.push(`${family}: missing ${file}`);
  }
  if (!fs.existsSync(path.join(dir, "pbiviz.json"))) continue;

  const manifest = readJson(path.join(dir, "pbiviz.json"));
  const capabilities = readJson(path.join(dir, "capabilities.json"));
  const guid = manifest.visual?.guid;
  if (!guid) errors.push(`${family}: missing GUID`);
  if (guids.has(guid)) errors.push(`${family}: duplicated GUID ${guid}`);
  guids.add(guid);
  if (!Array.isArray(capabilities.dataRoles) || capabilities.dataRoles.length === 0) {
    errors.push(`${family}: capabilities.dataRoles is empty`);
  }
  if (!Array.isArray(capabilities.dataViewMappings) || capabilities.dataViewMappings.length === 0) {
    errors.push(`${family}: capabilities.dataViewMappings is empty`);
  }
  if (!capabilities.supportsHighlight) {
    errors.push(`${family}: supportsHighlight must be enabled for cross-filter compatibility`);
  }
}

const legacy = readJson(path.join(root, "pbiviz.json"));
if (guids.has(legacy.visual.guid)) {
  errors.push(`legacy GUID duplicated by a family package`);
}

if (errors.length) {
  console.error("Package validation failed:");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(`Validated ${required.length} family packages and ${guids.size} unique family GUIDs.`);
