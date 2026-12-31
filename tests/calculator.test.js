const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculate,
  emptyModifiers
} = require("../src/calculator.js");

function baseConfig(overrides = {}) {
  return {
    baseAttack: 100,
    normalInterval: 1,
    skillAttackBonus: 0,
    skillAttackMultiplier: 100,
    skillInterval: 1,
    skillDuration: null,
    skillAttackCount: null,
    normalHits: 1,
    skillHits: 1,
    normalDamageType: "physical",
    skillDamageType: "physical",
    target: {
      defense: 0,
      artsResistance: 0,
      elementalResistance: 0
    },
    modifiers: emptyModifiers(),
    extraDamage: [],
    assumptions: [],
    omittedEffects: [],
    ...overrides
  };
}

test("calculates basic physical damage", () => {
  const result = calculate(baseConfig());
  assert.equal(result.valid, true);
  assert.equal(result.normal.main.dph, 100);
  assert.equal(result.skill.main.dph, 100);
});

test("applies physical defense and 5 percent floor", () => {
  const result = calculate(baseConfig({
    target: { defense: 60, artsResistance: 0, elementalResistance: 0 }
  }));
  assert.equal(result.normal.main.dph, 40);

  const floored = calculate(baseConfig({
    target: { defense: 1000, artsResistance: 0, elementalResistance: 0 }
  }));
  assert.equal(floored.normal.main.dph, 5);
});

test("applies arts, elemental, and true damage", () => {
  const arts = calculate(baseConfig({
    normalDamageType: "arts",
    target: { defense: 0, artsResistance: 50, elementalResistance: 0 }
  }));
  assert.equal(arts.normal.main.dph, 50);

  const elemental = calculate(baseConfig({
    normalDamageType: "elemental",
    target: { defense: 0, artsResistance: 0, elementalResistance: 25 }
  }));
  assert.equal(elemental.normal.main.dph, 75);

  const trueDamage = calculate(baseConfig({
    normalDamageType: "true",
    target: { defense: 1000, artsResistance: 100, elementalResistance: 100 }
  }));
  assert.equal(trueDamage.normal.main.dph, 100);
});

test("applies fixed then percent penetration", () => {
  const result = calculate(baseConfig({
    target: { defense: 100, artsResistance: 0, elementalResistance: 0 },
    modifiers: {
      ...emptyModifiers(),
      fixedPenetration: { physical: 20 },
      percentPenetration: { physical: 50 }
    }
  }));
  assert.equal(result.normal.main.dph, 60);
});

test("calculates multi-hit damage per hit", () => {
  const result = calculate(baseConfig({
    baseAttack: 100,
    normalHits: 2,
    target: { defense: 60, artsResistance: 0, elementalResistance: 0 }
  }));
  assert.equal(result.normal.main.dph, 80);
});

test("calculates deterministic and probabilistic extra damage", () => {
  const result = calculate(baseConfig({
    extraDamage: [
      {
        source: "确定附加",
        damageType: "true",
        base: "finalAttack",
        multiplier: 20,
        probability: 1,
        triggerUnit: "perHit"
      },
      {
        source: "概率附加",
        damageType: "arts",
        base: "finalAttack",
        multiplier: 50,
        probability: 0.5,
        triggerUnit: "perAttack"
      }
    ]
  }));
  assert.equal(result.normal.extras.parts[0].guaranteed, 20);
  assert.equal(result.normal.extras.parts[0].expected, 20);
  assert.equal(result.normal.extras.parts[1].guaranteed, 50);
  assert.equal(result.normal.extras.parts[1].expected, 25);
  assert.equal(result.normal.dph, 145);
});

test("uses skill attack bonus and multiplier only for skill state", () => {
  const result = calculate(baseConfig({
    skillAttackBonus: 50,
    skillAttackMultiplier: 200
  }));
  assert.equal(result.normal.attackPower, 100);
  assert.equal(result.skill.attackPower, 150);
  assert.equal(result.skill.main.dph, 300);
});

test("calculates steady DPS and window DPS", () => {
  const steady = calculate(baseConfig({
    normalInterval: 2,
    skillInterval: 4,
    modifiers: {
      ...emptyModifiers(),
      attackSpeedPercent: 100
    }
  }));
  assert.equal(steady.normal.interval, 1);
  assert.equal(steady.normal.dps, 100);

  const window = calculate(baseConfig({
    skillDuration: 10,
    skillAttackCount: 4
  }));
  assert.equal(window.skill.dps, 40);
});

test("rejects invalid input", () => {
  const result = calculate(baseConfig({
    baseAttack: -1,
    normalDamageType: "unknown"
  }));
  assert.equal(result.valid, false);
  assert.ok(result.errors.length >= 2);
});
