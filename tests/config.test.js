const test = require("node:test");
const assert = require("node:assert/strict");
const zones = require("../src/data/zones.js");
const expr = require("../src/data/expr.js");
const allianceData = require("../src/data/alliances.js");
const equipmentData = require("../src/data/equipment.js");
const operatorData = require("../src/data/operators.js");
const rules = require("../src/rules.js");
const operators = require("../src/operators.js");

const allRows = [...allianceData.effects, ...equipmentData.effects, ...operatorData.effects];

test("every effect row declares a known zone and an existing owner", () => {
  const owners = new Set([
    ...allianceData.alliances.map((item) => item.id),
    ...allianceData.teamEffects.map((item) => item.id),
    ...equipmentData.equipment.map((item) => item.id),
    ...Object.keys(operatorData.operators)
  ]);
  const ids = new Set();
  for (const row of allRows) {
    assert.ok(zones.has(row.zone), `unknown zone ${row.zone} (${row.id})`);
    assert.ok(owners.has(row.owner), `unknown owner ${row.owner} (${row.id})`);
    assert.ok(row.id && !ids.has(row.id), `duplicate effect id ${row.id}`);
    ids.add(row.id);
  }
});

test("every alliance and equipment item is either modeled or marked omitted", () => {
  const effectOwners = new Set([...allianceData.effects, ...equipmentData.effects].map((row) => row.owner));
  const transferEquipment = new Set([
    allianceData.transferCatalystId,
    ...allianceData.transferMap.map((row) => row.equipment)
  ]);
  for (const alliance of allianceData.alliances) {
    assert.ok(effectOwners.has(alliance.id) || alliance.omittedReason, `alliance ${alliance.id} has no effects`);
  }
  for (const item of equipmentData.equipment) {
    if (item.id === "none") continue;
    assert.ok(
      effectOwners.has(item.id) || item.omittedReason || transferEquipment.has(item.id),
      `equipment ${item.id} has no effects`
    );
  }
});

test("zone assignments match the agreed multiplier allocation", () => {
  const byId = Object.fromEntries(allRows.map((row) => [row.id, row]));
  const expected = {
    yan_attack: "attackPercent",
    kjerag_frozen: "damageMultiplier",
    victoria_damage: "damageMultiplier",
    victoria_six_attack: "attackPercent",
    egir_devour: "additionalAttack",
    scope_mult: "damageMultiplier",
    arcane_extra: "extraDamage",
    arcane_shred: "resistanceReduction",
    boneKnife_extra: "extraDamage",
    crossbow_scale: "attackScale",
    watch_interval: "intervalMultiplier",
    dualArm_weakpoint: "weakpoint",
    kazimierzFlag_mult: "damageMultiplier",
    threeSteadFragile_mult: "damageMultiplier",
    preci_three_pen: "percentPenetration",
    degen_is_cooperate: "damageMultiplier",
    degen_is_solo: "attackPercent",
    degen_talent1_normal: "attackScale",
    degen_talent2_pen: "percentPenetration",
    degen_module_x: "skillDamageMultiplier",
    degen_module_y_pen: "fixedPenetration",
    degen_self_owned: "baseAttackMul",
    acrbot_is_cooperate: "damageMultiplier",
    acrbot_garrison: "baseAttackMul",
    acrbot_self_owned: "baseAttackMul",
    bluep_is_cooperate: "damageMultiplier",
    bluep_is_solo: "attackPercent",
    bluep_trait_iberia: "attackPercent",
    bluep_talent_poison: "extraDamage",
    bluep_module_y_speed: "attackSpeed",
    bluep_self_owned: "baseAttackMul",
    irene_is_cooperate: "damageMultiplier",
    irene_is_solo: "attackPercent",
    irene_trait_iberia: "attackPercent",
    irene_talent1_pen: "percentPenetration",
    irene_talent2_speed: "attackSpeed",
    irene_module_x_skill_mult: "skillDamageMultiplier",
    irene_module_x_speed: "attackSpeed",
    irene_module_y_pen: "fixedPenetration",
    irene_module_y_attack: "attackPercent",
    irene_self_owned: "baseAttackMul",
    olga_is_cooperate: "damageMultiplier",
    olga_is_solo: "attackPercent",
    olga_trait_scale: "attackScale",
    olga_talent_attack_normal: "attackPercent",
    olga_talent_attack_skill: "attackPercent",
    olga_self_owned: "baseAttackMul"
  };
  for (const [id, zone] of Object.entries(expected)) {
    assert.equal(byId[id]?.zone, zone, `zone of ${id}`);
  }
});

test("expression evaluator handles priorities, ternary, functions and comparisons", () => {
  assert.equal(expr.evaluate("23 + 0.9 * layers", { layers: 10 }), 32);
  assert.equal(expr.evaluate("min(max(0, x), 30 + 0.05 * layers)", { x: 99, layers: 20 }), 31);
  assert.equal(expr.evaluate("target.frozen ? (135 + layers) / 100 : 1.25", { target: { frozen: true }, layers: 100 }), 2.35);
  assert.equal(expr.evaluate("six && equipCount > 0", { six: true, equipCount: 2 }), true);
  assert.equal(expr.evaluate("module === 'X' && moduleLevel > 0", { module: "Y", moduleLevel: 3 }), false);
  assert.equal(expr.interpolate("按 (135+{layers})% = {round(value * 100)}%", { layers: 0, value: 1.35 }), "按 (135+0)% = 135%");
});

test("config tables drive the public rules and operator API", () => {
  assert.equal(rules.alliances, allianceData.alliances);
  assert.equal(rules.equipment, equipmentData.equipment);
  assert.equal(rules.effects.length, allianceData.effects.length + equipmentData.effects.length);
  assert.equal(operators.OPERATORS.degenbrecher, operatorData.operators.degenbrecher);
});

test("alliances declare acquire type and operators declare bonds, cooperation flags and preset slots", () => {
  const ids = new Set(allianceData.alliances.map((item) => item.id));
  for (const alliance of allianceData.alliances) {
    assert.ok(["transfer", "free", "ranged"].includes(alliance.acquire), `${alliance.id} acquire`);
  }
  assert.equal(allianceData.alliances.find((item) => item.id === "skillful").acquire, "free");
  assert.equal(allianceData.alliances.find((item) => item.id === "sunt").acquire, "free");
  assert.equal(allianceData.alliances.find((item) => item.id === "preci").acquire, "ranged");
  const degen = operatorData.operators.degenbrecher;
  assert.equal(degen.position, "地面");
  assert.deepEqual(degen.bonds, ["kazimierz", "kjerag", "lethania"]);
  assert.equal("transferSlots" in degen, false);
  for (const id of degen.bonds) assert.ok(ids.has(id), `unknown native bond ${id}`);

  const acrbot = operatorData.operators.acrbot;
  assert.equal(acrbot.position, "地面");
  assert.equal(acrbot.isCooperate, true);
  assert.equal(acrbot.isSolo, false);
  assert.equal(acrbot.maxPotential, 1);
  assert.deepEqual(acrbot.bonds, ["emptyShip"]);
  assert.equal(acrbot.presets.normal.equipmentSlots, 4);
  assert.equal(acrbot.presets.elite.equipmentSlots, 6);
  assert.equal(acrbot.presets.elite.moduleLevel, 1);

  const bluep = operatorData.operators.bluep;
  assert.equal(bluep.position, "高台");
  assert.deepEqual(bluep.bonds, ["iberia"]);
  assert.equal(bluep.isCooperate, false);
  assert.equal(bluep.isSolo, false);
  assert.equal(bluep.defaultSkill, 1);
  assert.equal(bluep.presets.normal.skillLevel, 4);
  assert.equal(bluep.presets.elite.level, 55);
  assert.equal(bluep.presets.elite.module, "Y");

  const irene = operatorData.operators.irene;
  assert.equal(irene.position, "地面");
  assert.deepEqual(irene.bonds, ["iberia", "soloShip"]);
  assert.equal(irene.isCooperate, false);
  assert.equal(irene.isSolo, true);
  assert.equal(irene.defaultSkill, 3);
  assert.equal(irene.presets.normal.level, 1);
  assert.equal(irene.presets.elite.level, 60);
  assert.equal(irene.presets.elite.module, "Y");

  const olga = operatorData.operators.olga;
  assert.equal(olga.position, "地面");
  assert.equal(olga.tier, "Ⅲ阶");
  assert.deepEqual(olga.bonds, ["ursus", "skillful"]);
  assert.equal(olga.isCooperate, false);
  assert.equal(olga.isSolo, false);
  assert.equal(olga.defaultSkill, 2);
  assert.equal(olga.attackInterval, 1.05);
  assert.equal(olga.potentialAttack, 26);
  assert.equal(olga.potentialAttackRank, 4);
  assert.equal(olga.presets.normal.skillLevel, 4);
  assert.equal(olga.presets.normal.module, "none");
  assert.equal(olga.presets.elite.level, 60);
  assert.equal(olga.presets.elite.module, "X");
  assert.equal(olga.presets.elite.moduleLevel, 1);
  assert.equal(olga.presets.elite.equipmentSlots, 2);
});

test("direct damage-over-time flags mark poison ticks and non-addition triggered extras", () => {
  const byId = Object.fromEntries(allRows.map((row) => [row.id, row]));
  for (const id of ["arcane_extra", "boneKnife_extra", "pegasusGlory_extra", "iberia_six_bounce", "kazimierz_six_true"]) {
    assert.equal(byId[id].includeDirect, true, id);
  }
  assert.equal(byId.siracusa_six_true.includeDirect, undefined);
  assert.equal(byId.bluep_talent_poison.direct, true);
  assert.equal(byId.bluep_talent_poison.cadence, "perSecond");
});

test("arcane resistance shred input is conditional on three-arcane and supports direct max", () => {
  const arcane = allianceData.alliances.find((item) => item.id === "arcane");
  const maxed = arcane.conditions.find((item) => item.id === "maxed");
  const shred = arcane.conditions.find((item) => item.id === "shredStacks");
  assert.equal(maxed.type, "checkbox");
  assert.equal(maxed.showWhen, "three");
  assert.equal(shred.showWhen, "three && !maxed");
});

test("transfer map covers every transfer-required alliance and references known equipment", () => {
  const equipmentIds = new Set(equipmentData.equipment.map((item) => item.id));
  const allianceIds = new Set(allianceData.alliances.map((item) => item.id));
  assert.ok(equipmentIds.has(allianceData.transferCatalystId), "transfer catalyst must be an equipment id");
  const mapped = new Set();
  for (const row of allianceData.transferMap) {
    assert.ok(equipmentIds.has(row.equipment), `unknown transfer equipment ${row.equipment}`);
    assert.ok(allianceIds.has(row.alliance), `unknown transfer alliance ${row.alliance}`);
    assert.notEqual(row.equipment, allianceData.transferCatalystId);
    mapped.add(row.alliance);
  }
  for (const alliance of allianceData.alliances) {
    if (alliance.acquire === "transfer") {
      assert.ok(mapped.has(alliance.id), `${alliance.id} needs a transfer mapping`);
    }
  }
  assert.ok(mapped.has("preci"), "ground operators need scope for precision transfer");
});
