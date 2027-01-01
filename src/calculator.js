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
      baseAttackFlat: 0,
      attackPercent: 0,
      additionalAttack: 0,
      attackSpeed: 0,
      attackSpeedSkillMultiplier: 1,
      attackScale: { normal: 1, skill: 1 },
      damageMultipliers: [],
      skillDamageMultipliers: [],
      fixedPenetration: { physical: 0, arts: 0, elemental: 0 },
      percentPenetration: { physical: 0, arts: 0, elemental: 0 },
      resistanceReduction: { physical: 0, arts: 0, elemental: 0 },
      weakpoint: { normal: false, skill: false }
    };
  }

  function emptyStateModifiers() {
    return {
      attackPercent: 0,
      attackSpeed: 0,
      attackScale: 1,
      damageMultipliers: [],
      fixedPenetration: { physical: 0, arts: 0, elemental: 0 },
      percentPenetration: { physical: 0, arts: 0, elemental: 0 },
      weakpoint: false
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
      normalAttackScale: 100,
      skillAttackScale: 100,
      normalMainParts: null,
      skillMainParts: null,
      target: {
        defense: 0,
        artsResistance: 0,
        elementalResistance: 0
      },
      modifiers: emptyModifiers(),
      stateModifiers: {
        normal: emptyStateModifiers(),
        skill: emptyStateModifiers()
      },
      extraDamage: [],
      assumptions: [],
      omittedEffects: []
    };
  }

  function toNumber(value, fallback) {
    return Number.isFinite(Number(value)) ? Number(value) : fallback;
  }

  function sumPenetration(base, extra) {
    return {
      physical: toNumber(base?.physical, 0) + toNumber(extra?.physical, 0),
      arts: toNumber(base?.arts, 0) + toNumber(extra?.arts, 0),
      elemental: toNumber(base?.elemental, 0) + toNumber(extra?.elemental, 0)
    };
  }

  function multiplierValue(entry) {
    return typeof entry === "number" ? entry : toNumber(entry?.value, 1);
  }

  function product(entries) {
    return (entries || []).reduce((total, entry) => total * multiplierValue(entry), 1);
  }

  function normalizeModifiers(input) {
    const base = emptyModifiers();
    const modifiers = { ...base, ...(input || {}) };
    modifiers.attackScale = { ...base.attackScale, ...(input?.attackScale || {}) };
    modifiers.fixedPenetration = { ...base.fixedPenetration, ...(input?.fixedPenetration || {}) };
    modifiers.percentPenetration = { ...base.percentPenetration, ...(input?.percentPenetration || {}) };
    modifiers.resistanceReduction = { ...base.resistanceReduction, ...(input?.resistanceReduction || {}) };
    modifiers.weakpoint = { ...base.weakpoint, ...(input?.weakpoint || {}) };
    modifiers.damageMultipliers = input?.damageMultipliers || [];
    modifiers.skillDamageMultipliers = input?.skillDamageMultipliers || [];
    return modifiers;
  }

  function normalizeStateModifiers(input) {
    const base = emptyStateModifiers();
    const modifiers = { ...base, ...(input || {}) };
    modifiers.fixedPenetration = { ...base.fixedPenetration, ...(input?.fixedPenetration || {}) };
    modifiers.percentPenetration = { ...base.percentPenetration, ...(input?.percentPenetration || {}) };
    modifiers.damageMultipliers = input?.damageMultipliers || [];
    return modifiers;
  }

  function resolveModifiers(config, state) {
    const modifiers = normalizeModifiers(config.modifiers);
    const extra = normalizeStateModifiers(config.stateModifiers?.[state]);
    const isSkill = state === "skill";
    return {
      baseAttackFlat: toNumber(modifiers.baseAttackFlat, 0),
      attackPercent: toNumber(modifiers.attackPercent, 0) +
        (isSkill ? toNumber(config.skillAttackBonus, 0) : 0) +
        toNumber(extra.attackPercent, 0),
      additionalAttack: toNumber(modifiers.additionalAttack, 0),
      attackSpeed: toNumber(modifiers.attackSpeed, 0) + toNumber(extra.attackSpeed, 0),
      attackSpeedSkillMultiplier: toNumber(modifiers.attackSpeedSkillMultiplier, 1),
      attackScale: toNumber(modifiers.attackScale[state], 1) * toNumber(extra.attackScale, 1),
      damageMultipliers: [
        ...modifiers.damageMultipliers,
        ...(isSkill ? modifiers.skillDamageMultipliers : []),
        ...extra.damageMultipliers
      ],
      fixedPenetration: sumPenetration(modifiers.fixedPenetration, extra.fixedPenetration),
      percentPenetration: sumPenetration(modifiers.percentPenetration, extra.percentPenetration),
      resistanceReduction: sumPenetration(modifiers.resistanceReduction, extra.resistanceReduction),
      weakpoint: Boolean(modifiers.weakpoint[state] || extra.weakpoint)
    };
  }

  function effectiveResistance(value, reduction, fixed, percent, allowNegative) {
    const raw = ((value - reduction) - fixed) * (1 - percent / 100);
    return allowNegative ? raw : Math.max(0, raw);
  }

  function resolveAttackPower(config, state) {
    const modifiers = resolveModifiers(config, state);
    const rawBaseAttack = toNumber(config.baseAttack, 0);
    const base = rawBaseAttack + modifiers.baseAttackFlat;
    const attackPercent = modifiers.attackPercent;
    const additionalAttack = modifiers.additionalAttack;
    const value = base * (1 + attackPercent / 100) + additionalAttack;
    return {
      base,
      rawBaseAttack,
      baseAttackFlat: modifiers.baseAttackFlat,
      attackPercent,
      additionalAttack,
      value
    };
  }

  function resolveInterval(baseInterval, state, modifiers) {
    if (baseInterval === null || baseInterval === undefined || baseInterval === "") {
      return null;
    }
    const speed = Math.min(600, Math.max(20, 100 + toNumber(modifiers.attackSpeed, 0)));
    let interval = Number(baseInterval) * 100 / speed;
    if (state === "skill" && toNumber(modifiers.attackSpeedSkillMultiplier, 1) > 0) {
      interval /= toNumber(modifiers.attackSpeedSkillMultiplier, 1);
    }
    return interval;
  }

  function mitigateWith(baseDamage, damageType, target, modifiers) {
    const fixed = toNumber(modifiers.fixedPenetration?.[damageType], 0);
    const percent = toNumber(modifiers.percentPenetration?.[damageType], 0);
    const reduction = toNumber(modifiers.resistanceReduction?.[damageType], 0);

    if (damageType === "true") {
      return baseDamage;
    }
    if (damageType === "physical") {
      const defense = effectiveResistance(toNumber(target.defense, 0), reduction, fixed, percent, false);
      return Math.max(baseDamage - defense, baseDamage * 0.05);
    }
    if (damageType === "arts") {
      const resistance = effectiveResistance(toNumber(target.artsResistance, 0), reduction, fixed, percent, true);
      return Math.max(baseDamage * (1 - resistance / 100), baseDamage * 0.05);
    }
    const resistance = effectiveResistance(toNumber(target.elementalResistance, 0), reduction, fixed, percent, true);
    return Math.max(baseDamage * (1 - resistance / 100), baseDamage * 0.05);
  }

  function mitigate(baseDamage, damageType, config) {
    return mitigateWith(baseDamage, damageType, config.target || {}, resolveModifiers(config, "normal"));
  }

  function mitigateMain(raw, damageType, config, modifiers) {
    const target = config.target || {};
    const mitigated = mitigateWith(raw, damageType, target, modifiers);
    if (!modifiers.weakpoint || (damageType !== "physical" && damageType !== "arts")) {
      return { value: mitigated, damageType };
    }
    const physical = mitigateWith(raw, "physical", target, modifiers);
    const arts = mitigateWith(raw, "arts", target, modifiers);
    return arts > physical
      ? { value: arts, damageType: "arts" }
      : { value: physical, damageType: "physical" };
  }

  function resolveMainPart(part, context) {
    const raw = context.attackPower * toNumber(part.multiplier, 0) / 100 *
      (toNumber(part.attackScale, 100) / 100) * context.modifiers.attackScale;
    const damageType = part.damageType || context.damageType;
    const resolved = mitigateMain(raw, damageType, context.config, context.modifiers);
    const value = resolved.value * product(context.modifiers.damageMultipliers);
    const hits = toNumber(part.hits, 1);
    return {
      source: part.source || "主伤害",
      damageType: resolved.damageType,
      originalDamageType: damageType,
      multiplier: toNumber(part.multiplier, 0),
      attackScale: toNumber(part.attackScale, 100),
      raw,
      value,
      hits,
      total: value * hits
    };
  }

  function resolveExtraPart(part, context) {
    const baseValue = part.base === "flat"
      ? toNumber(part.flatValue, 0)
      : context.attackPower;
    const explicitMultiplier = part.multiplier === undefined || part.multiplier === null || part.multiplier === "";
    const multiplier = explicitMultiplier
      ? (part.base === "flat" ? 100 : 0)
      : toNumber(part.multiplier, 0);
    const raw = baseValue * multiplier / 100;
    const mitigated = mitigateWith(raw, part.damageType, context.config.target || {}, context.modifiers);
    const useDamageMultipliers = part.useDamageMultipliers !== false;
    const multiplierProduct = useDamageMultipliers ? product(context.modifiers.damageMultipliers) : 1;
    const value = mitigated * multiplierProduct;
    const probability = toNumber(part.probability ?? 1, 1);
    const hits = toNumber(part.hits ?? 1, 1);
    const stacks = toNumber(part.stacks ?? 1, 1);
    const cadence = part.cadence || part.triggerUnit || "perHit";
    let count = hits * stacks;
    if (cadence === "perHit") {
      count = context.totalMainHits * hits * stacks;
    }
    const expected = value * probability;
    return {
      source: part.source || "额外伤害",
      damageType: part.damageType,
      base: part.base || "attack",
      multiplier,
      raw,
      value,
      probability,
      expected,
      hits,
      stacks,
      cadence,
      count,
      guaranteed: value * count,
      total: expected * count,
      direct: Boolean(part.direct),
      includeDirect: Boolean(part.includeDirect),
      directTriggers: [],
      directTriggerDps: 0,
      useDamageMultipliers,
      note: part.note || ""
    };
  }

  function getMainParts(config, state) {
    const isSkill = state === "skill";
    const declared = isSkill ? config.skillMainParts : config.normalMainParts;
    if (Array.isArray(declared) && declared.length) {
      return declared;
    }
    return [{
      multiplier: isSkill ? config.skillAttackMultiplier : 100,
      attackScale: isSkill ? config.skillAttackScale : config.normalAttackScale,
      hits: isSkill ? config.skillHits : config.normalHits,
      damageType: isSkill ? config.skillDamageType : config.normalDamageType
    }];
  }

  function calculateState(config, state) {
    const isSkill = state === "skill";
    const modifiers = resolveModifiers(config, state);
    const attack = resolveAttackPower(config, state);
    const damageType = isSkill ? config.skillDamageType : config.normalDamageType;
    const mainParts = getMainParts(config, state);
    const totalMainHits = mainParts.reduce((total, part) => total + toNumber(part.hits, 1), 0);

    const mainDetails = mainParts.map((part) => resolveMainPart(part, {
      config,
      state,
      attackPower: attack.value,
      modifiers,
      damageType
    }));
    const mainDph = mainDetails.reduce((total, part) => total + part.total, 0);
    const baseInterval = isSkill ? config.skillInterval : config.normalInterval;
    const interval = resolveInterval(baseInterval, state, modifiers);
    const extraParts = [];
    let extraDph = 0;
    let dotDps = 0;
    for (const part of config.extraDamage || []) {
      if (part.enabled === false) {
        continue;
      }
      if (part.skillOnly && !isSkill) {
        continue;
      }
      if (part.normalOnly && isSkill) {
        continue;
      }
      const resolved = resolveExtraPart(part, {
        config,
        state,
        attackPower: attack.value,
        modifiers,
        totalMainHits
      });
      if (resolved.cadence === "perSecond") {
        dotDps += resolved.total;
      } else {
        extraDph += resolved.total;
      }
      extraParts.push(resolved);
    }

    const directSources = mainDetails.map((part) => ({
      kind: "main",
      source: part.source,
      damageType: part.damageType,
      perHit: part.value,
      hitsPerAttack: part.hits,
      perAttack: part.total,
      multiplier: part.multiplier,
      attackScale: part.attackScale,
      dps: null,
      triggers: []
    }));
    for (const part of extraParts) {
      if (part.direct && part.cadence === "perSecond") {
        directSources.push({
          kind: "dot",
          source: part.source,
          damageType: part.damageType,
          perHit: part.expected,
          ticksPerSecond: part.hits * part.stacks * part.probability,
          perAttack: null,
          multiplier: part.multiplier,
          attackScale: null,
          dps: part.total,
          triggers: [],
          note: part.note || ""
        });
      }
    }

    const dph = mainDph + extraDph;
    let hitDps = null;
    let attacksPerSecond = null;
    if (isSkill && config.skillDuration !== null && config.skillDuration !== undefined && config.skillDuration !== "") {
      const count = Math.max(1, toNumber(config.skillAttackCount, 1));
      attacksPerSecond = count / Number(config.skillDuration);
      hitDps = dph * attacksPerSecond;
    } else if (interval) {
      attacksPerSecond = 1 / interval;
      hitDps = dph * attacksPerSecond;
    }
    for (const source of directSources) {
      if (source.kind === "main" && attacksPerSecond !== null) {
        source.dps = source.perAttack * attacksPerSecond;
      }
    }

    let directTriggerDps = 0;
    for (const extra of extraParts) {
      if (extra.cadence !== "perHit") {
        continue;
      }
      for (const directSource of directSources) {
        if (directSource.kind === "main") {
          const countPerAttack = directSource.hitsPerAttack * extra.hits * extra.stacks;
          const triggerDph = extra.expected * countPerAttack;
          const triggerDps = attacksPerSecond === null ? null : triggerDph * attacksPerSecond;
          extra.directTriggers.push({
            directSource: directSource.source,
            directKind: "main",
            countPerAttack,
            dps: triggerDps
          });
          directSource.triggers.push({
            source: extra.source,
            damageType: extra.damageType,
            timing: "perAttack",
            countPerAttack,
            dph: triggerDph,
            dps: triggerDps
          });
        } else if (directSource.kind === "dot" && extra.includeDirect) {
          const countPerSecond = directSource.ticksPerSecond * extra.hits * extra.stacks;
          const triggerDps = extra.expected * countPerSecond;
          extra.directTriggerDps += triggerDps;
          extra.directTriggers.push({
            directSource: directSource.source,
            directKind: "dot",
            countPerSecond,
            dps: triggerDps
          });
          directSource.triggers.push({
            source: extra.source,
            damageType: extra.damageType,
            timing: "perSecond",
            countPerSecond,
            dps: triggerDps
          });
        }
      }
      directTriggerDps += extra.directTriggerDps;
    }
    const dps = hitDps === null ? null : hitDps + dotDps + directTriggerDps;

    return {
      attackPower: attack.value,
      attackBreakdown: attack,
      main: {
        perHit: mainDetails[0]?.value ?? 0,
        dph: mainDph,
        hits: totalMainHits,
        damageType,
        parts: mainDetails
      },
      extras: {
        dph: extraDph,
        dotDps,
        directTriggerDps,
        parts: extraParts,
        directSources
      },
      dph,
      interval,
      hitDps,
      dotDps,
      dps
    };
  }

  function validate(config) {
    const errors = [];
    ["baseAttack", "skillAttackBonus", "skillAttackMultiplier"].forEach((name) => {
      if (!Number.isFinite(Number(config[name])) || Number(config[name]) < 0) {
        errors.push(`${name} 必须是非负数字`);
      }
    });
    ["target.defense", "target.artsResistance", "target.elementalResistance"].forEach((name) => {
      const value = name.split(".").reduce((obj, key) => obj?.[key], config);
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
      if (config[name] !== null && config[name] !== undefined && config[name] !== "" &&
          (!Number.isFinite(Number(config[name])) || Number(config[name]) <= 0)) {
        errors.push(`${name} 必须是正数`);
      }
    });
    ["normalHits", "skillHits", "skillAttackCount"].forEach((name) => {
      if (config[name] !== null && config[name] !== undefined && config[name] !== "" &&
          (!Number.isInteger(Number(config[name])) || Number(config[name]) <= 0)) {
        errors.push(`${name} 必须是正整数`);
      }
    });
    (config.extraDamage || []).forEach((part, index) => {
      if (!DAMAGE_TYPES.includes(part.damageType)) {
        errors.push(`extraDamage[${index}].damageType 不是支持的伤害类型`);
      }
      if (!Number.isFinite(Number(part.probability ?? 1)) ||
          Number(part.probability ?? 1) < 0 || Number(part.probability ?? 1) > 1) {
        errors.push(`extraDamage[${index}].probability 必须在 0 到 1 之间`);
      }
    });
    return errors;
  }

  function calculate(input) {
    const defaults = defaultConfig();
    const config = {
      ...defaults,
      ...input,
      target: { ...defaults.target, ...(input.target || {}) },
      modifiers: normalizeModifiers(input.modifiers),
      stateModifiers: {
        normal: normalizeStateModifiers(input.stateModifiers?.normal),
        skill: normalizeStateModifiers(input.stateModifiers?.skill)
      }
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
    emptyStateModifiers,
    resolveModifiers,
    normalizeModifiers,
    validate,
    calculate,
    mitigate,
    resolveAttackPower,
    resolveInterval
  };
});
