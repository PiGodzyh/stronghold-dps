// 把 src/data/ 下的效果表导出成 docs/effects.csv，方便用表格软件查看/筛选乘区分配。
// 用法：node tools/export-effects-csv.cjs
const fs = require("node:fs");
const path = require("node:path");
const zones = require("../src/data/zones.js");
const allianceData = require("../src/data/alliances.js");
const equipmentData = require("../src/data/equipment.js");
const operatorData = require("../src/data/operators.js");

const COLUMNS = [
  "id", "kind", "owner", "ownerName", "zone", "zoneLabel", "state", "when", "value", "targets",
  "damageType", "base", "flatValue", "multiplier", "cadence", "probability", "hits",
  "skillOnly", "useDamageMultipliers", "direct", "includeDirect", "source", "assumption", "note", "reason"
];

const ownerMeta = new Map();
for (const item of allianceData.alliances) ownerMeta.set(item.id, { kind: "alliance", name: item.name });
for (const item of allianceData.teamEffects || []) ownerMeta.set(item.id, { kind: "teamEffect", name: item.name });
for (const item of equipmentData.equipment) ownerMeta.set(item.id, { kind: "equipment", name: item.name });
for (const item of Object.values(operatorData.operators)) ownerMeta.set(item.id, { kind: "operator", name: item.name });

const zoneLabel = new Map(zones.ZONES.map((item) => [item.key, item.label]));

function escapeCell(value) {
  if (value === undefined || value === null) return "";
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

const rows = [...allianceData.effects, ...equipmentData.effects, ...operatorData.effects].map((row) => {
  const meta = ownerMeta.get(row.owner) || { kind: "", name: row.owner };
  const value = row.value !== undefined ? row.value : "";
  return {
    ...row,
    kind: meta.kind,
    ownerName: meta.name,
    zoneLabel: zoneLabel.get(row.zone) || "",
    value,
    targets: row.targets ? row.targets.join("/") : ""
  };
});

const lines = [COLUMNS.join(",")];
for (const row of rows) {
  lines.push(COLUMNS.map((column) => escapeCell(row[column])).join(","));
}

const outPath = path.join(__dirname, "..", "docs", "effects.csv");
fs.writeFileSync(outPath, `\ufeff${lines.join("\r\n")}`, "utf8");
console.log(`wrote ${outPath} (${rows.length} rows)`);

const transferColumns = ["equipment", "equipmentName", "alliance", "allianceName", "catalyst"];
const transferRows = allianceData.transferMap.map((row) => {
  const equipment = equipmentData.equipment.find((item) => item.id === row.equipment);
  const alliance = allianceData.alliances.find((item) => item.id === row.alliance);
  return {
    equipment: row.equipment,
    equipmentName: equipment ? equipment.name : "",
    alliance: row.alliance,
    allianceName: alliance ? alliance.name : "",
    catalyst: allianceData.transferCatalystId
  };
});
const transferLines = [transferColumns.join(",")];
for (const row of transferRows) {
  transferLines.push(transferColumns.map((column) => escapeCell(row[column])).join(","));
}
const outTransfers = path.join(__dirname, "..", "docs", "transfers.csv");
fs.writeFileSync(outTransfers, `\ufeff${transferLines.join("\r\n")}`, "utf8");
console.log(`wrote ${outTransfers} (${transferRows.length} rows)`);
