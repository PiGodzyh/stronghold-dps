(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonOperatorData = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const operators = {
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
        "普通/精锐是卫戍协议预设状态；技能、模组、潜能、局外练度档位可在下方单独选择。",
        "卫戍协议潜能以自持有为准；潜能2 第一天赋 +5%，潜能4 攻击力 +23，潜能5 第二天赋 +5%。"
      ]
    }
  };

  // 干员自身属性（无法通过转职球获得），在干员配置里单独勾选
  const traits = [
    {
      id: "cooperate",
      name: "协防干员（精锐 140%）",
      description: "协防干员伤害提升至 120%，精锐 140%（独立乘区，不在攻击力加算组）。"
    },
    {
      id: "solo",
      name: "独行（攻击力 +60%）",
      description: "独行干员攻击力和生命值 +60%。"
    }
  ];

  const traitEffects = [
    {
      id: "cooperate_mult", owner: "cooperate", zone: "damageMultiplier", source: "协防干员", value: "1.4",
      assumption: "协防干员：按精锐 140% 计（独立乘区）"
    },
    { id: "solo_attack", owner: "solo", zone: "attackPercent", source: "独行", value: "60" }
  ];

  // 一行 = 一个“来源 → 乘区”的效果分配；公式为字符串表达式（见 src/data/expr.js）。
  const effects = [
    // 第一天赋「天生的武者」：攻击力提升至 talent1Scale% → 攻击力倍率（affectedScale）
    {
      id: "degen_talent1_normal", owner: "degenbrecher", zone: "attackScale", state: "normal",
      source: "天赋·天生的武者（普攻期望）", value: "0.9 + 0.1 * talent1Scale / 100",
      note: "攻击时 10% 概率攻击力提升至 talent1Scale%，普通攻击按期望 ×(0.9 + 0.1×scale)"
    },
    {
      id: "degen_talent1_skill_guaranteed", owner: "degenbrecher", zone: "attackScale", state: "skill",
      when: "skillGuaranteed", source: "天赋·天生的武者（技能必触发）", value: "talent1Scale / 100"
    },
    {
      id: "degen_talent1_skill_expected", owner: "degenbrecher", zone: "attackScale", state: "skill",
      when: "!skillGuaranteed", source: "天赋·天生的武者（技能期望）", value: "0.9 + 0.1 * talent1Scale / 100"
    },
    // 第二天赋「活着的传奇」：攻击战栗目标无视防御 → 物理百分比穿透
    {
      id: "degen_talent2_pen", owner: "degenbrecher", zone: "percentPenetration", targets: ["physical"],
      value: "trembleApplies ? talent2Pen : 0.1 * talent2Pen"
    },
    // 模组 X：技能造成的伤害提升 10% → 技能期伤害提高
    {
      id: "degen_module_x", owner: "degenbrecher", zone: "skillDamageMultiplier",
      when: "module === 'X' && moduleLevel > 0", source: "模组X·技能伤害 +10%", value: "1.1"
    },
    // 模组 Y：攻击力百分比（Lv.2/Lv.3）+ 攻击时无视 70 点防御力（固定穿透）
    {
      id: "degen_module_y_atk", owner: "degenbrecher", zone: "attackPercent",
      when: "module === 'Y' && moduleLevel > 0", source: "模组 Y·攻击", value: "moduleYAttackPercent"
    },
    {
      id: "degen_module_y_pen", owner: "degenbrecher", zone: "fixedPenetration", targets: ["physical"],
      when: "module === 'Y' && moduleLevel > 0", value: "70"
    },
    // 局外练度档位：符文乘算基础白值
    {
      id: "degen_self_owned", owner: "degenbrecher", zone: "baseAttackMul",
      value: "1 + selfOwnedPercent / 100"
    }
  ];

  return { operators, traits, traitEffects, effects };
});
