(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonOperatorData = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const SELF_OWNED = [
    { value: "none", tier: "一档", label: "一档 · 精英0 Lv.1（未精一）— 无属性加成", attackPercent: 0 },
    { value: "e1", tier: "二档", label: "二档 · 精英1 Lv.1（精一即可）— 攻击/防御 +5%", attackPercent: 5 },
    { value: "e2", tier: "三档", label: "三档 · 精英2 Lv.1（精二即可）— 攻击 +10%，防御/生命 +5%", attackPercent: 10 },
    { value: "max", tier: "四档", label: "四档 · 精英2 Lv.60（精二60级）— 攻击/防御/生命 +10%", attackPercent: 10 }
  ];

  const operators = {
    degenbrecher: {
      id: "degenbrecher",
      name: "锏",
      english: "Degenbrecher",
      className: "近卫 · 剑豪",
      tier: "Ⅵ阶",
      position: "地面",
      bonds: ["kazimierz", "kjerag", "lethania"],
      trait: "普通攻击连续造成两次伤害",
      isCooperate: false,
      isSolo: false,
      maxPotential: 6,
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
        normal: { label: "普通（精二1级 / 技能4 / 无模组）", elite: 2, level: 1, skillLevel: 4, module: "none", moduleLevel: 0, equipmentSlots: 2 },
        elite: { label: "精锐（精二60级 / 技能7 / 模组Y3）", elite: 2, level: 60, skillLevel: 7, module: "Y", moduleLevel: 3, equipmentSlots: 2 }
      },
      selfOwned: SELF_OWNED,
      notes: [
        "卫戍协议固定养成：普通为精二1级 / 技能4 / 无模组；精锐为精二60级 / 技能7 / 模组Y3。信赖固定 0%。",
        "普通/精锐是卫戍协议预设状态；技能、模组、潜能、局外练度档位可在下方单独选择。",
        "卫戍协议潜能以自持有为准；潜能2 第一天赋 +5%，潜能4 攻击力 +23，潜能5 第二天赋 +5%。"
      ]
    },
    acrbot: {
      id: "acrbot",
      name: "大丑（“暴躁铁皮”）",
      english: "Rage Ironhide",
      className: "重装 · 不屈者",
      tier: "Ⅴ阶",
      position: "地面",
      bonds: ["emptyShip"],
      trait: "无法被友方角色治疗；普通攻击同时攻击自身阻挡的所有敌人",
      isCooperate: true,
      isSolo: false,
      maxPotential: 1,
      attackInterval: 1.6,
      source: "https://prts.wiki/w/“暴躁铁皮”",
      phases: [
        { maxLevel: 50, min: 372, max: 518 },
        { maxLevel: 80, min: 518, max: 691 },
        { maxLevel: 90, min: 691, max: 887 }
      ],
      potentialAttack: 0,
      potentialAttackRank: 0,
      skills: [
        {
          id: 1,
          name: "大丑的愤怒",
          type: "攻击回复 · 手动触发",
          attackPercents: [130, 140, 150, 160, 170, 180, 190, 200, 210, 220],
          hpPercents: [45, 50, 55, 60, 65, 70, 75, 80, 90, 100],
          intervalFlat: 0.6,
          duration: 20,
          spCost: [23, 22, 21, 20, 19, 18, 17, 17, 16, 15],
          summary: "攻击间隔缩短 0.6 秒，攻击力提升，持续 20 秒；技能期间免疫异常状态并同时攻击敌方与我方。"
        }
      ],
      modules: {
        X: {
          name: "“暴躁铁皮”证章",
          attack: [30, 37, 45],
          traitText: "受到来自自身阻挡单位的伤害降低 15%；天赋「荒蛮之心」强化"
        }
      },
      presets: {
        normal: { label: "普通（精二1级 / 技能4 / 无模组 / 4 装备位）", elite: 2, level: 1, skillLevel: 4, module: "none", moduleLevel: 0, equipmentSlots: 4 },
        elite: { label: "精锐（精二60级 / 技能7 / 模组X1 / 6 装备位）", elite: 2, level: 60, skillLevel: 7, module: "X", moduleLevel: 1, equipmentSlots: 6 }
      },
      selfOwned: SELF_OWNED,
      notes: [
        "卫戍协议固定养成：普通为精二1级 / 技能4 / 无模组 / 4 装备位；精锐为精二60级 / 技能7 / 模组X1 / 6 装备位；信赖 0%，无法提升潜能。",
        "第一天赋「酋长之威」：精锐状态（60级）攻击距离额外 +1，并可额外穿戴 2 件装备（4 → 6 件）。",
        "第二天赋「荒蛮之心」为被击倒时的法术溅射爆炸（150%，模组 2 级起 200%），不计入常规 DPH/DPS。",
        "同时攻击自身阻挡的所有敌人；本计算器为单目标，按每次攻击命中当前 Boss 1 次计。",
        "技能期间免疫异常状态并同时攻击敌方与我方；对友方造成的伤害不计入对 Boss 输出。"
      ]
    },
    bluep: {
      id: "bluep",
      name: "蓝毒",
      english: "Blue Poison",
      className: "狙击 · 速射手",
      tier: "Ⅱ阶",
      position: "高台",
      bonds: ["iberia"],
      trait: "优先攻击空中单位",
      isCooperate: false,
      isSolo: false,
      maxPotential: 6,
      defaultSkill: 1,
      attackInterval: 1.0,
      source: "https://prts.wiki/w/蓝毒",
      phases: [
        { maxLevel: 50, min: 178, max: 297 },
        { maxLevel: 70, min: 297, max: 438 },
        { maxLevel: 80, min: 438, max: 535 }
      ],
      potentialAttack: 24,
      potentialAttackRank: 4,
      skills: [
        {
          id: 1,
          name: "二重射击·自动",
          type: "攻击回复 · 自动触发",
          multipliers: [125, 130, 135, 140, 145, 150, 155, 170, 185, 200],
          spCost: [4, 4, 4, 3, 3, 3, 3, 3, 3, 2],
          extraTargets: 1
        },
        {
          id: 2,
          name: "毒液散射",
          type: "自动回复 · 手动触发",
          attackPercents: [10, 10, 10, 20, 20, 20, 30, 30, 40, 50],
          mainExtraShots: [0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
          durations: [20, 21, 22, 23, 24, 25, 26, 27, 28, 30],
          spCost: [50, 50, 50, 50, 50, 50, 50, 47, 44, 40],
          initialSp: [10, 10, 10, 15, 15, 15, 20, 21, 22, 25],
          extraTargets: 2
        }
      ],
      modules: {
        Y: {
          name: "标准比色卡",
          type: "MAR-Y",
          attack: [20, 26, 30],
          attackSpeed: [2, 3, 4],
          poisonDps: [75, 85, 95],
          traitText: "特性追加：范围内存在地面敌人时攻速 +8；天赋【神经毒素】每秒伤害提升至 85 / 95（模组 2 / 3 级）"
        }
      },
      presets: {
        normal: { label: "普通（精一60级 / 技能4 / 无模组）", elite: 1, level: 60, skillLevel: 4, module: "none", moduleLevel: 0, equipmentSlots: 2 },
        elite: { label: "精锐（精二55级 / 技能7 / 模组Y1）", elite: 2, level: 55, skillLevel: 7, module: "Y", moduleLevel: 1, equipmentSlots: 2 }
      },
      selfOwned: SELF_OWNED,
      notes: [
        "卫戍协议固定养成：普通为精一60级 / 技能4 / 无模组；精锐为精二55级 / 技能7 / 模组Y1；信赖 0%。",
        "卫戍协议潜能以自持有为准；潜能4 攻击力 +24，潜能5 神经毒素每秒伤害 +10。",
        "干员特质：伊比利亚每叠加 2 层（精锐每 1 层），本干员攻击力 +1%，随伊比利亚盟约层数联动。",
        "天赋「神经毒素」属于普通持续伤害（直伤，非附加伤害）：吃抗性与伤害提高乘区，不吃技能倍率；已中毒目标仅重置持续时间，不刷新伤害值。",
        "S1「二重射击·自动」对主目标造成当前技能等级的倍率伤害（技能 7 为 155%，技能 4 为 140%），并额外攻击 1 个目标；额外目标不计入单目标。命中未中毒目标时毒素按该次攻击倍率提升的效果仅在首跳生效，持续输出按已中毒目标计算。",
        "S2「毒液散射」额外攻击 2 个目标不计入单目标；专一及以上对主目标额外射击 1 次并使其每轮攻击变为 2 次命中。"
      ]
    },
    irene: {
      id: "irene",
      name: "艾丽妮",
      english: "Irene",
      className: "近卫 · 剑豪",
      tier: "Ⅴ阶",
      position: "地面",
      bonds: ["iberia", "soloShip"],
      trait: "普通攻击连续造成两次伤害",
      isCooperate: false,
      isSolo: true,
      maxPotential: 6,
      defaultSkill: 3,
      attackInterval: 1.3,
      source: "https://prts.wiki/w/艾丽妮",
      phases: [
        { maxLevel: 50, min: 249, max: 367 },
        { maxLevel: 80, min: 367, max: 484 },
        { maxLevel: 90, min: 484, max: 621 }
      ],
      potentialAttack: 23,
      potentialAttackRank: 4,
      skills: [
        {
          id: 1,
          name: "起风",
          type: "攻击回复 · 自动触发",
          multipliers: [100, 110, 120, 130, 140, 150, 160, 170, 190, 200],
          spCost: [7, 7, 7, 6, 6, 6, 5, 4, 4, 3]
        },
        {
          id: 2,
          name: "裂潮",
          type: "攻击回复 · 手动触发（可充能 2 次）",
          multipliers: [280, 290, 300, 310, 320, 330, 340, 360, 380, 400],
          targets: [4, 4, 4, 5, 5, 5, 6, 6, 6, 6],
          levitate: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4],
          spCost: [12, 12, 12, 11, 11, 11, 10, 9, 8, 8]
        },
        {
          id: 3,
          name: "判决",
          type: "攻击回复 · 手动触发",
          initialMultipliers: [200, 200, 200, 250, 250, 250, 250, 300, 300, 300],
          bombardHits: [8, 8, 8, 10, 10, 10, 10, 12, 12, 12],
          bombardMultipliers: [180, 190, 200, 200, 210, 220, 230, 230, 240, 250],
          levitate: [2, 2, 2, 2, 2, 2, 3, 3, 3, 4],
          spCost: [34, 34, 34, 32, 32, 32, 30, 28, 26, 24],
          duration: 3.5
        }
      ],
      modules: {
        X: {
          name: "审判官口粮",
          type: "SWO-X",
          attack: [50, 65, 80],
          attackSpeed: [5, 6, 7],
          talent1Pen: [50, 50, 55],
          traitText: "技能造成的伤害提升 10%；天赋【审判之火】模组 3 级无视防御提升至 55%，并强化击倒空中单位回技力"
        },
        Y: {
          name: "厚重的经卷",
          type: "SWO-Y",
          attack: [50, 59, 65],
          attackPercent: [null, 3, 5],
          traitText: "攻击时无视敌人 70 点防御力；天赋【净化之剑】额外攻击力 +3% / +5%（模组 2 / 3 级，海怪翻倍）"
        }
      },
      presets: {
        normal: { label: "普通（精二1级 / 技能4 / 无模组）", elite: 2, level: 1, skillLevel: 4, module: "none", moduleLevel: 0, equipmentSlots: 2 },
        elite: { label: "精锐（精二60级 / 技能7 / 模组Y1）", elite: 2, level: 60, skillLevel: 7, module: "Y", moduleLevel: 1, equipmentSlots: 2 }
      },
      selfOwned: SELF_OWNED,
      notes: [
        "卫戍协议固定养成：普通为精二1级 / 技能4 / 无模组；精锐为精二60级 / 技能7 / 模组Y1（厚重的经卷）；信赖 0%。",
        "卫戍协议潜能以自持有为准；潜能4 攻击力 +23，潜能5 第二天赋攻速 +18 → +21。",
        "干员自带【伊比利亚】与【独行】：独行按单干员计攻击力 +60%；干员特质为伊比利亚每叠加 2 层（精锐每 1 层）攻击力 +1%。",
        "第一天赋「审判之火」：物理伤害 50% 概率无视 50% 防御（空中目标必定），按期望计入百分比穿防。",
        "第二天赋「净化之剑」：攻速 +18，场上有【海怪】敌人时翻倍；模组 Y 另加攻击力（海怪翻倍）。",
        "S3「判决」按单目标全部轰击命中计；集成战略专属模组 ISW-α 不计入卫戍协议。"
      ]
    },
    olga: {
      id: "olga",
      name: "奥尔佳",
      english: "Ольга",
      className: "近卫 · 教官",
      tier: "Ⅲ阶",
      position: "地面",
      bonds: ["ursus", "skillful"],
      trait: "可以攻击到较远敌人，攻击自身未阻挡的敌人时攻击力提升至 120%（模组 X 130%）",
      isCooperate: false,
      isSolo: false,
      maxPotential: 6,
      defaultSkill: 2,
      attackInterval: 1.05,
      source: "https://prts.wiki/w/奥尔佳",
      phases: [
        { maxLevel: 50, min: 281, max: 402 },
        { maxLevel: 70, min: 402, max: 537 },
        { maxLevel: 80, min: 537, max: 640 }
      ],
      potentialAttack: 26,
      potentialAttackRank: 4,
      skills: [
        {
          id: 1,
          name: "交叉施压",
          type: "攻击回复 · 自动触发",
          multipliers: [110, 115, 120, 125, 130, 135, 145, 155, 165, 175],
          hits: 2,
          spCost: [5, 5, 5, 4, 4, 4, 4, 4, 4, 3],
          summary: "下次攻击连续攻击两次，每次造成相当于攻击力 145% 的物理伤害（技能 7）。"
        },
        {
          id: 2,
          name: "只为我的答案",
          type: "自动回复 · 手动触发",
          attackPercents: [30, 30, 30, 40, 40, 40, 50, 60, 70, 80],
          talentScales: [1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 2.0],
          duration: 15,
          spCost: [35, 35, 35, 32, 32, 32, 30, 30, 30, 30],
          initialSp: [0, 0, 0, 10, 10, 10, 15, 15, 15, 20],
          summary: "攻击力 +50%，攻击范围扩大，天赋「先声夺人」效果提升至 1.7 倍，持续 15 秒（技能 7）。"
        }
      ],
      modules: {
        X: {
          name: "来自昨天",
          type: "INS-X",
          attack: [20, 28, 32],
          traitText: "攻击自身未阻挡的敌人时攻击力提升至 130%；天赋【先声夺人】条件加成额外 +8% / +10%（模组 2 / 3 级）"
        }
      },
      presets: {
        normal: { label: "普通（精二1级 / 技能4 / 无模组）", elite: 2, level: 1, skillLevel: 4, module: "none", moduleLevel: 0, equipmentSlots: 2 },
        elite: { label: "精锐（精二60级 / 技能7 / 模组X1）", elite: 2, level: 60, skillLevel: 7, module: "X", moduleLevel: 1, equipmentSlots: 2 }
      },
      selfOwned: SELF_OWNED,
      notes: [
        "卫戍协议Ⅲ阶固定养成：普通为精二1级 / 技能4 / 无模组；精锐为精二60级 / 技能7 / 模组X1；信赖 0%；2 装备位。",
        "干员自带【乌萨斯】与【灵巧】：两者自动生效；卫戍协议特质为整备能力（获得时获得 1 件 / 精锐 2 件乌萨斯呼吸器），不影响自身伤害。",
        "卫戍协议潜能以自持有为准；潜能4 攻击力 +26，潜能5 天赋效果增强（条件加成额外 +2%）。",
        "特性「教官」：攻击自身未阻挡的敌人时攻击力提升至 120%（模组 X「来自昨天」Lv.1 起 130%），按减防前的攻击力倍率计入。",
        "第一天赋「先声夺人」：周围 8 格内所有干员攻击力 +5%（含自身），自身攻击范围内存在精英/领袖敌人时额外 +5%（模组 X Lv.2 额外 +8%、Lv.3 额外 +10%；潜能 5 额外再 +2%）；属于攻击力百分比加算组。",
        "S1「交叉施压」为攻击回复·自动触发（技能 7 消耗 4 技力），下次攻击连续攻击两次；技能状态按触发该次攻击（2 段 × 当前技能倍率）估算，未按技力循环折算。",
        "S2「只为我的答案」：攻击力 +50%（技能 7），攻击范围扩大，天赋效果提升至 1.7 倍，持续 15 秒；停顿/嘲讽不改变自身伤害。"
      ]
    }
  };

  // 一行 = 一个“来源 → 乘区”的效果分配；公式为字符串表达式（见 src/data/expr.js）。
  const effects = [
    // 干员自身属性（isCooperate / isSolo 在干员配置里定死，见上方 operators 表）
    {
      id: "degen_is_cooperate", owner: "degenbrecher", zone: "damageMultiplier", when: "isCooperate",
      source: "协防干员", value: "isElite ? 1.4 : 1.2",
      assumption: "协防干员：造成伤害 ×{isElite ? 1.4 : 1.2}（独立乘区，普通 120% / 精锐 140%）"
    },
    {
      id: "degen_is_solo", owner: "degenbrecher", zone: "attackPercent", when: "isSolo",
      source: "独行", value: "60"
    },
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
      source: "局外练度", value: "1 + selfOwnedPercent / 100"
    },
    // 大丑：协防干员（普通 120% / 精锐 140%，抗性后独立乘区）
    {
      id: "acrbot_is_cooperate", owner: "acrbot", zone: "damageMultiplier", when: "isCooperate",
      source: "协防干员", value: "isElite ? 1.4 : 1.2",
      assumption: "协防干员：造成伤害 ×{isElite ? 1.4 : 1.2}（独立乘区，普通 120% / 精锐 140%）"
    },
    // 大丑：卫戍协议「作战能力」符文乘算原始攻击力（普通 +60% / 精锐 +120%）
    {
      id: "acrbot_garrison", owner: "acrbot", zone: "baseAttackMul",
      source: "作战能力", value: "isElite ? 2.2 : 1.6"
    },
    {
      id: "acrbot_self_owned", owner: "acrbot", zone: "baseAttackMul",
      source: "局外练度", value: "1 + selfOwnedPercent / 100"
    },
    // 蓝毒
    {
      id: "bluep_is_cooperate", owner: "bluep", zone: "damageMultiplier", when: "isCooperate",
      source: "协防干员", value: "isElite ? 1.4 : 1.2",
      assumption: "协防干员：造成伤害 ×{isElite ? 1.4 : 1.2}（独立乘区，普通 120% / 精锐 140%）"
    },
    { id: "bluep_is_solo", owner: "bluep", zone: "attackPercent", when: "isSolo", source: "独行", value: "60" },
    {
      id: "bluep_trait_iberia", owner: "bluep", zone: "attackPercent", when: "iberiaLayers > 0",
      source: "干员特质·伊比利亚", value: "isElite ? iberiaLayers : floor(iberiaLayers / 2)",
      assumption: "干员特质：伊比利亚 {iberiaLayers} 层 → 攻击力 +{round(value)}%"
    },
    {
      id: "bluep_trait_iberia_note", owner: "bluep", zone: "assumption", when: "iberiaLayers <= 0",
      value: "干员特质：当前【伊比利亚】0 层，攻击力加成为 0%"
    },
    {
      id: "bluep_talent_poison", owner: "bluep", zone: "extraDamage",
      source: "天赋·神经毒素（直伤持续伤害）", damageType: "arts", base: "flat",
      flatValue: "poisonDps", cadence: "perSecond", direct: true, useDamageMultipliers: true,
      note: "攻击使目标中毒 3 秒，已中毒仅重置持续时间；普通持续伤害（非附加伤害），每秒 1 跳"
    },
    {
      id: "bluep_poison_note", owner: "bluep", zone: "assumption",
      value: "天赋「神经毒素」：每秒 {poisonDps} 点法术持续伤害；直伤（非附加伤害），吃抗性与伤害提高乘区，不吃技能倍率；每跳计入非附加伤害事件"
    },
    {
      id: "bluep_module_y_speed", owner: "bluep", zone: "attackSpeed",
      when: "module === 'Y' && moduleLevel > 0", source: "模组 Y·标准比色卡", value: "moduleSpeed + 8",
      assumption: "模组 Y「标准比色卡」：攻击 +{moduleAttack}、攻速 +{moduleSpeed}；特性范围内存在地面敌人时攻速 +8（默认计入）"
    },
    {
      id: "bluep_self_owned", owner: "bluep", zone: "baseAttackMul",
      source: "局外练度", value: "1 + selfOwnedPercent / 100"
    },
    // 艾丽妮
    {
      id: "irene_is_cooperate", owner: "irene", zone: "damageMultiplier", when: "isCooperate",
      source: "协防干员", value: "isElite ? 1.4 : 1.2",
      assumption: "协防干员：造成伤害 ×{isElite ? 1.4 : 1.2}（独立乘区，普通 120% / 精锐 140%）"
    },
    {
      id: "irene_is_solo", owner: "irene", zone: "attackPercent", when: "isSolo", source: "独行", value: "60",
      assumption: "独行：在场 1 名独行干员时攻击力 +60%；生命与初始技力不影响伤害"
    },
    {
      id: "irene_trait_iberia", owner: "irene", zone: "attackPercent", when: "iberiaLayers > 0",
      source: "干员特质·伊比利亚", value: "isElite ? iberiaLayers : floor(iberiaLayers / 2)",
      assumption: "干员特质：伊比利亚 {iberiaLayers} 层 → 攻击力 +{round(value)}%"
    },
    {
      id: "irene_trait_iberia_note", owner: "irene", zone: "assumption", when: "iberiaLayers <= 0",
      value: "干员特质：当前【伊比利亚】0 层，攻击力加成为 0%"
    },
    {
      id: "irene_talent1_pen", owner: "irene", zone: "percentPenetration", targets: ["physical"],
      source: "天赋·审判之火", value: "targetAerial ? talentPen : 0.5 * talentPen",
      assumption: "天赋「审判之火」：物理伤害无视 {talentPen}% 防御（{targetAerial ? '空中目标：必定触发' : '地面目标：50% 概率，按期望 ×0.5 计'}）"
    },
    {
      id: "irene_talent2_speed", owner: "irene", zone: "attackSpeed",
      source: "天赋·净化之剑", value: "talent2Speed * (seaMonster ? 2 : 1)",
      assumption: "天赋「净化之剑」：攻速 +{talent2Speed}（场上有【海怪】时翻倍）"
    },
    {
      id: "irene_module_x_skill_mult", owner: "irene", zone: "skillDamageMultiplier",
      when: "module === 'X' && moduleLevel > 0", source: "模组X·技能伤害 +10%", value: "1.1"
    },
    {
      id: "irene_module_x_speed", owner: "irene", zone: "attackSpeed",
      when: "module === 'X' && moduleLevel > 0", source: "模组X·审判官口粮", value: "moduleSpeed"
    },
    {
      id: "irene_module_y_pen", owner: "irene", zone: "fixedPenetration", targets: ["physical"],
      when: "module === 'Y' && moduleLevel > 0", source: "模组Y·无视 70 防御", value: "70"
    },
    {
      id: "irene_module_y_attack", owner: "irene", zone: "attackPercent",
      when: "module === 'Y' && moduleLevel > 1", source: "模组Y·净化之剑攻击",
      value: "moduleYAttackPercent * (seaMonster ? 2 : 1)",
      assumption: "模组 Y「厚重的经卷」：天赋「净化之剑」额外攻击力 +{moduleYAttackPercent}%（场上有【海怪】时翻倍）"
    },
    {
      id: "irene_self_owned", owner: "irene", zone: "baseAttackMul",
      source: "局外练度", value: "1 + selfOwnedPercent / 100"
    },
    // 奥尔佳
    {
      id: "olga_is_cooperate", owner: "olga", zone: "damageMultiplier", when: "isCooperate",
      source: "协防干员", value: "isElite ? 1.4 : 1.2",
      assumption: "协防干员：造成伤害 ×{isElite ? 1.4 : 1.2}（独立乘区，普通 120% / 精锐 140%）"
    },
    { id: "olga_is_solo", owner: "olga", zone: "attackPercent", when: "isSolo", source: "独行", value: "60" },
    {
      id: "olga_trait_scale", owner: "olga", zone: "attackScale",
      source: "特性·教官",
      value: "targetBlockedBySelf ? 1 : (module === 'X' && moduleLevel > 0 ? 1.3 : 1.2)",
      assumption: "特性「教官」：攻击自身未阻挡的敌人时攻击力提升至 {targetBlockedBySelf ? 100 : (module === 'X' && moduleLevel > 0 ? 130 : 120)}%（减防前攻击力倍率）"
    },
    {
      id: "olga_talent_attack_normal", owner: "olga", zone: "attackPercent", state: "normal",
      source: "天赋·先声夺人",
      value: "talentBase + (eliteInRange ? talentExtra : 0)",
      assumption: "天赋「先声夺人」：攻击力 +{talentBase + (eliteInRange ? talentExtra : 0)}%（含自身所在格；{eliteInRange ? '攻击范围内有精英/领袖敌人，已计入额外 +' + talentExtra + '%' : '攻击范围内无精英/领袖敌人，仅基础 +' + talentBase + '%'}）"
    },
    {
      id: "olga_talent_attack_skill", owner: "olga", zone: "attackPercent", state: "skill",
      source: "天赋·先声夺人（S2 天赋倍率）",
      value: "talentScale * (talentBase + (eliteInRange ? talentExtra : 0))"
    },
    {
      id: "olga_self_owned", owner: "olga", zone: "baseAttackMul",
      source: "局外练度", value: "1 + selfOwnedPercent / 100"
    }
  ];

  return { operators, effects };
});
