const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ui = fs.readFileSync(path.join(__dirname, "..", "src", "ui.js"), "utf8");

test("preset operator fields hide fixed build fields", () => {
  for (const field of ['data-op="skillLevel"', 'data-op="elite"', 'data-op="level"', 'data-op="moduleLevel"']) {
    assert.equal(ui.includes(field), false, `${field} should not be exposed`);
  }
  for (const field of ['data-op="skill"', 'data-op="module"', 'data-op="potential"', 'data-op="selfOwned"', 'data-op="presetStatus"']) {
    assert.ok(ui.includes(field), `${field} should stay editable`);
  }
});

test("boss defense, resistance and hp are read-only summary values", () => {
  for (const field of ['data-target="defense"', 'data-target="artsResistance"', 'data-target="elementalResistance"']) {
    assert.equal(ui.includes(field), false, `${field} should not be editable`);
  }
  assert.ok(ui.includes('data-target="distance"'));
  assert.ok(ui.includes("元素抗性"));
});

test("alliances are automatic and only free/team effects are checkboxes", () => {
  assert.equal(ui.includes('data-optrait='), false);
  assert.equal(ui.includes('data-alliance='), false);
  assert.ok(ui.includes('data-freealliance='));
  assert.ok(ui.includes('data-teameffect='));
  assert.ok(ui.includes("selection.activeAlliances"));
  assert.ok(ui.includes("selection.deriveTransfers"));
  assert.equal(ui.includes("selection.toggle("), false);
});

test("operator options and equipment slots are driven by operator preset data", () => {
  assert.ok(ui.includes("operators.list()"));
  assert.ok(ui.includes("equipmentSlotCount"));
  assert.ok(ui.includes("syncEquipmentSlots"));
  assert.ok(ui.includes("renderEquipmentFields"));
  assert.equal(ui.includes('operators.get("degenbrecher")'), false);
});

test("equipment section exposes a search box that filters every equipment slot", () => {
  assert.ok(ui.includes('data-equip-search="1"'));
  assert.ok(ui.includes("refreshEquipmentOptions"));
  assert.ok(ui.includes("equipmentMatches"));
  assert.ok(ui.includes("equipmentSearchStatusText"));
});

test("operator-specific trait checkboxes and default skills are config-driven", () => {
  assert.ok(ui.includes('data-op="targetAerial"'));
  assert.ok(ui.includes('data-op="seaMonster"'));
  assert.ok(ui.includes('data-op="targetBlockedBySelf"'));
  assert.ok(ui.includes('data-op="eliteInRange"'));
  assert.ok(ui.includes("op.defaultSkill"));
  assert.ok(ui.includes("直伤持续伤害"));
  assert.ok(ui.includes('soloShip: "独行"'));
  assert.ok(ui.includes("!selection.isNative(item.id, operator)"));
});

test("config sections sit above a full-width results section and conditions support showWhen", () => {
  assert.ok(ui.includes('<div class="config-grid">'));
  assert.ok(ui.includes('<div class="column column--results">'));
  assert.ok(ui.includes("condition.showWhen"));
  assert.ok(ui.includes("renderConditionFields();"));
  const css = fs.readFileSync(path.join(__dirname, "..", "src", "styles.css"), "utf8");
  assert.ok(css.includes(".config-grid"));
  assert.ok(/.layout\s*\{[^}]*display:\s*grid/s.test(css));
});
