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
const individualDir = path.join(visualsDir, "individual");

for (const kind of fs.existsSync(individualDir)
  ? fs.readdirSync(individualDir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
  : []) {
  const dir = path.join(individualDir, kind);
  for (const file of ["package.json", "pbiviz.json", "capabilities.json", "tsconfig.json", "src/visual.ts", "src/settings.ts", "assets/icon.svg", "style/visual.less"]) {
    if (!fs.existsSync(path.join(dir, file))) errors.push(`individual/${kind}: missing ${file}`);
  }
  if (!fs.existsSync(path.join(dir, "pbiviz.json"))) continue;
  const manifest = readJson(path.join(dir, "pbiviz.json"));
  const capabilities = readJson(path.join(dir, "capabilities.json"));
  const guid = manifest.visual?.guid;
  if (!guid) errors.push(`individual/${kind}: missing GUID`);
  if (guids.has(guid)) errors.push(`individual/${kind}: duplicated GUID ${guid}`);
  guids.add(guid);
  if (!Array.isArray(capabilities.dataRoles) || capabilities.dataRoles.length === 0) errors.push(`individual/${kind}: dataRoles is empty`);
  if (!Array.isArray(capabilities.dataViewMappings) || capabilities.dataViewMappings.length === 0) errors.push(`individual/${kind}: dataViewMappings is empty`);
  if (!capabilities.supportsHighlight) errors.push(`individual/${kind}: supportsHighlight must be enabled`);
  if (!capabilities.supportsKeyboardFocus) errors.push(`individual/${kind}: supportsKeyboardFocus must be enabled`);
}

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

const individualCount = fs.existsSync(individualDir)
  ? fs.readdirSync(individualDir, { withFileTypes: true }).filter((entry) => entry.isDirectory()).length
  : 0;
console.log(`Validated ${required.length} family packages, ${individualCount} individual packages, and ${guids.size} unique package GUIDs.`);
