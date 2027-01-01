(function (root, factory) {
  const isNode = typeof module !== "undefined" && module.exports;
  const api = factory(
    isNode ? require("./data/expr.js") : root.GarrisonExpr,
    isNode ? require("./data/effect-engine.js") : root.GarrisonEffectEngine,
    isNode ? require("./data/operators.js") : root.GarrisonOperatorData
  );
  if (isNode) {
    module.exports = api;
  }
  root.GarrisonOperators = api;
})(typeof window !== "undefined" ? window : globalThis, function (expr, engine, operatorData) {
  const SKILL_LEVEL_LABELS = ["1级", "2级", "3级", "4级", "5级", "6级", "7级", "专一", "专二", "专三"];
  const OPERATORS = operatorData.operators;
  const operatorEffects = operatorData.effects;
  const effectsByOwner = engine.indexByOwner(operatorEffects);

  function interpolate(phase, level) {
    const maxLevel = phase.maxLevel;
    const lv = Math.min(maxLevel, Math.max(1, Math.round(Number(level) || 1)));
    if (maxLevel <= 1) return phase.min;
    return Math.round(phase.min + (phase.max - phase.min) * (lv - 1) / (maxLevel - 1));
  }

  function baseAttackMul(operatorId, context) {
    const rows = effectsByOwner.get(operatorId) || [];
    let value = 1;
    const factors = [];
    for (const row of rows) {
      if (row.zone !== "baseAttackMul") continue;
      if (row.when !== undefined && !expr.evaluate(row.when, context)) continue;
      const factor = Number(expr.evaluate(row.value, context));
      value *= factor;
      factors.push({ source: row.source || row.id, value: factor });
    }
    return { value, factors };
  }

  function baseStats(operatorId, options) {
    const op = OPERATORS[operatorId];
    const elite = Math.min(2, Math.max(0, Number(options.elite) || 0));
    const level = Math.max(1, Number(options.level) || 1);
    const maxPotential = op.maxPotential || 6;
    const potential = Math.min(maxPotential, Math.max(1, Number(options.potential) || 1));
    const moduleId = options.module || "none";
    const moduleLevel = Math.min(3, Math.max(0, Number(options.moduleLevel) || 0));
    const module = op.modules[moduleId];
    const phase = op.phases[elite];
    const leveled = interpolate(phase, Math.min(level, phase.maxLevel));
    const potentialAttack = potential >= op.potentialAttackRank ? op.potentialAttack : 0;
    const moduleAttack = module && moduleLevel > 0 ? module.attack[moduleLevel - 1] || 0 : 0;
    const rawBase = leveled + potentialAttack + moduleAttack;
    const selfOwned = op.selfOwned.find((item) => item.value === (options.selfOwned || "none")) || op.selfOwned[0];
    const isElite = options.isElite !== undefined ? Boolean(options.isElite) : options.presetStatus === "elite";
    const mul = baseAttackMul(operatorId, {
      selfOwnedPercent: selfOwned.attackPercent,
      isElite,
      presetStatus: isElite ? "elite" : "normal"
    });
    return {
      baseAttack: rawBase * mul.value,
      leveled,
      potentialAttack,
      moduleAttack,
      selfOwnedPercent: selfOwned.attackPercent,
      selfOwnedTier: selfOwned.tier,
      selfOwnedLabel: selfOwned.label,
      baseAttackMul: mul.value,
      baseAttackFactors: mul.factors,
      elite,
      level,
      maxLevel: phase.maxLevel,
      moduleId,
      moduleLevel
    };
  }

  function talentValues(op, options) {
    const potential = Math.min(6, Math.max(1, Number(options.potential) || 1));
    const moduleId = options.module || "none";
    const moduleLevel = Math.min(3, Math.max(0, Number(options.moduleLevel) || 0));
    let talent1Scale = 160;
    let talent2Pen = 25;
    if (moduleId === "X" && moduleLevel > 0 && op.modules.X.talent1Scale[moduleLevel - 1]) {
      talent1Scale = op.modules.X.talent1Scale[moduleLevel - 1];
    }
    if (moduleId === "Y" && moduleLevel > 1 && op.modules.Y.talent2Pen[moduleLevel - 1]) {
      talent2Pen = op.modules.Y.talent2Pen[moduleLevel - 1];
    }
    if (potential >= 2) talent1Scale += 5;
    if (potential >= 5) talent2Pen += 5;
    return { talent1Scale, talent2Pen };
  }

  function skillSummary(op, skill, skillLevel) {
    if (!skill) return "";
    const index = Math.min(9, Math.max(0, (Number(skillLevel) || 1) - 1));
    if (op.id === "bluep") {
      if (skill.id === 1) {
        return `替换下一次攻击，对主目标造成相当于攻击力 ${skill.multipliers[index]}% 的物理伤害，并额外攻击 1 个目标；额外目标不计入单目标，技能 DPS 按一次攻击间隔估算。`;
      }
      const extra = skill.mainExtraShots && skill.mainExtraShots[index] ? "，并对主目标额外射击 1 次" : "";
      return `攻击力 +${skill.attackPercents[index]}%，持续 ${skill.durations[index]} 秒；每次攻击额外攻击 2 个目标${extra}（单目标只计主目标）。`;
    }
    if (op.id === "irene") {
      if (skill.id === 1) {
        return `下一次攻击造成两段相当于攻击力 ${skill.multipliers[index]}% 的物理伤害并使其浮空 1 秒。`;
      }
      if (skill.id === 2) {
        return `对前方范围内最多 ${skill.targets[index]} 名地面敌人造成相当于攻击力 ${skill.multipliers[index]}% 的物理伤害并浮空 ${skill.levitate[index]} 秒；可充能 2 次。`;
      }
      return `对周围所有地面敌人造成 ${skill.initialMultipliers[index]}% 物理伤害并浮空 ${skill.levitate[index]} 秒，随后快速轰击 ${skill.bombardHits[index]} 次，每次 ${skill.bombardMultipliers[index]}% 物理伤害；技能动画固定 ${skill.duration} 秒。`;
    }
    if (op.id === "olga") {
      if (skill.id === 1) {
        return `下次攻击连续攻击两次，每次造成相当于攻击力 ${skill.multipliers[index]}% 的物理伤害（${skill.spCost[index]} 技力，攻击回复·自动触发）。`;
      }
      return `攻击力 +${skill.attackPercents[index]}%，攻击范围扩大，天赋「先声夺人」效果提升至 ${skill.talentScales[index]} 倍，每次攻击使目标停顿 2 秒，持续 ${skill.duration} 秒。`;
    }
    if (skill.attackPercents) {
      const attackIndex = Math.min(skill.attackPercents.length - 1, index);
      const hp = skill.hpPercents ? `，生命上限 +${skill.hpPercents[attackIndex]}%` : "";
      return `攻击间隔缩短 ${skill.intervalFlat} 秒，攻击力 +${skill.attackPercents[attackIndex]}%${hp}，持续 ${skill.duration} 秒；技能期间免疫异常状态并同时攻击敌方与我方。`;
    }
    return skill.summary || "";
  }

  function buildDegenbrecherPreset(op, merged, stats, options) {
    const talents = talentValues(op, merged);
    const skillId = Number(options.skill) || 3;
    const skill = op.skills.find((item) => item.id === skillId) || op.skills[2];
    const skillIndex = merged.skillLevel - 1;
    const targetBlocked = options.targetBlocked !== false;
    const targetTrembling = options.targetTrembling !== false;
    const module = op.modules[merged.module];
    const moduleLevel = merged.moduleLevel;
    const moduleYAttackPercent = module && module.attackPercent ? module.attackPercent[Math.max(0, moduleLevel - 1)] || 0 : 0;
    const guaranteed = Boolean(skill.talentGuaranteed);
    const trembleApplies = guaranteed || targetTrembling;

    // 锏的天赋 / 模组 / 局外练度乘区由 src/data/operators.js 的效果表决定
    const opEffects = engine.applyRows(engine.emptyEffects(), effectsByOwner.get(op.id), {
      talent1Scale: talents.talent1Scale,
      talent2Pen: talents.talent2Pen,
      skillGuaranteed: guaranteed,
      trembleApplies,
      module: merged.module,
      moduleLevel,
      moduleYAttackPercent,
      selfOwnedPercent: stats.selfOwnedPercent,
      isCooperate: Boolean(op.isCooperate),
      isSolo: Boolean(op.isSolo),
      isElite: merged.isElite,
      presetStatus: merged.presetStatus
    });
    const normalScale = Number((opEffects.modifiers.attackScale.normal * 100).toFixed(6));
    const skillScale = Number((opEffects.modifiers.attackScale.skill * 100).toFixed(6));
    const attackPercent = opEffects.modifiers.attackPercent;
    const fixedPenPhysical = opEffects.modifiers.fixedPenetration.physical;
    const penPercent = opEffects.modifiers.percentPenetration.physical;
    const skillDamageMultipliers = opEffects.modifiers.skillDamageMultipliers;
    const traitDamageMultipliers = opEffects.modifiers.damageMultipliers;
    const defIgnore = talents.talent2Pen;
    const expectedNormalScale = normalScale;
    const guaranteedScale = skillScale;

    let normalParts = [{ multiplier: 100, hits: 2, attackScale: normalScale, source: "普攻连击" }];
    let skillParts;
    let skillHits;
    if (skill.id === 1) {
      const multiplier = skill.multipliers[skillIndex];
      skillParts = [{ multiplier, hits: 2, attackScale: normalScale, source: "纯粹的武力" }];
      skillHits = 2;
    } else if (skill.id === 2) {
      const multiplier = skill.multipliers[skillIndex];
      const hits = targetBlocked ? skill.hitsBlocked : skill.hits;
      skillParts = [{ multiplier, hits, attackScale: skillScale, source: "无声的嘲笑" }];
      skillHits = hits;
    } else {
      const slash = skill.slashes[skillIndex];
      const final = skill.final[skillIndex];
      skillParts = [
        { multiplier: slash, hits: skill.slashHits, attackScale: skillScale, source: "连斩" },
        { multiplier: final, hits: 1, attackScale: skillScale, source: "收尾" }
      ];
      skillHits = skill.slashHits + 1;
    }

    const baseModifier = {
      attackPercent,
      fixedPenetration: { physical: fixedPenPhysical },
      percentPenetration: { physical: penPercent },
      damageMultipliers: []
    };
    const copyMultipliers = (items) => (items || []).map((item) => ({ ...item }));
    const normalModifiers = { ...baseModifier, damageMultipliers: copyMultipliers(traitDamageMultipliers) };
    const skillModifiers = {
      ...baseModifier,
      damageMultipliers: [...copyMultipliers(traitDamageMultipliers), ...copyMultipliers(skillDamageMultipliers)]
    };

    const assumptions = [...op.notes];
    assumptions.push(`天赋“天生的武者”：攻击力提升至 ${talents.talent1Scale}%（${guaranteed ? "技能期间 100% 触发" : "10% 概率，按期望计"}）`);
    assumptions.push(`天赋“活着的传奇”：无视 ${defIgnore}% 防御（${trembleApplies ? "目标处于战栗" : "目标未战栗，仅按触发天赋当次的 10% 概率期望计"}）`);
    if (merged.module === "X" && moduleLevel > 0) assumptions.push("模组 X：技能造成的伤害 ×1.10");
    if (merged.module === "Y" && moduleLevel > 0) assumptions.push("模组 Y：攻击无视 70 点防御" + (moduleYAttackPercent ? `，攻击力 +${moduleYAttackPercent}%` : ""));
    if (stats.selfOwnedPercent) assumptions.push(`局外练度档位：${stats.selfOwnedLabel} → 基础攻击力 ×${(1 + stats.selfOwnedPercent / 100).toFixed(2)}`);
    if (skill.id === 2) assumptions.push(`S2 目标${targetBlocked ? "被阻挡（3 次斩击）" : "未被阻挡（2 次斩击）"}`);
    if (skill.id === 3) assumptions.push("S3 技能时长按 5 秒估算（PRTS 备注：每 0.3 秒 1 次伤害，共 10 次，随后收尾）");
    if (skill.id === 1) assumptions.push("S1 为瞬发技能，DPS 按一次攻击间隔 1.3 秒估算");
    if (skill.id === 2) assumptions.push("S2 为瞬发技能，DPS 按一次攻击间隔 1.3 秒估算；可充能 2 次未折算");

    return {
      operatorId: op.id,
      name: op.name,
      skillName: skill.name,
      skillId: skill.id,
      skillLevelLabel: SKILL_LEVEL_LABELS[skillIndex],
      presetStatus: merged.presetStatus,
      baseAttack: stats.baseAttack,
      baseAttackBreakdown: stats,
      equipmentSlots: op.presets[merged.presetStatus]?.equipmentSlots || 2,
      normalInterval: 1.3,
      skillInterval: null,
      skillAttackBonus: 0,
      skillAttackMultiplier: skillParts[0].multiplier,
      skillDuration: skill.duration,
      skillAttackCount: 1,
      normalHits: 2,
      skillHits,
      normalDamageType: "physical",
      skillDamageType: "physical",
      normalMainParts: normalParts,
      skillMainParts: skillParts,
      stateModifiers: { normal: normalModifiers, skill: skillModifiers },
      talentInfo: {
        talent1Scale: talents.talent1Scale,
        talent2Pen: defIgnore,
        guaranteed,
        expectedNormalScale,
        defIgnoreActive: trembleApplies
      },
      assumptions,
      summary: {
        trait: op.trait,
        skill: skill.summary,
        talent: `造成伤害时 10% 概率攻击力提升至 ${talents.talent1Scale}% 并使目标战栗 5 秒；攻击战栗目标无视 ${defIgnore}% 防御。`,
        module: module ? `模组 ${merged.module}「${module.name}」Lv.${moduleLevel}：${module.traitText}` : "无模组"
      }
    };
  }

  function buildAcrbotPreset(op, merged, stats, options) {
    const skill = op.skills[0];
    const skillIndex = merged.skillLevel - 1;
    const attackPercent = skill.attackPercents[skillIndex];
    const hpPercent = skill.hpPercents ? skill.hpPercents[skillIndex] : 0;
    const skillInterval = Number((op.attackInterval - skill.intervalFlat).toFixed(3));
    const module = op.modules[merged.module];
    const moduleLevel = merged.moduleLevel;

    const opEffects = engine.applyRows(engine.emptyEffects(), effectsByOwner.get(op.id), {
      selfOwnedPercent: stats.selfOwnedPercent,
      isCooperate: Boolean(op.isCooperate),
      isSolo: Boolean(op.isSolo),
      isElite: merged.isElite,
      presetStatus: merged.presetStatus
    });
    const copyMultipliers = (items) => (items || []).map((item) => ({ ...item }));
    const traitDamageMultipliers = copyMultipliers(opEffects.modifiers.damageMultipliers);
    const baseModifier = {
      attackPercent: opEffects.modifiers.attackPercent,
      fixedPenetration: { ...opEffects.modifiers.fixedPenetration },
      percentPenetration: { ...opEffects.modifiers.percentPenetration },
      damageMultipliers: []
    };
    const normalModifiers = { ...baseModifier, damageMultipliers: [] };
    const skillModifiers = { ...baseModifier, damageMultipliers: [] };
    const normalParts = [{ multiplier: 100, hits: 1, attackScale: 100, source: "普通攻击" }];
    const skillParts = [{ multiplier: 100, hits: 1, attackScale: 100, source: "大丑的愤怒" }];
    const garrisonMultiplier = merged.isElite ? 2.2 : 1.6;
    const assumptions = [
      ...op.notes,
      `技能「大丑的愤怒」：技能等级 ${SKILL_LEVEL_LABELS[skillIndex]}（${merged.isElite ? "精锐" : "普通"}固定），攻击力 +${attackPercent}%、生命上限 +${hpPercent}%，攻击间隔 ${op.attackInterval} → ${skillInterval} 秒，持续 ${skill.duration} 秒，消耗 ${skill.spCost[skillIndex]} 技力（攻击回复）`,
      `作战能力：基础攻击力 ×${garrisonMultiplier.toFixed(2)}（${merged.isElite ? "+120%" : "+60%"}）`,
      `技能期 DPS 按攻击间隔持续输出折算（满 ${skill.duration} 秒约 ${Math.round(skill.duration / skillInterval)} 次攻击），不含攻击回复技力的空窗；实际间隔与攻击次数会随攻速变化`
    ];
    if (merged.module === "X" && moduleLevel > 0) {
      assumptions.push(`模组 X「${module.name}」Lv.${moduleLevel}：攻击 +${stats.moduleAttack}（计入原始攻击力后再乘作战能力）`);
    }
    if (stats.selfOwnedPercent) {
      assumptions.push(`局外练度档位：${stats.selfOwnedLabel} → 基础攻击力 ×${(1 + stats.selfOwnedPercent / 100).toFixed(2)}`);
    }

    return {
      operatorId: op.id,
      name: op.name,
      skillName: skill.name,
      skillId: skill.id,
      skillLevelLabel: SKILL_LEVEL_LABELS[skillIndex],
      presetStatus: merged.presetStatus,
      baseAttack: stats.baseAttack,
      baseAttackBreakdown: stats,
      equipmentSlots: op.presets[merged.presetStatus]?.equipmentSlots || 2,
      normalInterval: op.attackInterval,
      skillInterval,
      skillAttackBonus: attackPercent,
      skillAttackMultiplier: 100,
      skillDuration: null,
      skillAttackCount: null,
      normalHits: 1,
      skillHits: 1,
      normalDamageType: "physical",
      skillDamageType: "physical",
      normalMainParts: normalParts,
      skillMainParts: skillParts,
      modifiers: { damageMultipliers: traitDamageMultipliers },
      stateModifiers: { normal: normalModifiers, skill: skillModifiers },
      assumptions,
      summary: {
        trait: op.trait,
        skill: skillSummary(op, skill, merged.skillLevel),
        talent: "第一天赋「酋长之威」：同时攻击阻挡的所有敌人；普通可穿戴 4 件装备，精锐 6 件。第二天赋「荒蛮之心」：被击倒时造成 150% 攻击力法术溅射伤害（模组 2 级起 200%，不计入常规 DPS）。",
        module: module && moduleLevel > 0 ? `模组 ${merged.module}「${module.name}」Lv.${moduleLevel}：攻击 +${stats.moduleAttack}；${module.traitText}` : "无模组"
      }
    };
  }

  function buildBluepPreset(op, merged, stats, options) {
    const skillId = Number(options.skill) || op.defaultSkill || 1;
    const skill = op.skills.find((item) => item.id === skillId) || op.skills[0];
    const skillIndex = Math.min(9, Math.max(0, merged.skillLevel - 1));
    const module = op.modules[merged.module];
    const moduleLevel = merged.moduleLevel;
    const moduleAttack = module && moduleLevel > 0 ? module.attack[moduleLevel - 1] || 0 : 0;
    const moduleSpeed = module && moduleLevel > 0 && module.attackSpeed ? module.attackSpeed[moduleLevel - 1] || 0 : 0;
    let poisonDps = stats.elite >= 2 ? 75 : (stats.elite === 1 ? 30 : 0);
    if (stats.elite >= 2 && merged.module === "Y" && moduleLevel > 0 && module.poisonDps) {
      poisonDps = module.poisonDps[moduleLevel - 1] || poisonDps;
    }
    if (merged.potential >= 5) poisonDps += 10;

    const opEffects = engine.applyRows(engine.emptyEffects(), effectsByOwner.get(op.id), {
      selfOwnedPercent: stats.selfOwnedPercent,
      isCooperate: Boolean(op.isCooperate),
      isSolo: Boolean(op.isSolo),
      isElite: merged.isElite,
      presetStatus: merged.presetStatus,
      iberiaLayers: merged.iberiaLayers,
      module: merged.module,
      moduleLevel,
      moduleAttack,
      moduleSpeed,
      poisonDps
    });
    const copyMultipliers = (items) => (items || []).map((item) => ({ ...item }));
    const traitDamageMultipliers = copyMultipliers(opEffects.modifiers.damageMultipliers);
    const skillDamageMultipliers = copyMultipliers(opEffects.modifiers.skillDamageMultipliers);
    const baseModifier = {
      attackPercent: opEffects.modifiers.attackPercent,
      attackSpeed: opEffects.modifiers.attackSpeed,
      fixedPenetration: { ...opEffects.modifiers.fixedPenetration },
      percentPenetration: { ...opEffects.modifiers.percentPenetration },
      damageMultipliers: []
    };
    const normalModifiers = { ...baseModifier, damageMultipliers: [] };
    const skillModifiers = { ...baseModifier, damageMultipliers: [...skillDamageMultipliers] };
    const normalParts = [{ multiplier: 100, hits: 1, attackScale: 100, source: "普通攻击" }];

    let skillAttackBonus = 0;
    let skillParts;
    let skillHits;
    let skillAssumption;
    if (skill.id === 1) {
      const multiplier = skill.multipliers[skillIndex];
      skillParts = [{ multiplier, hits: 1, attackScale: 100, source: "二重射击·自动（主目标）" }];
      skillHits = 1;
      skillAssumption = `S1「二重射击·自动」：替换下一次攻击，对主目标造成相当于攻击力 ${multiplier}% 的物理伤害，并额外攻击 1 个目标（额外目标不计入单目标）；技能 DPS 按一次攻击间隔估算`;
    } else {
      const attackPercent = skill.attackPercents[skillIndex];
      const duration = skill.durations[skillIndex];
      const hits = 1 + (skill.mainExtraShots ? skill.mainExtraShots[skillIndex] : 0);
      skillAttackBonus = attackPercent;
      skillParts = [{ multiplier: 100, hits, attackScale: 100, source: "毒液散射" }];
      skillHits = hits;
      skillAssumption = `S2「毒液散射」：攻击力 +${attackPercent}%，持续 ${duration} 秒；每次攻击额外攻击 2 个目标（不计入单目标）${hits > 1 ? "；专一及以上对主目标额外射击 1 次" : ""}`;
    }

    const assumptions = [...op.notes, ...opEffects.assumptions, skillAssumption];
    if (stats.potentialAttack > 0) assumptions.push(`潜能 4：攻击力 +${stats.potentialAttack}`);
    if (merged.potential >= 5) assumptions.push("潜能 5：神经毒素每秒伤害 +10");

    return {
      operatorId: op.id,
      name: op.name,
      skillName: skill.name,
      skillId: skill.id,
      skillLevelLabel: SKILL_LEVEL_LABELS[skillIndex],
      presetStatus: merged.presetStatus,
      baseAttack: stats.baseAttack,
      baseAttackBreakdown: stats,
      equipmentSlots: op.presets[merged.presetStatus]?.equipmentSlots || 2,
      normalInterval: op.attackInterval,
      skillInterval: op.attackInterval,
      skillAttackBonus,
      skillAttackMultiplier: skillParts[0].multiplier,
      skillDuration: null,
      skillAttackCount: null,
      normalHits: 1,
      skillHits,
      normalDamageType: "physical",
      skillDamageType: "physical",
      normalMainParts: normalParts,
      skillMainParts: skillParts,
      modifiers: { damageMultipliers: traitDamageMultipliers },
      stateModifiers: { normal: normalModifiers, skill: skillModifiers },
      extraDamage: opEffects.extraDamage,
      attackSources: opEffects.attackSources,
      speedSources: opEffects.speedSources,
      assumptions,
      summary: {
        trait: op.trait,
        skill: skillSummary(op, skill, merged.skillLevel),
        talent: `天赋「神经毒素」：攻击使目标中毒，3 秒内每秒受到 ${poisonDps} 点法术持续伤害（直伤，非附加伤害）；干员特质：伊比利亚每 ${merged.isElite ? 1 : 2} 层本干员攻击力 +1%。`,
        module: module && moduleLevel > 0
          ? `模组 ${merged.module}「${module.name}」Lv.${moduleLevel}：攻击 +${moduleAttack}、攻速 +${moduleSpeed}；${module.traitText}`
          : "无模组"
      }
    };
  }

  function buildIrenePreset(op, merged, stats, options) {
    const skillId = Number(options.skill) || op.defaultSkill || 3;
    const skill = op.skills.find((item) => item.id === skillId) || op.skills[op.skills.length - 1];
    const skillIndex = Math.min(9, Math.max(0, merged.skillLevel - 1));
    const module = op.modules[merged.module];
    const moduleLevel = merged.moduleLevel;
    const moduleAttack = module && moduleLevel > 0 ? module.attack[moduleLevel - 1] || 0 : 0;
    const moduleSpeed = module && moduleLevel > 0 && module.attackSpeed ? module.attackSpeed[moduleLevel - 1] || 0 : 0;
    const moduleYAttackPercent = module && merged.module === "Y" && module.attackPercent
      ? module.attackPercent[moduleLevel - 1] || 0
      : 0;
    let talentPen = stats.elite >= 2 ? 50 : (stats.elite === 1 ? 30 : 0);
    if (merged.module === "X" && moduleLevel > 0 && module.talent1Pen) {
      talentPen = module.talent1Pen[moduleLevel - 1] || talentPen;
    }
    const talent2Speed = merged.potential >= 5 ? 21 : 18;
    const targetAerial = Boolean(options.targetAerial);
    const seaMonster = Boolean(options.seaMonster);

    const opEffects = engine.applyRows(engine.emptyEffects(), effectsByOwner.get(op.id), {
      selfOwnedPercent: stats.selfOwnedPercent,
      isCooperate: Boolean(op.isCooperate),
      isSolo: Boolean(op.isSolo),
      isElite: merged.isElite,
      presetStatus: merged.presetStatus,
      iberiaLayers: merged.iberiaLayers,
      module: merged.module,
      moduleLevel,
      moduleAttack,
      moduleSpeed,
      moduleYAttackPercent,
      talentPen,
      talent2Speed,
      targetAerial,
      seaMonster
    });
    const copyMultipliers = (items) => (items || []).map((item) => ({ ...item }));
    const traitDamageMultipliers = copyMultipliers(opEffects.modifiers.damageMultipliers);
    const skillDamageMultipliers = copyMultipliers(opEffects.modifiers.skillDamageMultipliers);
    const baseModifier = {
      attackPercent: opEffects.modifiers.attackPercent,
      attackSpeed: opEffects.modifiers.attackSpeed,
      fixedPenetration: { ...opEffects.modifiers.fixedPenetration },
      percentPenetration: { ...opEffects.modifiers.percentPenetration },
      damageMultipliers: []
    };
    const normalModifiers = { ...baseModifier, damageMultipliers: [] };
    const skillModifiers = { ...baseModifier, damageMultipliers: [...skillDamageMultipliers] };
    const normalParts = [{ multiplier: 100, hits: 2, attackScale: 100, source: "普攻连击" }];

    let skillParts;
    let skillHits;
    let skillDuration = null;
    let skillAttackCount = null;
    let skillAssumption;
    if (skill.id === 1) {
      const multiplier = skill.multipliers[skillIndex];
      skillParts = [{ multiplier, hits: 2, attackScale: 100, source: "起风" }];
      skillHits = 2;
      skillAssumption = `S1「起风」：下一次攻击造成两段 ${multiplier}% 物理伤害并浮空 1 秒；技能 DPS 按一次攻击间隔（受攻速影响）估算`;
    } else if (skill.id === 2) {
      const multiplier = skill.multipliers[skillIndex];
      skillParts = [{ multiplier, hits: 1, attackScale: 100, source: "裂潮" }];
      skillHits = 1;
      skillAssumption = `S2「裂潮」：单次 ${multiplier}% 物理伤害（可充能 2 次未折算）；技能 DPS 按一次攻击间隔（受攻速影响）估算`;
    } else {
      const initial = skill.initialMultipliers[skillIndex];
      const hits = skill.bombardHits[skillIndex];
      const bombard = skill.bombardMultipliers[skillIndex];
      skillParts = [
        { multiplier: initial, hits: 1, attackScale: 100, source: "判决·起手" },
        { multiplier: bombard, hits, attackScale: 100, source: "判决·快速轰击" }
      ];
      skillHits = 1 + hits;
      skillDuration = skill.duration;
      skillAttackCount = 1;
      skillAssumption = `S3「判决」：起手 ${initial}% + 快速轰击 ${hits} 次 × ${bombard}%；按单目标全部命中计；技能动画固定 ${skill.duration} 秒，不受攻速影响`;
    }

    const assumptions = [...op.notes, ...opEffects.assumptions, skillAssumption];
    if (stats.potentialAttack > 0) assumptions.push(`潜能 4：攻击力 +${stats.potentialAttack}`);
    if (merged.potential >= 5) assumptions.push("潜能 5：第二天赋「净化之剑」攻速 +18 → +21");
    if (module && moduleLevel > 0) {
      assumptions.push(`模组 ${merged.module}「${module.name}」Lv.${moduleLevel}：攻击 +${moduleAttack}${moduleSpeed ? `、攻速 +${moduleSpeed}` : ""}`);
    }

    return {
      operatorId: op.id,
      name: op.name,
      skillName: skill.name,
      skillId: skill.id,
      skillLevelLabel: SKILL_LEVEL_LABELS[skillIndex],
      presetStatus: merged.presetStatus,
      baseAttack: stats.baseAttack,
      baseAttackBreakdown: stats,
      equipmentSlots: op.presets[merged.presetStatus]?.equipmentSlots || 2,
      normalInterval: op.attackInterval,
      skillInterval: skillDuration ? null : op.attackInterval,
      skillAttackBonus: 0,
      skillAttackMultiplier: skillParts[0].multiplier,
      skillDuration,
      skillAttackCount,
      normalHits: 2,
      skillHits,
      normalDamageType: "physical",
      skillDamageType: "physical",
      normalMainParts: normalParts,
      skillMainParts: skillParts,
      modifiers: { damageMultipliers: traitDamageMultipliers },
      stateModifiers: { normal: normalModifiers, skill: skillModifiers },
      extraDamage: opEffects.extraDamage,
      attackSources: opEffects.attackSources,
      speedSources: opEffects.speedSources,
      assumptions,
      summary: {
        trait: op.trait,
        skill: skillSummary(op, skill, merged.skillLevel),
        talent: `第一天赋「审判之火」：物理伤害 ${targetAerial ? "对空中目标必定" : "50% 概率（按期望计）"}无视 ${talentPen}% 防御；第二天赋「净化之剑」：攻速 +${talent2Speed}${seaMonster ? "（场上有海怪，翻倍）" : ""}。干员特质：伊比利亚每 ${merged.isElite ? 1 : 2} 层本干员攻击力 +1%；独行：攻击力 +60%。`,
        module: module && moduleLevel > 0
          ? `模组 ${merged.module}「${module.name}」Lv.${moduleLevel}：攻击 +${moduleAttack}${moduleSpeed ? `、攻速 +${moduleSpeed}` : ""}${merged.module === "Y" && moduleYAttackPercent ? `、净化之剑攻击力 +${moduleYAttackPercent}%` : ""}；${module.traitText}`
          : "无模组"
      }
    };
  }

  function buildOlgaPreset(op, merged, stats, options) {
    const skillId = Number(options.skill) || op.defaultSkill || 2;
    const skill = op.skills.find((item) => item.id === skillId) || op.skills[op.skills.length - 1];
    const skillIndex = Math.min(9, Math.max(0, merged.skillLevel - 1));
    const module = op.modules[merged.module];
    const moduleLevel = merged.moduleLevel;
    const moduleAttack = module && moduleLevel > 0 ? module.attack[moduleLevel - 1] || 0 : 0;
    const targetBlockedBySelf = Boolean(options.targetBlockedBySelf);
    const eliteInRange = options.eliteInRange !== false;
    const talentBase = stats.elite >= 2 ? 5 : (stats.elite === 1 ? 5 : 2);
    let talentExtra = stats.elite >= 2 ? 5 : 2;
    if (stats.elite >= 2 && merged.module === "X" && moduleLevel > 1) {
      talentExtra = moduleLevel >= 3 ? 10 : 8;
    }
    if (merged.potential >= 5) talentExtra += 2;
    const talentScale = skill.id === 2 ? skill.talentScales[skillIndex] : 1;

    const opEffects = engine.applyRows(engine.emptyEffects(), effectsByOwner.get(op.id), {
      selfOwnedPercent: stats.selfOwnedPercent,
      isCooperate: Boolean(op.isCooperate),
      isSolo: Boolean(op.isSolo),
      isElite: merged.isElite,
      presetStatus: merged.presetStatus,
      module: merged.module,
      moduleLevel,
      moduleAttack,
      targetBlockedBySelf,
      eliteInRange,
      talentBase,
      talentExtra,
      talentScale
    });
    const copyMultipliers = (items) => (items || []).map((item) => ({ ...item }));
    const traitDamageMultipliers = copyMultipliers(opEffects.modifiers.damageMultipliers);
    const skillDamageMultipliers = copyMultipliers(opEffects.modifiers.skillDamageMultipliers);
    const baseModifier = {
      attackPercent: opEffects.modifiers.attackPercent,
      attackSpeed: opEffects.modifiers.attackSpeed,
      fixedPenetration: { ...opEffects.modifiers.fixedPenetration },
      percentPenetration: { ...opEffects.modifiers.percentPenetration },
      damageMultipliers: []
    };
    const normalModifiers = {
      ...baseModifier,
      attackPercent: baseModifier.attackPercent + opEffects.stateModifiers.normal.attackPercent,
      attackSpeed: baseModifier.attackSpeed + opEffects.stateModifiers.normal.attackSpeed,
      attackScale: opEffects.modifiers.attackScale.normal * opEffects.stateModifiers.normal.attackScale,
      damageMultipliers: []
    };
    const skillModifiers = {
      ...baseModifier,
      attackPercent: baseModifier.attackPercent + opEffects.stateModifiers.skill.attackPercent,
      attackSpeed: baseModifier.attackSpeed + opEffects.stateModifiers.skill.attackSpeed,
      attackScale: opEffects.modifiers.attackScale.skill * opEffects.stateModifiers.skill.attackScale,
      damageMultipliers: [...skillDamageMultipliers]
    };
    const normalParts = [{ multiplier: 100, hits: 1, attackScale: 100, source: "普通攻击" }];

    let skillAttackBonus = 0;
    let skillParts;
    let skillHits;
    let skillAssumption;
    if (skill.id === 1) {
      const multiplier = skill.multipliers[skillIndex];
      skillParts = [{ multiplier, hits: skill.hits, attackScale: 100, source: "交叉施压" }];
      skillHits = skill.hits;
      skillAssumption = `S1「交叉施压」：攻击回复·自动触发（${skill.spCost[skillIndex]} 技力），下次攻击连续攻击两次，每次造成 ${multiplier}% 物理伤害（共 ${skill.hits} 段）；技能 DPS 按一次攻击间隔估算，未按技力循环折算触发频率`;
    } else {
      const attackPercent = skill.attackPercents[skillIndex];
      skillAttackBonus = attackPercent;
      skillParts = [{ multiplier: 100, hits: 1, attackScale: 100, source: "只为我的答案" }];
      skillHits = 1;
      skillAssumption = `S2「只为我的答案」：攻击力 +${attackPercent}%，天赋效果提升至 ${talentScale} 倍，持续 ${skill.duration} 秒；技能期攻击间隔不变，DPS 按持续输出估算`;
    }

    const talentPercentNormal = talentBase + (eliteInRange ? talentExtra : 0);
    const assumptions = [...op.notes, ...opEffects.assumptions, skillAssumption];
    if (stats.potentialAttack > 0) assumptions.push(`潜能 4：攻击力 +${stats.potentialAttack}`);
    if (merged.potential >= 5) assumptions.push("潜能 5：天赋「先声夺人」条件加成额外 +2%");
    if (merged.module === "X" && moduleLevel > 0) {
      assumptions.push(`模组 X「${module.name}」Lv.${moduleLevel}：攻击 +${moduleAttack}${moduleLevel > 1 ? `，天赋条件加成额外 +${moduleLevel >= 3 ? 10 : 8}%` : ""}`);
    }
    if (skill.id === 2) {
      assumptions.push(`S2 天赋倍率 ×${talentScale}：技能期天赋攻击力加成为 ${talentPercentNormal}% × ${talentScale} = ${Number((talentPercentNormal * talentScale).toFixed(2))}%`);
    }

    return {
      operatorId: op.id,
      name: op.name,
      skillName: skill.name,
      skillId: skill.id,
      skillLevelLabel: SKILL_LEVEL_LABELS[skillIndex],
      presetStatus: merged.presetStatus,
      baseAttack: stats.baseAttack,
      baseAttackBreakdown: stats,
      equipmentSlots: op.presets[merged.presetStatus]?.equipmentSlots || 2,
      normalInterval: op.attackInterval,
      skillInterval: op.attackInterval,
      skillAttackBonus,
      skillAttackMultiplier: skillParts[0].multiplier,
      skillDuration: null,
      skillAttackCount: null,
      normalHits: 1,
      skillHits,
      normalDamageType: "physical",
      skillDamageType: "physical",
      normalMainParts: normalParts,
      skillMainParts: skillParts,
      modifiers: { damageMultipliers: traitDamageMultipliers },
      stateModifiers: { normal: normalModifiers, skill: skillModifiers },
      extraDamage: opEffects.extraDamage,
      attackSources: opEffects.attackSources,
      speedSources: opEffects.speedSources,
      assumptions,
      summary: {
        trait: op.trait,
        skill: skillSummary(op, skill, merged.skillLevel),
        talent: `第一天赋「先声夺人」：周围8格内所有干员攻击力 +${talentBase}%（含自身），${eliteInRange ? `攻击范围内存在精英/领袖敌人时额外 +${talentExtra}%` : "攻击范围内无精英/领袖敌人（不享受额外加成）"}${skill.id === 2 ? `；S2 期间天赋效果 ×${talentScale}` : ""}。`,
        module: module && moduleLevel > 0
          ? `模组 ${merged.module}「${module.name}」Lv.${moduleLevel}：攻击 +${moduleAttack}；${module.traitText}`
          : "无模组"
      }
    };
  }

  function buildPreset(operatorId, options = {}) {
    const op = OPERATORS[operatorId];
    if (!op) return null;
    const presetKey = options.presetStatus || "elite";
    const preset = op.presets[presetKey] || op.presets.elite;
    const maxPotential = op.maxPotential || 6;
    const merged = {
      presetStatus: presetKey,
      isElite: presetKey === "elite",
      elite: options.elite ?? preset.elite,
      level: options.level ?? preset.level,
      skillLevel: Math.min(10, Math.max(1, Number(options.skillLevel) || preset.skillLevel)),
      module: options.module ?? preset.module,
      moduleLevel: options.moduleLevel ?? preset.moduleLevel,
      potential: Math.min(maxPotential, Math.max(1, Number(options.potential) || 1)),
      selfOwned: options.selfOwned || "none",
      iberiaLayers: Math.max(0, Number(options.iberiaLayers) || 0),
      targetAerial: Boolean(options.targetAerial),
      seaMonster: Boolean(options.seaMonster)
    };
    const stats = baseStats(operatorId, merged);
    if (operatorId === "acrbot") return buildAcrbotPreset(op, merged, stats, options);
    if (operatorId === "bluep") return buildBluepPreset(op, merged, stats, options);
    if (operatorId === "irene") return buildIrenePreset(op, merged, stats, options);
    if (operatorId === "olga") return buildOlgaPreset(op, merged, stats, options);
    return buildDegenbrecherPreset(op, merged, stats, options);
  }

  return {
    OPERATORS,
    SKILL_LEVEL_LABELS,
    effects: operatorEffects,
    list: () => Object.values(OPERATORS),
    get: (id) => OPERATORS[id] || null,
    baseStats,
    skillSummary,
    buildPreset
  };
});
