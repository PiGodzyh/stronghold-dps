const test = require("node:test");
const assert = require("node:assert/strict");
const { alliances, equipment, getActiveEffects } = require("../src/rules.js");

test("rule entries contain traceable metadata", () => {
  for (const entry of [...alliances, ...equipment]) {
    assert.ok(entry.id);
    assert.ok(entry.name);
    assert.ok(entry.status);
    if (entry.status !== "implemented") {
      assert.ok(entry.description);
    }
  }
});

test("arcane scales its extra arts damage by layers", () => {
  const effects = getActiveEffects({
    alliances: ["arcane"],
    conditions: { "arcane.layers": 10 }
  });
  assert.equal(effects.extraDamage[0].multiplier, 24);
  assert.equal(effects.extraDamage[0].damageType, "arts");
  assert.equal(effects.extraDamage[0].triggerUnit, "perHit");
});

test("bone knife has one or two extra hits by tier", () => {
  const basic = getActiveEffects({ equipment: ["iberia-bone-knife"] });
  const advanced = getActiveEffects({ equipment: ["iberia-bone-knife-advanced"] });
  assert.equal(basic.extraDamage[0].hits, 1);
  assert.equal(advanced.extraDamage[0].hits, 2);
  assert.equal(advanced.extraDamage[0].multiplier, 25);
});

test("unimplemented effects are visible instead of silently ignored", () => {
  const effects = getActiveEffects({
    alliances: ["victoria"],
    equipment: ["laser-emitter"]
  });
  assert.equal(effects.extraDamage.length, 0);
  assert.equal(effects.omittedEffects.length, 2);
});
