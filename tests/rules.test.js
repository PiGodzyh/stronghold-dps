const test = require("node:test");
const assert = require("node:assert/strict");
const { alliances, equipment, getActiveEffects } = require("../src/rules.js");

test("contains the 15 damage alliances and no removed non-damage alliances", () => {
  assert.equal(alliances.length, 15);
  assert.equal(alliances.filter((item) => item.group === "核心").length, 10);
  assert.equal(alliances.filter((item) => item.group === "附加").length, 5);
  assert.equal(alliances.some((item) => item.id === "laterano"), false);
  for (const id of ["swift", "stead", "deput", "visi", "mira", "invest", "indom", "mani", "doc", "empty", "solo"]) {
    assert.equal(alliances.some((item) => item.id === id), false, `${id} should be removed from alliances`);
  }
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

test("arcane three-person resistance shred only applies with three and can be maxed directly", () => {
  const withoutThree = getActiveEffects({
    alliances: ["arcane"],
    conditions: { "arcane.layers": 20, "arcane.shredStacks": 10 }
  });
  assert.equal(withoutThree.modifiers.resistanceReduction.arts, 0);

  const partial = getActiveEffects({
    alliances: ["arcane"],
    conditions: { "arcane.layers": 20, "arcane.three": true, "arcane.shredStacks": 10 }
  });
  assert.equal(partial.modifiers.resistanceReduction.arts, 10);

  const maxed = getActiveEffects({
    alliances: ["arcane"],
    conditions: { "arcane.layers": 20, "arcane.three": true, "arcane.maxed": true, "arcane.shredStacks": 0 }
  });
  assert.equal(maxed.modifiers.resistanceReduction.arts, 31);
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

test("passive equipment is visible instead of silently ignored", () => {
  const effects = getActiveEffects({ equipment: [{ id: "shield", tier: "base" }] });
  assert.equal(effects.extraDamage.length, 0);
  assert.equal(effects.omittedEffects.length, 1);
  assert.match(effects.omittedEffects[0], /坚守盾牌/);
});

test("victoria 6-person checkbox is labeled for victoria", () => {
  const victoria = alliances.find((item) => item.id === "victoria");
  const six = victoria.conditions.find((item) => item.id === "six");
  assert.match(six.label, /6 维多利亚/);
});

test("skillful and sunt are applied by default without extra checkboxes", () => {
  const skillful = getActiveEffects({
    alliances: ["skillful"],
    conditions: { "skillful.layers": 10 }
  });
  assert.equal(skillful.modifiers.attackSpeed, 20);
  const sunt = getActiveEffects({ alliances: ["sunt"] });
  assert.equal(sunt.modifiers.attackPercent, 30);
});

test("condition-triggered alliance effects no longer need extra checkboxes", () => {
  const checkedOut = ["skillful", "sunt", "raid"];
  for (const id of checkedOut) {
    const alliance = alliances.find((item) => item.id === id);
    assert.equal(alliance.conditions.some((item) => item.type === "checkbox"), false, `${id} should not expose checkboxes`);
  }
  for (const id of ["sargon", "siracusa", "kazimierz", "ursus", "lethania", "preci"]) {
    const alliance = alliances.find((item) => item.id === id);
    const ids = alliance.conditions.map((item) => item.id);
    for (const removed of ["skillActive", "deployActive", "attachActive", "blocking", "hasBand", "ranged"]) {
      assert.equal(ids.includes(removed), false, `${id}.${removed} should be removed`);
    }
  }
});

test("raid applies its effect by default", () => {
  const raid = getActiveEffects({
    alliances: ["raid"],
    conditions: { "raid.layers": 10 }
  });
  assert.equal(raid.modifiers.attackPercent, 35);
});

test("three-stead 40% fragile is a standalone team effect", () => {
  const base = getActiveEffects({});
  assert.equal(base.modifiers.damageMultipliers.length, 0);
  const fragile = getActiveEffects({ teamEffects: ["threeSteadFragile"] });
  assert.equal(fragile.modifiers.damageMultipliers[0].value, 1.4);
  assert.match(fragile.modifiers.damageMultipliers[0].source, /脆弱/);
});

test("precision three-person 30% penetration is a condition of the 精准 alliance", () => {
  const base = getActiveEffects({ alliances: ["preci"], conditions: { "preci.layers": 10 } });
  assert.equal(base.modifiers.attackPercent, 22);
  assert.equal(base.modifiers.percentPenetration.physical, 0);
  assert.equal(base.modifiers.percentPenetration.arts, 0);
  const three = getActiveEffects({ alliances: ["preci"], conditions: { "preci.layers": 10, "preci.three": true } });
  assert.equal(three.modifiers.percentPenetration.physical, 30);
  assert.equal(three.modifiers.percentPenetration.arts, 30);
});

test("victoria, sargon, siracusa, ursus and lethania condition effects apply without extra checkboxes", () => {
  const sargon = getActiveEffects({
    alliances: ["sargon"],
    conditions: { "sargon.layers": 10, "sargon.six": true }
  });
  assert.equal(sargon.extraDamage.length, 2);

  const siracusa = getActiveEffects({
    alliances: ["siracusa"],
    conditions: { "siracusa.layers": 10 }
  });
  assert.equal(siracusa.modifiers.attackSpeed, 33);

  const kazimierz = getActiveEffects({
    alliances: ["kazimierz"],
    conditions: { "kazimierz.layers": 10, "kazimierz.six": true }
  });
  assert.equal(kazimierz.extraDamage.length, 1);

  const ursus = getActiveEffects({
    alliances: ["ursus"],
    conditions: { "ursus.layers": 10, "ursus.six": true }
  });
  assert.equal(ursus.extraDamage.length, 1);

  const lethania = getActiveEffects({
    alliances: ["lethania"],
    conditions: { "lethania.layers": 10, "lethania.six": true }
  });
  assert.equal(lethania.modifiers.attackSpeed, 20);
});

test("kazimierz can directly max deployment stacks", () => {
  const partial = getActiveEffects({
    alliances: ["kazimierz"],
    conditions: { "kazimierz.layers": 10, "kazimierz.deployed": 2 }
  });
  assert.equal(partial.modifiers.attackPercent, 40);
  const maxed = getActiveEffects({
    alliances: ["kazimierz"],
    conditions: { "kazimierz.layers": 10, "kazimierz.deployed": 1, "kazimierz.maxed": true }
  });
  assert.equal(maxed.modifiers.attackPercent, 60);
  const capped = getActiveEffects({
    alliances: ["kazimierz"],
    conditions: { "kazimierz.layers": 10, "kazimierz.deployed": 99 }
  });
  assert.equal(capped.modifiers.attackPercent, 60);
});
