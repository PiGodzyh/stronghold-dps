const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculate,
  emptyModifiers
} = require("../src/calculator.js");
const operators = require("../src/operators.js");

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
    stateModifiers: {
      normal: { attackPercent: 0, attackSpeed: 0, attackScale: 1, damageMultipliers: [], fixedPenetration: {}, percentPenetration: {} },
      skill: { attackPercent: 0, attackSpeed: 0, attackScale: 1, damageMultipliers: [], fixedPenetration: {}, percentPenetration: {} }
    },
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

test("applies arts, elemental, negative resistance, and true damage", () => {
  const arts = calculate(baseConfig({
    normalDamageType: "arts",
    target: { defense: 0, artsResistance: 50, elementalResistance: 0 }
  }));
  assert.equal(arts.normal.main.dph, 50);

  const negative = calculate(baseConfig({
    normalDamageType: "arts",
    target: { defense: 0, artsResistance: 20, elementalResistance: 0 },
    modifiers: {
      ...emptyModifiers(),
      resistanceReduction: { arts: 40 }
    }
  }));
  assert.equal(negative.normal.main.dph, 120);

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
        base: "attack",
        multiplier: 20,
        probability: 1,
        cadence: "perHit"
      },
      {
        source: "概率附加",
        damageType: "arts",
        base: "attack",
        multiplier: 50,
        probability: 0.5,
        cadence: "perAttack"
      }
    ]
  }));
  assert.equal(result.normal.extras.parts[0].value, 20);
  assert.equal(result.normal.extras.parts[1].expected, 25);
  assert.equal(result.normal.dph, 145);
});

test("attack percent adds together, then additional attack is added before multiplier", () => {
  const result = calculate(baseConfig({
    baseAttack: 100,
    skillAttackBonus: 120,
    skillAttackMultiplier: 200,
    modifiers: {
      ...emptyModifiers(),
      attackPercent: 125,
      additionalAttack: 50
    }
  }));
  assert.equal(result.normal.attackPower, 100 * 2.25 + 50);
  assert.equal(result.skill.attackPower, 100 * 3.45 + 50);
  assert.equal(result.skill.main.dph, 790);
});

test("damage increase multipliers apply after resistance", () => {
  const result = calculate(baseConfig({
    baseAttack: 100,
    skillAttackMultiplier: 200,
    target: { defense: 100, artsResistance: 0, elementalResistance: 0 },
    modifiers: {
      ...emptyModifiers(),
      damageMultipliers: [{ source: "谢拉格", value: 2 }]
    }
  }));
  assert.equal(result.skill.main.dph, (200 - 100) * 2);
});

test("extra damage ignores skill multiplier but receives damage multipliers", () => {
  const result = calculate(baseConfig({
    baseAttack: 100,
    skillAttackMultiplier: 300,
    modifiers: {
      ...emptyModifiers(),
      damageMultipliers: [{ source: "维多利亚", value: 2 }]
    },
    extraDamage: [{
      source: "奥术",
      damageType: "arts",
      multiplier: 25,
      cadence: "perHit"
    }]
  }));
  assert.equal(result.skill.main.dph, 600);
  assert.equal(result.skill.extras.dph, 50);
  assert.equal(result.skill.dph, 650);
});

test("weakpoint picks the higher of physical and arts", () => {
  const result = calculate(baseConfig({
    target: { defense: 90, artsResistance: 50, elementalResistance: 0 },
    modifiers: {
      ...emptyModifiers(),
      weakpoint: { normal: true, skill: true }
    }
  }));
  assert.equal(result.normal.main.dph, 50);
  assert.equal(result.normal.main.parts[0].damageType, "arts");
});

test("calculates steady DPS and window DPS", () => {
  const steady = calculate(baseConfig({
    normalInterval: 2,
    modifiers: {
      ...emptyModifiers(),
      attackSpeed: 100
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

test("clamps attack speed to 20-600", () => {
  const fast = calculate(baseConfig({
    normalInterval: 1,
    modifiers: { ...emptyModifiers(), attackSpeed: 1000 }
  }));
  assert.equal(fast.normal.interval, 100 / 600);

  const slow = calculate(baseConfig({
    normalInterval: 1,
    modifiers: { ...emptyModifiers(), attackSpeed: -200 }
  }));
  assert.equal(slow.normal.interval, 5);
});

test("rejects invalid input", () => {
  const result = calculate(baseConfig({
    baseAttack: -1,
    normalDamageType: "unknown"
  }));
  assert.equal(result.valid, false);
  assert.ok(result.errors.length >= 2);
});

test("degenbrecher preset uses 卫戍协议 fixed progression and module stats", () => {
  const elite = operators.buildPreset("degenbrecher", {
    presetStatus: "elite",
    skill: 3,
    skillLevel: 7,
    module: "Y",
    moduleLevel: 3,
    potential: 1
  });
  assert.equal(elite.baseAttack, 588 + 80);
  assert.equal(elite.skillMainParts[0].multiplier, 200);
  assert.equal(elite.skillMainParts[0].hits, 10);
  assert.equal(elite.skillMainParts[1].multiplier, 300);
  assert.equal(elite.skillDuration, 5);

  const normal = operators.buildPreset("degenbrecher", {
    presetStatus: "normal",
    skill: 3,
    skillLevel: 4,
    module: "none",
    moduleLevel: 0,
    potential: 1
  });
  assert.equal(normal.baseAttack, 495);
  assert.equal(normal.skillMainParts[0].multiplier, 180);
});

test("degenbrecher S2 gets 3 slashes when target is blocked", () => {
  const blocked = operators.buildPreset("degenbrecher", {
    presetStatus: "elite", skill: 2, skillLevel: 10, module: "Y", moduleLevel: 3, targetBlocked: true
  });
  const free = operators.buildPreset("degenbrecher", {
    presetStatus: "elite", skill: 2, skillLevel: 10, module: "Y", moduleLevel: 3, targetBlocked: false
  });
  assert.equal(blocked.skillHits, 3);
  assert.equal(free.skillHits, 2);
  assert.equal(blocked.skillMainParts[0].multiplier, 310);
  assert.equal(blocked.skillMainParts[0].attackScale, 160);
});

test("degenbrecher end-to-end hand calculation against 1000 defense", () => {
  const preset = operators.buildPreset("degenbrecher", {
    presetStatus: "elite", skill: 3, skillLevel: 7, module: "Y", moduleLevel: 3, potential: 1
  });
  const result = calculate({
    ...preset,
    target: { defense: 1000, artsResistance: 0, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.skill.main.dph - 19694.892) < 1e-6);
  assert.ok(Math.abs(result.normal.main.dph - 283.2528) < 1e-6);
});

test("局外练度四档只按攻击力列缩放基础攻击力", () => {
  const build = (selfOwned) => operators.buildPreset("degenbrecher", {
    presetStatus: "elite", skill: 3, skillLevel: 7, module: "Y", moduleLevel: 3, potential: 1, selfOwned
  });
  assert.equal(build("none").baseAttack, 668);
  assert.ok(Math.abs(build("e1").baseAttack - 668 * 1.05) < 1e-9);
  assert.ok(Math.abs(build("e2").baseAttack - 668 * 1.10) < 1e-9);
  assert.ok(Math.abs(build("max").baseAttack - 668 * 1.10) < 1e-9);
  assert.match(build("e1").assumptions.join("\n"), /二档/);
});

test("operator trait flags isCooperate / isSolo in operator config drive preset effects", () => {
  const op = operators.OPERATORS.degenbrecher;
  assert.equal(op.isCooperate, false);
  assert.equal(op.isSolo, false);
  const base = operators.buildPreset("degenbrecher", {
    presetStatus: "elite", skill: 3, skillLevel: 7, module: "Y", moduleLevel: 3, potential: 1
  });
  assert.equal(base.stateModifiers.skill.damageMultipliers.length, 0);
  op.isCooperate = true;
  op.isSolo = true;
  try {
    const boosted = operators.buildPreset("degenbrecher", {
      presetStatus: "elite", skill: 3, skillLevel: 7, module: "Y", moduleLevel: 3, potential: 1
    });
    assert.equal(boosted.stateModifiers.normal.damageMultipliers.some((item) => item.source === "协防干员" && item.value === 1.4), true);
    assert.equal(boosted.stateModifiers.skill.damageMultipliers.some((item) => item.source === "协防干员"), true);
    assert.equal(boosted.stateModifiers.skill.attackPercent, base.stateModifiers.skill.attackPercent + 60);
    assert.equal(boosted.assumptions.includes("模组 Y：攻击无视 70 点防御，攻击力 +8%"), true);
  } finally {
    op.isCooperate = false;
    op.isSolo = false;
  }
});

test("acrbot preset uses 作战能力 base attack multiplier and preset-specific equipment slots", () => {
  const normal = operators.buildPreset("acrbot", {
    presetStatus: "normal", skill: 1, skillLevel: 4, module: "none", moduleLevel: 0, potential: 1
  });
  assert.ok(Math.abs(normal.baseAttack - 691 * 1.6) < 1e-9);
  assert.equal(normal.skillAttackBonus, 160);
  assert.equal(normal.normalInterval, 1.6);
  assert.equal(normal.skillInterval, 1);
  assert.equal(normal.equipmentSlots, 4);
  assert.equal(normal.modifiers.damageMultipliers.find((item) => item.source === "协防干员").value, 1.2);

  const elite = operators.buildPreset("acrbot", {
    presetStatus: "elite", skill: 1, skillLevel: 7, module: "X", moduleLevel: 1, potential: 1
  });
  assert.equal(Math.round(691 + (887 - 691) * 59 / 89), 821);
  assert.ok(Math.abs(elite.baseAttack - (821 + 30) * 2.2) < 1e-9);
  assert.equal(elite.skillAttackBonus, 190);
  assert.equal(elite.equipmentSlots, 6);
  assert.equal(elite.modifiers.damageMultipliers.find((item) => item.source === "协防干员").value, 1.4);
  assert.equal(elite.assumptions.some((text) => text.includes("荒蛮之心")), true);
  assert.equal(elite.assumptions.some((text) => text.includes("作战能力")), true);

  const boosted = operators.buildPreset("acrbot", {
    presetStatus: "elite", skill: 1, skillLevel: 7, module: "X", moduleLevel: 1, potential: 1, selfOwned: "e2"
  });
  assert.ok(Math.abs(boosted.baseAttack - (821 + 30) * 2.2 * 1.10) < 1e-9);

  const result = calculate({
    ...elite,
    target: { defense: 0, artsResistance: 0, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.normal.dps - result.normal.dph / 1.6) < 1e-9);
  assert.ok(Math.abs(result.skill.dps - result.skill.dph / 1) < 1e-9);
  assert.ok(Math.abs(result.skill.dph - result.normal.dph * 2.9) < 1e-6);
});
