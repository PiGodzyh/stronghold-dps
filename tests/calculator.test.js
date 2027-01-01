const test = require("node:test");
const assert = require("node:assert/strict");
const {
  calculate,
  emptyModifiers
} = require("../src/calculator.js");
const operators = require("../src/operators.js");
const rules = require("../src/rules.js");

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

test("bluep preset uses 卫戍协议 fixed progression, module speed and direct poison damage", () => {
  const normal = operators.buildPreset("bluep", { presetStatus: "normal" });
  assert.equal(normal.baseAttack, 418);
  assert.equal(normal.equipmentSlots, 2);
  assert.equal(normal.skillId, 1);
  assert.equal(normal.extraDamage[0].flatValue, 30);
  assert.equal(normal.extraDamage[0].direct, true);
  assert.equal(normal.stateModifiers.normal.attackPercent, 0);

  const elite = operators.buildPreset("bluep", { presetStatus: "elite", skill: 1, potential: 1 });
  assert.equal(elite.baseAttack, 504 + 20);
  assert.equal(elite.equipmentSlots, 2);
  assert.equal(elite.extraDamage[0].flatValue, 75);
  assert.equal(elite.stateModifiers.normal.attackSpeed, 2 + 8);

  const boosted = operators.buildPreset("bluep", {
    presetStatus: "elite", skill: 1, potential: 5, iberiaLayers: 20
  });
  assert.equal(boosted.baseAttack, 504 + 24 + 20);
  assert.equal(boosted.extraDamage[0].flatValue, 85);
  assert.equal(boosted.stateModifiers.normal.attackPercent, 20);

  const normalBoosted = operators.buildPreset("bluep", {
    presetStatus: "normal", skill: 1, potential: 5, iberiaLayers: 21
  });
  assert.equal(normalBoosted.extraDamage[0].flatValue, 40);
  assert.equal(normalBoosted.stateModifiers.normal.attackPercent, 10);

  const mod3 = operators.buildPreset("bluep", {
    presetStatus: "elite", skill: 1, potential: 5, module: "Y", moduleLevel: 3
  });
  assert.equal(mod3.baseAttack, 504 + 24 + 30);
  assert.equal(mod3.extraDamage[0].flatValue, 105);
  assert.equal(mod3.stateModifiers.normal.attackSpeed, 4 + 8);
});

test("bluep S2 adds attack percent and main-target shots only at mastery", () => {
  const s2l7 = operators.buildPreset("bluep", { presetStatus: "elite", skill: 2, skillLevel: 7 });
  assert.equal(s2l7.skillAttackBonus, 30);
  assert.equal(s2l7.skillHits, 1);
  assert.equal(s2l7.skillMainParts[0].hits, 1);

  const s2m3 = operators.buildPreset("bluep", { presetStatus: "elite", skill: 2, skillLevel: 10 });
  assert.equal(s2m3.skillAttackBonus, 50);
  assert.equal(s2m3.skillHits, 2);
  assert.equal(s2m3.skillMainParts[0].hits, 2);
});

test("bluep S1 applies the current skill multiplier to the main target", () => {
  const l4 = operators.buildPreset("bluep", { presetStatus: "elite", skill: 1, skillLevel: 4, potential: 1 });
  assert.equal(l4.skillMainParts[0].multiplier, 140);

  const l7 = operators.buildPreset("bluep", { presetStatus: "elite", skill: 1, skillLevel: 7, potential: 1 });
  assert.equal(l7.skillMainParts[0].multiplier, 155);

  const m3 = operators.buildPreset("bluep", { presetStatus: "elite", skill: 1, skillLevel: 10, potential: 1 });
  assert.equal(m3.skillMainParts[0].multiplier, 200);

  const result = calculate({
    ...l7,
    target: { defense: 0, artsResistance: 0, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.skill.dph - result.normal.dph * 1.55) < 1e-9);
});

test("bluep end-to-end counts poison as direct damage-over-time in DPS", () => {
  const preset = operators.buildPreset("bluep", {
    presetStatus: "elite", skill: 2, skillLevel: 7, potential: 1
  });
  const result = calculate({
    ...preset,
    target: { defense: 0, artsResistance: 20, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.normal.attackPower - 524) < 1e-9);
  assert.ok(Math.abs(result.normal.interval - 1 / 1.1) < 1e-9);
  assert.ok(Math.abs(result.normal.dotDps - 60) < 1e-9);
  assert.ok(Math.abs(result.normal.dps - (524 / (1 / 1.1) + 60)) < 1e-9);
  assert.ok(Math.abs(result.skill.attackPower - 524 * 1.3) < 1e-9);
  assert.ok(Math.abs(result.skill.dps - (524 * 1.3 / (1 / 1.1) + 60)) < 1e-9);
});

test("irene preset uses 独行 attack, swordmaster double hit and 判决 multi-hit", () => {
  const normal = operators.buildPreset("irene", { presetStatus: "normal" });
  assert.equal(normal.baseAttack, 484);
  assert.equal(normal.equipmentSlots, 2);
  assert.equal(normal.skillId, 3);
  assert.equal(normal.normalHits, 2);
  assert.equal(normal.stateModifiers.normal.attackPercent, 60);
  assert.equal(normal.stateModifiers.normal.attackSpeed, 18);
  assert.ok(Math.abs(normal.stateModifiers.normal.percentPenetration.physical - 25) < 1e-9);
  assert.equal(normal.skillMainParts[0].multiplier, 250);
  assert.equal(normal.skillMainParts[1].hits, 10);
  assert.equal(normal.skillMainParts[1].multiplier, 200);
  assert.equal(normal.skillDuration, 3.5);

  const elite = operators.buildPreset("irene", { presetStatus: "elite", potential: 1 });
  assert.equal(elite.baseAttack, 575 + 50);
  assert.equal(elite.stateModifiers.normal.fixedPenetration.physical, 70);
  assert.ok(Math.abs(elite.stateModifiers.normal.percentPenetration.physical - 25) < 1e-9);
  assert.equal(elite.skillMainParts[1].multiplier, 230);

  const aerial = operators.buildPreset("irene", { presetStatus: "elite", targetAerial: true });
  assert.equal(aerial.stateModifiers.normal.percentPenetration.physical, 50);

  const sea = operators.buildPreset("irene", {
    presetStatus: "elite", potential: 5, seaMonster: true, module: "Y", moduleLevel: 3, iberiaLayers: 20
  });
  assert.equal(sea.baseAttack, 575 + 23 + 65);
  assert.equal(sea.stateModifiers.normal.attackSpeed, 42);
  assert.equal(sea.stateModifiers.normal.attackPercent, 60 + 20 + 10);

  const x3 = operators.buildPreset("irene", { presetStatus: "elite", module: "X", moduleLevel: 3, potential: 1 });
  assert.equal(x3.baseAttack, 575 + 80);
  assert.equal(x3.stateModifiers.normal.attackSpeed, 18 + 7);
  assert.equal(x3.stateModifiers.normal.percentPenetration.physical, 27.5);
  assert.equal(x3.stateModifiers.skill.damageMultipliers.find((item) => item.source.includes("技能伤害")).value, 1.1);
});

test("irene end-to-end hand calculation against 1000 defense", () => {
  const preset = operators.buildPreset("irene", { presetStatus: "elite", potential: 1 });
  const result = calculate({
    ...preset,
    target: { defense: 1000, artsResistance: 0, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.normal.attackPower - 1000) < 1e-9);
  assert.ok(Math.abs(result.normal.dph - 605) < 1e-9);
  assert.ok(Math.abs(result.normal.interval - 1.3 / 1.18) < 1e-9);
  assert.ok(Math.abs(result.normal.dps - 605 / (1.3 / 1.18)) < 1e-9);
  assert.ok(Math.abs(result.skill.dph - 17827.5) < 1e-9);
  assert.ok(Math.abs(result.skill.dps - 17827.5 / 3.5) < 1e-9);
});

test("olga preset uses 卫戍协议 Ⅲ阶 progression, trait attack scale and talent attack percent", () => {
  const normal = operators.buildPreset("olga", { presetStatus: "normal" });
  assert.equal(normal.baseAttack, 537);
  assert.equal(normal.equipmentSlots, 2);
  assert.equal(normal.skillId, 2);
  assert.equal(normal.normalInterval, 1.05);
  assert.equal(normal.stateModifiers.normal.attackScale, 1.2);
  assert.equal(normal.stateModifiers.normal.attackPercent, 10);
  assert.equal(normal.skillAttackBonus, 40);
  assert.equal(normal.stateModifiers.skill.attackPercent, 14);

  const elite = operators.buildPreset("olga", {
    presetStatus: "elite", skill: 2, skillLevel: 7, module: "X", moduleLevel: 1, potential: 1
  });
  assert.equal(elite.baseAttack, 614 + 20);
  assert.equal(elite.stateModifiers.normal.attackScale, 1.3);
  assert.equal(elite.stateModifiers.normal.attackPercent, 10);
  assert.equal(elite.stateModifiers.skill.attackPercent, 17);
  assert.equal(elite.skillAttackBonus, 50);
  assert.equal(elite.skillMainParts[0].hits, 1);

  const maxed = operators.buildPreset("olga", {
    presetStatus: "elite", skill: 2, skillLevel: 10, module: "X", moduleLevel: 3, potential: 5
  });
  assert.equal(maxed.baseAttack, 614 + 26 + 32);
  assert.equal(maxed.stateModifiers.normal.attackPercent, 17);
  assert.ok(Math.abs(maxed.stateModifiers.skill.attackPercent - 34) < 1e-9);
  assert.equal(maxed.skillAttackBonus, 80);

  const noElite = operators.buildPreset("olga", {
    presetStatus: "elite", skill: 2, skillLevel: 7, potential: 1, eliteInRange: false
  });
  assert.equal(noElite.stateModifiers.normal.attackPercent, 5);
  assert.equal(noElite.stateModifiers.skill.attackPercent, 8.5);

  const selfBlocked = operators.buildPreset("olga", {
    presetStatus: "elite", skill: 2, skillLevel: 7, potential: 1, targetBlockedBySelf: true
  });
  assert.equal(selfBlocked.stateModifiers.normal.attackScale, 1);
  assert.equal(selfBlocked.stateModifiers.skill.attackScale, 1);

  const s1 = operators.buildPreset("olga", { presetStatus: "elite", skill: 1, skillLevel: 7, potential: 1 });
  assert.equal(s1.skillMainParts[0].multiplier, 145);
  assert.equal(s1.skillMainParts[0].hits, 2);
  assert.equal(s1.skillHits, 2);
  assert.equal(s1.stateModifiers.skill.attackPercent, 10);
  assert.equal(s1.skillAttackBonus, 0);
});

test("olga end-to-end hand calculation against 500 defense", () => {
  const preset = operators.buildPreset("olga", {
    presetStatus: "elite", skill: 2, skillLevel: 7, module: "X", moduleLevel: 1, potential: 1
  });
  const result = calculate({
    ...preset,
    target: { defense: 500, artsResistance: 0, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.normal.attackPower - 697.4) < 1e-9);
  assert.ok(Math.abs(result.normal.dph - 406.62) < 1e-9);
  assert.ok(Math.abs(result.normal.interval - 1.05) < 1e-9);
  assert.ok(Math.abs(result.normal.dps - 406.62 / 1.05) < 1e-9);
  assert.ok(Math.abs(result.skill.attackPower - 1058.78) < 1e-9);
  assert.ok(Math.abs(result.skill.dph - 876.414) < 1e-9);
  assert.ok(Math.abs(result.skill.dps - 876.414 / 1.05) < 1e-9);
});

test("direct damage-over-time ticks count as non-addition events for extra damage triggers", () => {
  const result = calculate(baseConfig({
    baseAttack: 1000,
    extraDamage: [
      { source: "神经毒素", damageType: "arts", base: "flat", flatValue: 100, cadence: "perSecond", direct: true },
      { source: "奥术", damageType: "arts", multiplier: 30, cadence: "perHit", includeDirect: true },
      { source: "卡西米尔 6 人·攻击附真伤", damageType: "true", multiplier: 55, cadence: "perHit", includeDirect: true },
      { source: "叙拉古 6 人真伤", damageType: "true", multiplier: 10, cadence: "perHit" }
    ]
  }));
  assert.equal(result.valid, true);
  assert.ok(Math.abs(result.normal.extras.directTriggerDps - 850) < 1e-9);
  assert.ok(Math.abs(result.normal.dph - 1950) < 1e-9);
  assert.ok(Math.abs(result.normal.dps - 2900) < 1e-9);

  const directDot = result.normal.extras.directSources.find((source) => source.kind === "dot");
  assert.equal(directDot.source, "神经毒素");
  assert.equal(directDot.ticksPerSecond, 1);
  assert.equal(directDot.triggers.length, 2);
  assert.ok(Math.abs(directDot.triggers.find((item) => item.source === "奥术").dps - 300) < 1e-9);
  assert.ok(Math.abs(directDot.triggers.find((item) => item.source.includes("卡西米尔 6 人")).dps - 550) < 1e-9);

  const mainSource = result.normal.extras.directSources.find((source) => source.kind === "main");
  assert.equal(mainSource.triggers.length, 3);
  assert.ok(Math.abs(mainSource.triggers.find((item) => item.source.includes("卡西米尔 6 人")).dps - 550) < 1e-9);

  const arcane = result.normal.extras.parts.find((part) => part.source === "奥术");
  assert.equal(arcane.directTriggers.length, 2);
  assert.ok(Math.abs(arcane.directTriggers.find((item) => item.directKind === "main").dps - 300) < 1e-9);
  assert.ok(Math.abs(arcane.directTriggers.find((item) => item.directKind === "dot").dps - 300) < 1e-9);

  const siracusa = result.normal.extras.parts.find((part) => part.source.includes("叙拉古"));
  assert.equal(siracusa.directTriggers.length, 1);
  assert.equal(siracusa.directTriggers[0].directKind, "main");
});

test("each direct damage-over-time source settles triggered extra damage separately", () => {
  const result = calculate(baseConfig({
    baseAttack: 1000,
    extraDamage: [
      { source: "毒 A", damageType: "arts", base: "flat", flatValue: 100, hits: 2, cadence: "perSecond", direct: true },
      { source: "毒 B", damageType: "arts", base: "flat", flatValue: 50, cadence: "perSecond", direct: true },
      { source: "固定附加 DoT", damageType: "arts", base: "flat", flatValue: 40, cadence: "perSecond" },
      { source: "奥术", damageType: "arts", multiplier: 30, cadence: "perHit", includeDirect: true }
    ]
  }));
  assert.equal(result.valid, true);

  const directDots = result.normal.extras.directSources.filter((source) => source.kind === "dot");
  assert.deepEqual(directDots.map((source) => source.source), ["毒 A", "毒 B"]);
  assert.ok(Math.abs(directDots[0].triggers[0].dps - 600) < 1e-9);
  assert.ok(Math.abs(directDots[1].triggers[0].dps - 300) < 1e-9);

  const arcane = result.normal.extras.parts.find((part) => part.source === "奥术");
  assert.equal(arcane.directTriggers.length, 3);
  assert.ok(Math.abs(arcane.directTriggerDps - 900) < 1e-9);

  const fixedDot = result.normal.extras.parts.find((part) => part.source === "固定附加 DoT");
  assert.equal(fixedDot.directTriggers.length, 0);
  assert.equal(fixedDot.directTriggerDps, 0);
});

test("flat extra damage without an explicit multiplier uses the flat value as 100%", () => {
  const result = calculate(baseConfig({
    extraDamage: [{
      source: "流沙", damageType: "arts", base: "flat", flatValue: 1050,
      cadence: "perSecond", useDamageMultipliers: false
    }]
  }));
  assert.ok(Math.abs(result.normal.dotDps - 1050) < 1e-9);
  assert.equal(result.normal.extras.directSources.filter((source) => source.kind === "dot").length, 0);
  assert.equal(result.normal.extras.parts[0].directTriggers.length, 0);
});

test("bluep poison ticks trigger kazimierz six-person true damage after a transfer", () => {
  const preset = operators.buildPreset("bluep", { presetStatus: "elite", skill: 1, potential: 1 });
  const effects = rules.getActiveEffects({
    alliances: ["kazimierz"],
    conditions: { "kazimierz.layers": 0, "kazimierz.six": true }
  });
  const result = calculate({
    ...preset,
    extraDamage: [...preset.extraDamage, ...effects.extraDamage],
    target: { defense: 0, artsResistance: 0, elementalResistance: 0 }
  });
  assert.equal(result.valid, true);
  const sixKazimierz = result.normal.extras.parts.find((part) => part.source.includes("卡西米尔 6 人"));
  assert.ok(Math.abs(sixKazimierz.total - 524 * 0.55) < 1e-9);
  assert.ok(Math.abs(result.normal.extras.directTriggerDps - 524 * 0.55) < 1e-9);
  assert.equal(sixKazimierz.directTriggers.length, 2);
  assert.ok(Math.abs(sixKazimierz.directTriggers.find((item) => item.directKind === "dot").dps - 524 * 0.55) < 1e-9);
  assert.ok(Math.abs(sixKazimierz.directTriggers.find((item) => item.directKind === "main").dps - 524 * 0.55 * 1.1) < 1e-9);
});
