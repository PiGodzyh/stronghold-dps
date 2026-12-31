(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonOperators = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const SKILL_LEVEL_LABELS = ["1级", "2级", "3级", "4级", "5级", "6级", "7级", "专一", "专二", "专三"];

  const OPERATORS = {
    degenbrecher: {
      id: "degenbrecher",
      name: "锏",
      english: "Degenbrecher",
      className: "近卫 · 剑豪",
      tier: "Ⅵ阶",
      bonds: ["卡西米尔", "谢拉格", "莱塔尼亚"],
      trait: "普通攻击连续造成两次伤害",
      source: "https://prts.wiki/w/锏",
      phases: [
        { maxLevel: 50, min: 255, max: 376 },
        { maxLevel: 80, min: 376, max: 495 },
        { maxLevel: 90, min: 495, max: 635 }
      ],
      potentialAttack: 23,
      potentialAttackRank: 4,
      skills: [
        {
          id: 1,
          name: "纯粹的武力",
          type: "攻击回复 · 自动触发",
          multipliers: [160, 165, 170, 175, 180, 185, 190, 200, 210, 220],
          hits: 2,
          duration: 1.3,
          talentGuaranteed: false,
          summary: "下次攻击对最多 6 名地面敌人造成两次相当于攻击力 220% 的物理伤害（专三）。"
        },
        {
          id: 2,
          name: "无声的嘲笑",
          type: "攻击回复 · 手动触发",
          multipliers: [220, 230, 235, 250, 260, 270, 280, 290, 300, 310],
          hits: 2,
          hitsBlocked: 3,
          duration: 1.3,
          talentGuaranteed: true,
          summary: "对前方最多 6 名地面敌人发动 2 次斩击（目标被阻挡时 3 次），天赋发动率提升至 100%，每次 310% 物理伤害（专三）。"
        },
        {
          id: 3,
          name: "归于宁静",
          type: "自动回复 · 手动触发",
          slashes: [150, 160, 170, 180, 190, 195, 200, 210, 220, 235],
          final: [300, 300, 300, 300, 300, 300, 300, 310, 320, 330],
          slashHits: 10,
          duration: 5,
          talentGuaranteed: true,
          summary: "总计 10 次斩击（每次 235%）后追加一次 330% 物理伤害（专三），天赋发动率提升至 100%。"
        }
      ],
      modules: {
        X: {
          name: "“过往的注脚”",
          attack: [35, 44, 50],
          traitText: "技能造成的伤害提升 10%",
          talent1Scale: [null, 165, 170]
        },
        Y: {
          name: "新合同",
          attack: [50, 67, 80],
          traitText: "攻击时无视敌人 70 点防御力",
          attackPercent: [null, 5, 8],
          talent2Pen: [null, 30, 33]
        }
      },
      presets: {
        normal: { label: "普通（精二1级 / 技能4 / 无模组）", elite: 2, level: 1, skillLevel: 4, module: "none", moduleLevel: 0 },
        elite: { label: "精锐（精二60级 / 技能7 / 模组Y3）", elite: 2, level: 60, skillLevel: 7, module: "Y", moduleLevel: 3 }
      },
      selfOwned: [
        { value: "none", tier: "一档", label: "一档 · 精英0 Lv.1（未精一）— 无属性加成", attackPercent: 0 },
        { value: "e1", tier: "二档", label: "二档 · 精英1 Lv.1（精一即可）— 攻击/防御 +5%", attackPercent: 5 },
        { value: "e2", tier: "三档", label: "三档 · 精英2 Lv.1（精二即可）— 攻击 +10%，防御/生命 +5%", attackPercent: 10 },
        { value: "max", tier: "四档", label: "四档 · 精英2 Lv.60（精二60级）— 攻击/防御/生命 +10%", attackPercent: 10 }
      ],
      notes: [
        "卫戍协议固定养成：普通为精二1级 / 技能4 / 无模组；精锐为精二60级 / 技能7 / 模组Y3。信赖固定 0%。",
        "普通/精锐是卫戍协议预设状态；精英化、等级、技能等级、模组、潜能可在下方单独改动。",
        "卫戍协议潜能以自持有为准；潜能2 第一天赋 +5%，潜能4 攻击力 +23，潜能5 第二天赋 +5%。"
      ]
    }
  };

  function interpolate(phase, level) {
    const maxLevel = phase.maxLevel;
    const lv = Math.min(maxLevel, Math.max(1, Math.round(Number(level) || 1)));
    if (maxLevel <= 1) return phase.min;
    return Math.round(phase.min + (phase.max - phase.min) * (lv - 1) / (maxLevel - 1));
  }

  function baseStats(operatorId, options) {
    const op = OPERATORS[operatorId];
    const elite = Math.min(2, Math.max(0, Number(options.elite) || 0));
    const level = Math.max(1, Number(options.level) || 1);
    const potential = Math.min(6, Math.max(1, Number(options.potential) || 1));
    const moduleId = options.module || "none";
    const moduleLevel = Math.min(3, Math.max(0, Number(options.moduleLevel) || 0));
    const module = op.modules[moduleId];
    const phase = op.phases[elite];
    const leveled = interpolate(phase, Math.min(level, phase.maxLevel));
    const potentialAttack = potential >= op.potentialAttackRank ? op.potentialAttack : 0;
    const moduleAttack = module && moduleLevel > 0 ? module.attack[moduleLevel - 1] || 0 : 0;
    const rawBase = leveled + potentialAttack + moduleAttack;
    const selfOwned = op.selfOwned.find((item) => item.value === (options.selfOwned || "none")) || op.selfOwned[0];
    const baseAttack = rawBase * (1 + selfOwned.attackPercent / 100);
    return {
      baseAttack,
      leveled,
      potentialAttack,
      moduleAttack,
      selfOwnedPercent: selfOwned.attackPercent,
      selfOwnedTier: selfOwned.tier,
      selfOwnedLabel: selfOwned.label,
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

  function buildPreset(operatorId, options = {}) {
    const op = OPERATORS[operatorId];
    if (!op) return null;
    const preset = op.presets[options.presetStatus || "elite"] || op.presets.elite;
    const merged = {
      elite: options.elite ?? preset.elite,
      level: options.level ?? preset.level,
      skillLevel: Math.min(10, Math.max(1, Number(options.skillLevel) || preset.skillLevel)),
      module: options.module ?? preset.module,
      moduleLevel: options.moduleLevel ?? preset.moduleLevel,
      potential: Math.min(6, Math.max(1, Number(options.potential) || 1)),
      selfOwned: options.selfOwned || "none"
    };
    const stats = baseStats(operatorId, merged);
    const talents = talentValues(op, merged);
    const skillId = Number(options.skill) || 3;
    const skill = op.skills.find((item) => item.id === skillId) || op.skills[2];
    const skillIndex = merged.skillLevel - 1;
    const targetBlocked = options.targetBlocked !== false;
    const targetTrembling = options.targetTrembling !== false;
    const module = op.modules[merged.module];
    const moduleLevel = merged.moduleLevel;
    const attackPercent = module && module.attackPercent ? module.attackPercent[Math.max(0, moduleLevel - 1)] || 0 : 0;
    const fixedPenPhysical = merged.module === "Y" && moduleLevel > 0 ? 70 : 0;
    const skillDamageMultiplier = merged.module === "X" && moduleLevel > 0 ? 1.1 : 1;
    const guaranteed = Boolean(skill.talentGuaranteed);
    const expectedNormalScale = (0.9 + 0.1 * talents.talent1Scale / 100) * 100;
    const guaranteedScale = talents.talent1Scale;
    const defIgnore = talents.talent2Pen;
    const trembleApplies = guaranteed || targetTrembling;
    const penPercent = trembleApplies ? defIgnore : 0.1 * defIgnore;

    let normalParts = [{ multiplier: 100, hits: 2, attackScale: expectedNormalScale, source: "普攻连击" }];
    let skillParts;
    let skillHits;
    if (skill.id === 1) {
      const multiplier = skill.multipliers[skillIndex];
      skillParts = [{ multiplier, hits: 2, attackScale: expectedNormalScale, source: "纯粹的武力" }];
      skillHits = 2;
    } else if (skill.id === 2) {
      const multiplier = skill.multipliers[skillIndex];
      const hits = targetBlocked ? skill.hitsBlocked : skill.hits;
      skillParts = [{ multiplier, hits, attackScale: guaranteedScale, source: "无声的嘲笑" }];
      skillHits = hits;
    } else {
      const slash = skill.slashes[skillIndex];
      const final = skill.final[skillIndex];
      skillParts = [
        { multiplier: slash, hits: skill.slashHits, attackScale: guaranteedScale, source: "连斩" },
        { multiplier: final, hits: 1, attackScale: guaranteedScale, source: "收尾" }
      ];
      skillHits = skill.slashHits + 1;
    }

    const baseModifier = {
      attackPercent,
      fixedPenetration: { physical: fixedPenPhysical },
      percentPenetration: { physical: penPercent },
      damageMultipliers: []
    };
    const normalModifiers = { ...baseModifier, damageMultipliers: [] };
    const skillModifiers = {
      ...baseModifier,
      damageMultipliers: skillDamageMultiplier !== 1 ? [{ source: "模组X·技能伤害 +10%", value: skillDamageMultiplier }] : []
    };

    const assumptions = [...op.notes];
    assumptions.push(`天赋“天生的武者”：攻击力提升至 ${talents.talent1Scale}%（${guaranteed ? "技能期间 100% 触发" : "10% 概率，按期望计"}）`);
    assumptions.push(`天赋“活着的传奇”：无视 ${defIgnore}% 防御（${trembleApplies ? "目标处于战栗" : "目标未战栗，仅按触发天赋当次的 10% 概率期望计"}）`);
    if (merged.module === "X" && moduleLevel > 0) assumptions.push("模组 X：技能造成的伤害 ×1.10");
    if (merged.module === "Y" && moduleLevel > 0) assumptions.push("模组 Y：攻击无视 70 点防御" + (attackPercent ? `，攻击力 +${attackPercent}%` : ""));
    if (stats.selfOwnedPercent) assumptions.push(`局外练度档位：${stats.selfOwnedLabel} → 基础攻击力 ×${(1 + stats.selfOwnedPercent / 100).toFixed(2)}`);
    if (skill.id === 2) assumptions.push(`S2 目标${targetBlocked ? "被阻挡（3 次斩击）" : "未被阻挡（2 次斩击）"}`);
    if (skill.id === 3) assumptions.push("S3 技能时长按 5 秒估算（PRTS 备注：每 0.3 秒 1 次伤害，共 10 次，随后收尾）");
    if (skill.id === 1) assumptions.push("S1 为瞬发技能，DPS 按一次攻击间隔 1.3 秒估算");
    if (skill.id === 2) assumptions.push("S2 为瞬发技能，DPS 按一次攻击间隔 1.3 秒估算；可充能 2 次未折算");

    return {
      operatorId,
      name: op.name,
      skillName: skill.name,
      skillId: skill.id,
      skillLevelLabel: SKILL_LEVEL_LABELS[skillIndex],
      presetStatus: options.presetStatus || "elite",
      baseAttack: stats.baseAttack,
      baseAttackBreakdown: stats,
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

  return {
    OPERATORS,
    SKILL_LEVEL_LABELS,
    list: () => Object.values(OPERATORS),
    get: (id) => OPERATORS[id] || null,
    baseStats,
    buildPreset
  };
});
