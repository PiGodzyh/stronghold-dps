(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonCalculator = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const DAMAGE_TYPES = ["physical", "arts", "elemental", "true"];

  function emptyModifiers() {
    return {
      attackFlat: 0,
      attackPercent: 0,
      finalDamagePercent: 0,
      attackMultipliers: [],
      damageMultipliers: [],
      attackSpeedPercent: 0,
      fixedPenetration: {},
      percentPenetration: {}
    };
  }

  function defaultConfig() {
    return {
      baseAttack: 0,
      normalInterval: null,
      skillAttackBonus: 0,
      skillAttackMultiplier: 100,
      skillInterval: null,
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
      omittedEffects: []
    };
  }

  function numberOr(value, fallback) {
    return Number.isFinite(Number(value)) ? Number(value) : fallback;
  }

  function validate(config) {
    const errors = [];
    const requiredNonNegative = [
      ["baseAttack", config.baseAttack],
      ["skillAttackBonus", config.skillAttackBonus],
      ["skillAttackMultiplier", config.skillAttackMultiplier],
      ["normalHits", config.normalHits],
      ["skillHits", config.skillHits],
      ["target.defense", config.target?.defense],
      ["target.artsResistance", config.target?.artsResistance],
      ["target.elementalResistance", config.target?.elementalResistance]
    ];

    requiredNonNegative.forEach(([name, value]) => {
      if (!Number.isFinite(Number(value)) || Number(value) < 0) {
        errors.push(`${name} 必须是非负数字`);
      }
    });

    ["normalDamageType", "skillDamageType"].forEach((name) => {
      if (!DAMAGE_TYPES.includes(config[name])) {
        errors.push(`${name} 不是支持的伤害类型`);
      }
    });

    ["normalInterval", "skillInterval", "skillDuration"].forEach((name) => {
      if (config[name] !== null && config[name] !== undefined &&
          (!Number.isFinite(Number(config[name])) || Number(config[name]) <= 0)) {
        errors.push(`${name} 必须是正数`);
      }
    });

    ["normalHits", "skillHits", "skillAttackCount"].forEach((name) => {
      if (config[name] !== null && config[name] !== undefined &&
          (!Number.isInteger(Number(config[name])) || Number(config[name]) <= 0)) {
        errors.push(`${name} 必须是正整数`);
      }
    });

    const modifiers = config.modifiers || emptyModifiers();
    ["attackFlat", "attackPercent", "finalDamagePercent", "attackSpeedPercent"].forEach((name) => {
      if (!Number.isFinite(Number(modifiers[name])) || Number(modifiers[name]) < 0) {
        errors.push(`modifiers.${name} 必须是非负数字`);
      }
    });
    if (100 + Number(modifiers.attackSpeedPercent) <= 0) {
      errors.push("有效攻速必须大于 0");
    }

    (config.extraDamage || []).forEach((part, index) => {
      if (!DAMAGE_TYPES.includes(part.damageType)) {
        errors.push(`extraDamage[${index}].damageType 不是支持的伤害类型`);
      }
      if (!Number.isFinite(Number(part.probability)) ||
          Number(part.probability) < 0 || Number(part.probability) > 1) {
        errors.push(`extraDamage[${index}].probability 必须在 0 到 1 之间`);
      }
    });

    return errors;
  }

  function effectiveResistance(value, fixed, percent) {
    return Math.max(0, (value - fixed) * (1 - percent / 100));
  }

  function resolveAttackPower(config, skill) {
    const modifiers = config.modifiers || emptyModifiers();
    const skillBonus = skill ? Number(config.skillAttackBonus) : 0;
    const attackBeforePercent = Number(config.baseAttack) + Number(modifiers.attackFlat);
    const selfMultiplier = 1 + (Number(modifiers.attackPercent) + skillBonus) / 100;
    const externalMultiplier = (modifiers.attackMultipliers || [])
      .reduce((product, multiplier) => product * Number(multiplier), 1);
    return attackBeforePercent * selfMultiplier * externalMultiplier;
  }

  function resolveInterval(baseInterval, modifiers) {
    if (baseInterval === null || baseInterval === undefined) {
      return null;
    }
    const speed = 100 + Number(modifiers.attackSpeedPercent || 0);
    return Number(baseInterval) * 100 / speed;
  }

  function mitigate(baseDamage, damageType, config) {
    const target = config.target;
    const modifiers = config.modifiers || emptyModifiers();
    const fixed = Number(modifiers.fixedPenetration?.[damageType] || 0);
    const percent = Number(modifiers.percentPenetration?.[damageType] || 0);

    if (damageType === "true") {
      return baseDamage;
    }
    if (damageType === "physical") {
      const defense = effectiveResistance(Number(target.defense), fixed, percent);
      return Math.max(baseDamage - defense, baseDamage * 0.05);
    }
    if (damageType === "arts") {
      const resistance = effectiveResistance(Number(target.artsResistance), fixed, percent);
      return Math.max(baseDamage * (1 - resistance / 100), baseDamage * 0.05);
    }
    const resistance = effectiveResistance(Number(target.elementalResistance), fixed, percent);
    return Math.max(baseDamage * (1 - resistance / 100), baseDamage * 0.05);
  }

  function resolveDamagePart(part, context) {
    const baseValue = part.base === "flat"
      ? Number(part.flatValue || 0)
      : part.base === "baseAttack"
        ? Number(context.baseAttack)
        : Number(context.attackPower);
    const skillMultiplier = part.usesSkillMultiplier ? Number(context.skillMultiplier) / 100 : 1;
    const raw = (baseValue * Number(part.multiplier || 0) / 100) * skillMultiplier;
    const mitigated = mitigate(raw, part.damageType, context.config);
    const modifiers = context.config.modifiers || {};
    const finalDamagePercent = part.ignoreFinalDamage
      ? 0
      : Number(modifiers.finalDamagePercent || 0);
    const damageMultiplier = (modifiers.damageMultipliers || [])
      .reduce((product, multiplier) => product * Number(multiplier), 1);
    const value = mitigated * (1 + finalDamagePercent / 100) * damageMultiplier;
    const probability = Number(part.probability ?? 1);
    return {
      source: part.source || "未命名伤害",
      damageType: part.damageType,
      raw,
      value,
      probability,
      expected: value * probability,
      hits: Number(part.hits || 1),
      triggerUnit: part.triggerUnit || "perAttack"
    };
  }

  function calculateState(config, state) {
    const skill = state === "skill";
    const damageType = skill ? config.skillDamageType : config.normalDamageType;
    const hits = Number(skill ? config.skillHits : config.normalHits);
    const skillMultiplier = skill ? Number(config.skillAttackMultiplier) : 100;
    const attackPower = resolveAttackPower(config, skill);
    const mainPart = {
      source: skill ? "技能主攻击" : "平A主攻击",
      damageType,
      base: "finalAttack",
      multiplier: skillMultiplier,
      flatValue: 0,
      probability: 1,
      usesSkillMultiplier: false
    };
    const main = resolveDamagePart(mainPart, {
      config,
      attackPower,
      baseAttack: config.baseAttack,
      skillMultiplier
    });
    const mainDph = main.value * hits;
    const extraParts = [];
    let extraDph = 0;

    for (const part of config.extraDamage || []) {
      if (part.enabled === false) {
        continue;
      }
      const resolved = resolveDamagePart(part, {
        config,
        attackPower,
        baseAttack: config.baseAttack,
        skillMultiplier
      });
      const triggerCount = resolved.triggerUnit === "perHit" ? hits : 1;
      const count = triggerCount * resolved.hits;
      const expected = resolved.expected * count;
      extraDph += expected;
      extraParts.push({
        ...resolved,
        count,
        guaranteed: resolved.value * count,
        expected
      });
    }

    const dph = mainDph + extraDph;
    const baseInterval = skill ? config.skillInterval : config.normalInterval;
    const interval = resolveInterval(baseInterval, config.modifiers || emptyModifiers());
    const attackCount = skill ? config.skillAttackCount : null;
    const duration = skill ? config.skillDuration : null;
    const dps = attackCount && duration
      ? dph * attackCount / duration
      : interval
        ? dph / interval
        : null;

    return {
      attackPower,
      main: {
        dph: mainDph,
        perHit: main.value,
        damageType,
        hits
      },
      extras: {
        dph: extraDph,
        parts: extraParts
      },
      dph,
      interval,
      dps
    };
  }

  function calculate(input) {
    const config = {
      ...defaultConfig(),
      ...input,
      target: { ...defaultConfig().target, ...(input.target || {}) },
      modifiers: { ...emptyModifiers(), ...(input.modifiers || {}) }
    };
    const errors = validate(config);
    if (errors.length) {
      return { valid: false, errors };
    }

    const normal = calculateState(config, "normal");
    const skill = calculateState(config, "skill");
    return {
      valid: true,
      config,
      attackPower: {
        normal: normal.attackPower,
        skill: skill.attackPower
      },
      normal,
      skill,
      assumptions: config.assumptions || [],
      omittedEffects: config.omittedEffects || []
    };
  }

  return {
    DAMAGE_TYPES,
    defaultConfig,
    emptyModifiers,
    validate,
    calculate,
    mitigate,
    resolveAttackPower,
    resolveInterval
  };
});
