const test = require("node:test");
const assert = require("node:assert/strict");
const { alliances, equipment, getActiveEffects } = require("../src/rules.js");

test("contains 26 current alliances and no rotated laterano", () => {
  assert.equal(alliances.length, 26);
  assert.equal(alliances.filter((item) => item.group === "核心").length, 10);
  assert.equal(alliances.filter((item) => item.group === "附加").length, 16);
  assert.equal(alliances.some((item) => item.id === "laterano"), false);
  for (const entry of [...alliances, ...equipment]) {
    assert.ok(entry.id);
    assert.ok(entry.name);
  }
});

test("arcane scales its extra arts damage by layers", () => {
  const effects = getActiveEffects({
    alliances: ["arcane"],
    conditions: { "arcane.layers": 10 }
  });
  assert.equal(effects.extraDamage[0].multiplier, 24);
  assert.equal(effects.extraDamage[0].damageType, "arts");
  assert.equal(effects.extraDamage[0].cadence, "perHit");
});

test("bone knife has one or two extra hits by tier", () => {
  const basic = getActiveEffects({ equipment: [{ id: "boneKnife", tier: "base" }] });
  const advanced = getActiveEffects({ equipment: [{ id: "boneKnife", tier: "advanced" }] });
  assert.equal(basic.extraDamage[0].hits, 1);
  assert.equal(advanced.extraDamage[0].hits, 2);
  assert.equal(advanced.extraDamage[0].multiplier, 25);
});

test("victoria adds both damage multiplier and 6-person equipment attack", () => {
  const effects = getActiveEffects({
    alliances: ["victoria"],
    equipment: [{ id: "hammer", tier: "base" }, { id: "scope", tier: "advanced" }],
    conditions: { "victoria.layers": 50, "victoria.six": true },
    targetDistance: 4
  });
  assert.equal(effects.modifiers.attackPercent, 15 + 40 + 80);
  const victoriaAttack = effects.attackSources.find((item) => item.source === "维多利亚 6 人·装备加攻");
  assert.equal(victoriaAttack.value, 40 + 80);
  const victoriaMultiplier = effects.modifiers.damageMultipliers.find((item) => item.source === "维多利亚");
  assert.equal(victoriaMultiplier.value, 1.65);
});

test("kjerag uses higher multiplier against frozen targets", () => {
  const normal = getActiveEffects({ alliances: ["kjerag"], conditions: { "kjerag.layers": 100 } });
  const frozen = getActiveEffects({
    alliances: ["kjerag"],
    conditions: { "kjerag.layers": 100 },
    targetStates: { frozen: true }
  });
  assert.equal(normal.modifiers.damageMultipliers[0].value, 1.25);
  assert.equal(frozen.modifiers.damageMultipliers[0].value, 2.35);
});

test("egir devoured attack goes to additional attack, not attack percent", () => {
  const effects = getActiveEffects({
    alliances: ["egir"],
    conditions: { "egir.devouredAttack": 500 }
  });
  assert.equal(effects.modifiers.attackPercent, 0);
  assert.equal(effects.modifiers.additionalAttack, 500);
});

test("precision scope multiplies and requires distance over 3", () => {
  const near = getActiveEffects({
    equipment: [{ id: "scope", tier: "advanced" }],
    targetDistance: 3
  });
  const far = getActiveEffects({
    equipment: [{ id: "scope", tier: "advanced" }, { id: "scope", tier: "advanced" }],
    targetDistance: 4
  });
  assert.equal(near.modifiers.damageMultipliers.length, 0);
  assert.equal(far.modifiers.damageMultipliers.reduce((total, item) => total * item.value, 1), 2.25);
});

test("kinetic crossbow enters attack scale multiplier as expectation", () => {
  const effects = getActiveEffects({ equipment: [{ id: "crossbow", tier: "base" }] });
  assert.equal(effects.modifiers.attackScale.skill, 1.09);
  assert.equal(effects.modifiers.attackScale.normal, 1.09);
});

test("passive effects are visible instead of silently ignored", () => {
  const effects = getActiveEffects({
    alliances: ["swift"],
    equipment: [{ id: "shield", tier: "base" }]
  });
  assert.equal(effects.extraDamage.length, 0);
  assert.equal(effects.omittedEffects.length, 2);
});
