(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonAllianceData = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const LAYERS = {
    id: "layers",
    label: "盟约层数",
    type: "number",
    min: 0,
    max: 999,
    default: 0
  };
  const SIX = {
    id: "six",
    label: "在场 6 名不同盟约干员",
    type: "checkbox",
    default: false
  };

  const alliances = [
    {
      id: "yan", name: "炎", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 炎（元素损伤）" }],
      description: "攻击力 +(23+0.9×层数)%；6 炎：攻击造成攻击力 20% 随机元素损伤（不直接扣血）。"
    },
    {
      id: "sargon", name: "萨尔贡", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 萨尔贡（流沙）" }],
      description: "开启技能时萨尔贡攻速 +12（至多 +300），持续 (5+0.22×层数) 秒；6 萨尔贡：流沙每 5 秒 (5000+25×层数) 法伤，技能期间每秒 (1200+8×层数) 法伤。"
    },
    {
      id: "victoria", name: "维多利亚", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 维多利亚（每件装备攻击力 +40% / 进阶 +80%）" }],
      description: "携带装备的维多利亚干员伤害提升至 (125+0.8×层数)%；6 维多利亚：每携带 1 件装备攻击力 +40%，进阶装备 +80%。"
    },
    {
      id: "kjerag", name: "谢拉格", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS],
      description: "伤害提升至 125%；目标寒冷/冻结时提升至 (135+1×层数)%。"
    },
    {
      id: "egir", name: "阿戈尔", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { id: "devouredAttack", label: "吞噬获得的基础攻击力之和", type: "number", min: 0, max: 99999, default: 0 }],
      description: "吞噬获得被吞噬者的基础攻击力，进入「附加攻击力」（最终加算）乘区。"
    },
    {
      id: "siracusa", name: "叙拉古", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 叙拉古（真伤概率）" }],
      description: "部署后攻速 +(25+0.8×层数)，持续 (32+0.4×层数) 秒；6 叙拉古：3% 概率造成 (5000+50×层数) 真实伤害（伪随机保底，期望按 1/360.5 计）。"
    },
    {
      id: "kazimierz", name: "卡西米尔", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [
        LAYERS,
        { id: "deployed", label: "本场已部署干员次数", type: "number", min: 0, max: 99, default: 0 },
        { id: "maxed", label: "直接叠满（忽略部署次数，按 +(50+1×层数)% 计）", type: "checkbox", default: false },
        { ...SIX, label: "6 卡西米尔（攻击附真伤）" }
      ],
      description: "每次部署攻击力 +20%（上限 +(50+1×层数)%）；6 卡西米尔：开启技能或部署后 30 秒内攻击附带 55% 攻击力真伤。"
    },
    {
      id: "ursus", name: "乌萨斯", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 乌萨斯（阻挡法伤）" }],
      description: "攻击力 +(35+0.75×层数)%；6 乌萨斯阻挡时敌人每秒受到 (50+0.25×层数)% 攻击力法伤。"
    },
    {
      id: "iberia", name: "伊比利亚", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 伊比利亚（双倍 DoT / 弹射）" }],
      description: "每次造成伤害附加每秒 (11+0.06×层数)% 攻击力持续法伤（至多 10 层）；6 伊比利亚：DoT 2 倍，每次伤害 20% 概率弹射 300% 法伤。"
    },
    {
      id: "lethania", name: "莱塔尼亚", group: "核心", activeCount: 3, acquire: "transfer",
      conditions: [LAYERS, { ...SIX, label: "6 莱塔尼亚（乐部攻速）" }],
      description: "攻击力 +(30+1×层数)%（含召唤物）；6 莱塔尼亚且场上有乐部时攻速 +20。"
    },
    {
      id: "preci", name: "精准", group: "附加", activeCount: 2, acquire: "ranged",
      conditions: [LAYERS, { id: "three", label: "3 名不同精准（无视 30% 防/抗）", type: "checkbox", default: false }],
      description: "攻击力 +(10+1.2×层数)%；3 名不同精准：精准和所有远程干员无视 30% 防御与法抗。"
    },
    {
      id: "skillful", name: "灵巧", group: "附加", activeCount: 2, acquire: "free",
      conditions: [LAYERS],
      description: "灵巧干员及周围 4 格攻速 +(10+1×层数)。"
    },
    {
      id: "raid", name: "突袭", group: "附加", activeCount: 2, acquire: "transfer",
      conditions: [LAYERS],
      description: "特殊再部署期间攻击力 +(25+1×层数)%；达到 50 层：所有干员攻速 +50。"
    },
    {
      id: "sunt", name: "绝技", group: "附加", activeCount: 2, acquire: "free",
      conditions: [],
      description: "在场 2 名精锐时，精锐干员攻击力 +30%。"
    },
    {
      id: "arcane", name: "奥术", group: "附加", activeCount: 2, acquire: "transfer",
      conditions: [
        LAYERS,
        { id: "three", label: "3 名不同奥术（法抗降低）", type: "checkbox", default: false },
        { id: "maxed", label: "直接叠满（目标法抗降低按 -(30+0.05×层数)% 计）", type: "checkbox", default: false, showWhen: "three" },
        { id: "shredStacks", label: "目标已叠法抗降低层数（每次受伤 -1）", type: "number", min: 0, max: 400, default: 0, showWhen: "three && !maxed" }
      ],
      description: "每个非附加伤害事件额外造成 (20+0.4×层数)% 攻击力法伤；3 奥术：每次受伤法抗 -1（上限 -(30+0.05×层数)）。"
    }
  ];

  // 盟约之外、需要单独勾选的团队效果
  const teamEffects = [
    {
      id: "threeSteadFragile",
      name: "三坚守40%脆弱",
      description: "在场 3 名不同【坚守】干员：坚守干员受到伤害时，伤害来源获得持续 5 秒的 40% 脆弱（受到的伤害 +40%）。"
    }
  ];

  // 一行 = 一个“来源 → 乘区”的效果分配；公式为字符串表达式（见 src/data/expr.js）。
  const effects = [
    // 炎
    { id: "yan_attack", owner: "yan", zone: "attackPercent", source: "炎", value: "23 + 0.9 * layers" },
    { id: "yan_six_omitted", owner: "yan", zone: "omitted", when: "six", source: "炎 6 人", reason: "随机元素损伤不直接造成生命伤害" },
    // 萨尔贡
    {
      id: "sargon_speed", owner: "sargon", zone: "attackSpeed", source: "萨尔贡·开技能攻速", value: "12",
      assumption: "萨尔贡：按开启技能后攻速 +12 计（层数只影响持续时间，至多 +300）"
    },
    {
      id: "sargon_six_tick", owner: "sargon", zone: "extraDamage", when: "six",
      source: "萨尔贡 6 人·流沙（每 5 秒）", damageType: "arts", base: "flat", flatValue: "(5000 + 25 * layers) / 5",
      cadence: "perSecond", useDamageMultipliers: false, note: "无来源环境法伤，按每 5 秒一次折算为每秒"
    },
    {
      id: "sargon_six_skill", owner: "sargon", zone: "extraDamage", when: "six",
      source: "萨尔贡 6 人·流沙（技能期间每秒）", damageType: "arts", base: "flat", flatValue: "1200 + 8 * layers",
      cadence: "perSecond", skillOnly: true, useDamageMultipliers: false, note: "无来源环境法伤"
    },
    // 维多利亚
    {
      id: "victoria_damage", owner: "victoria", zone: "damageMultiplier", source: "维多利亚",
      when: "equipCount > 0", value: "(125 + 0.8 * layers) / 100"
    },
    {
      id: "victoria_six_attack", owner: "victoria", zone: "attackPercent", source: "维多利亚 6 人·装备加攻",
      when: "six && equipCount > 0", value: "40 * (equipCount - advancedCount) + 80 * advancedCount"
    },
    {
      id: "victoria_no_equip", owner: "victoria", zone: "assumption", when: "equipCount === 0",
      value: "维多利亚：当前未携带装备，伤害提升与 6 人装备加攻未生效"
    },
    // 谢拉格
    {
      id: "kjerag_frozen", owner: "kjerag", zone: "damageMultiplier", source: "谢拉格·寒冷/冻结",
      when: "target.frozen", value: "(135 + layers) / 100",
      assumption: "谢拉格：寒冷/冻结目标按 (135+{layers})% = {round(value * 100)}% 替代 125%"
    },
    {
      id: "kjerag_normal", owner: "kjerag", zone: "damageMultiplier", source: "谢拉格",
      when: "!target.frozen", value: "1.25", assumption: "谢拉格：伤害提升至 125%"
    },
    // 阿戈尔
    { id: "egir_devour", owner: "egir", zone: "additionalAttack", source: "阿戈尔·吞噬", value: "max(0, devouredAttack)" },
    // 叙拉古
    { id: "siracusa_speed", owner: "siracusa", zone: "attackSpeed", source: "叙拉古·部署后", value: "25 + 0.8 * layers" },
    {
      id: "siracusa_six_true", owner: "siracusa", zone: "extraDamage", when: "six",
      source: "叙拉古 6 人·真伤", damageType: "true", base: "flat", flatValue: "5000 + 50 * layers",
      probability: "1 / 360.5", cadence: "perHit", note: "伪随机保底：0.139% 递增至第 720 次必触发，长期期望 1/360.5"
    },
    // 卡西米尔
    {
      id: "kazimierz_maxed", owner: "kazimierz", zone: "attackPercent", source: "卡西米尔·部署叠加（直接叠满）",
      when: "maxed", value: "50 + layers"
    },
    {
      id: "kazimierz_deployed", owner: "kazimierz", zone: "attackPercent", source: "卡西米尔·部署叠加",
      when: "!maxed && deployed > 0", value: "min(deployed * 20, 50 + layers)"
    },
    {
      id: "kazimierz_six_true", owner: "kazimierz", zone: "extraDamage", when: "six",
      source: "卡西米尔 6 人·攻击附真伤", damageType: "true", multiplier: "55", cadence: "perHit",
      includeDirect: true,
      note: "开启技能或部署后 30 秒内；直伤持续伤害跳数同样触发（六卡真伤本身为附加伤害，不再连锁）"
    },
    // 乌萨斯
    { id: "ursus_attack", owner: "ursus", zone: "attackPercent", source: "乌萨斯", value: "35 + 0.75 * layers" },
    {
      id: "ursus_six_arts", owner: "ursus", zone: "extraDamage", when: "six && target.blocked !== false",
      source: "乌萨斯 6 人·阻挡法伤", damageType: "arts", multiplier: "50 + 0.25 * layers", cadence: "perSecond",
      note: "阻挡敌人期间每秒"
    },
    // 伊比利亚
    {
      id: "iberia_dot_plain", owner: "iberia", zone: "extraDamage", when: "!six",
      source: "伊比利亚·持续法术流失（10 层）", damageType: "true", multiplier: "(11 + 0.06 * layers) * 10",
      cadence: "perSecond", note: "按满 10 层；盟约干员在场时实际为法术流失，无视法抗"
    },
    {
      id: "iberia_dot_six", owner: "iberia", zone: "extraDamage", when: "six",
      source: "伊比利亚·持续法术流失（10 层 ×2）", damageType: "true", multiplier: "(11 + 0.06 * layers) * 20",
      cadence: "perSecond", note: "按满 10 层；盟约干员在场时实际为法术流失，无视法抗"
    },
    {
      id: "iberia_six_bounce", owner: "iberia", zone: "extraDamage", when: "six",
      source: "伊比利亚 6 人·弹射期望", damageType: "arts", multiplier: "300", probability: "0.2", cadence: "perHit",
      includeDirect: true,
      note: "20% 概率弹射到额外目标，按 1 个额外目标的期望计；直伤持续伤害跳数同样触发"
    },
    // 莱塔尼亚
    { id: "lethania_attack", owner: "lethania", zone: "attackPercent", source: "莱塔尼亚", value: "30 + layers" },
    { id: "lethania_six_speed", owner: "lethania", zone: "attackSpeed", source: "莱塔尼亚 6 人·乐部", when: "six", value: "20" },
    // 精准
    { id: "preci_attack", owner: "preci", zone: "attackPercent", source: "精准", value: "10 + 1.2 * layers" },
    {
      id: "preci_three_pen", owner: "preci", zone: "percentPenetration", when: "three",
      targets: ["physical", "arts"], value: "30"
    },
    // 灵巧
    { id: "skillful_speed", owner: "skillful", zone: "attackSpeed", source: "灵巧", value: "10 + layers" },
    // 突袭
    { id: "raid_attack", owner: "raid", zone: "attackPercent", source: "突袭·再部署期间", value: "25 + layers" },
    { id: "raid_speed", owner: "raid", zone: "attackSpeed", source: "突袭 50 层", when: "layers >= 50", value: "50" },
    // 绝技
    { id: "sunt_attack", owner: "sunt", zone: "attackPercent", source: "绝技", value: "30" },
    // 三坚守 40% 脆弱（特殊勾选）
    {
      id: "threeSteadFragile_mult", owner: "threeSteadFragile", zone: "damageMultiplier", source: "三坚守 40% 脆弱", value: "1.4",
      assumption: "三坚守 40% 脆弱：目标受到的伤害 +40%（抗性后独立乘区）"
    },
    // 奥术
    {
      id: "arcane_extra", owner: "arcane", zone: "extraDamage",
      source: "奥术·额外法伤", damageType: "arts", multiplier: "20 + 0.4 * layers", cadence: "perHit",
      includeDirect: true,
      note: "每个非附加伤害事件触发（含直伤持续伤害跳数），不吃技能倍率"
    },
    {
      id: "arcane_shred", owner: "arcane", zone: "resistanceReduction", when: "three",
      targets: ["arts"], value: "maxed ? 30 + 0.05 * layers : min(max(0, shredStacks), 30 + 0.05 * layers)"
    },
    {
      id: "arcane_shred_note_on", owner: "arcane", zone: "assumption", when: "three && (maxed || shredStacks > 0)",
      value: "奥术 3 人：目标法抗降低 {maxed ? 30 + 0.05 * layers : min(max(0, shredStacks), 30 + 0.05 * layers)} 层（满层 {30 + 0.05 * layers}）"
    },
    {
      id: "arcane_shred_note_off", owner: "arcane", zone: "assumption", when: "three && !maxed && !(shredStacks > 0)",
      value: "奥术 3 人：法抗降低未计入（可填已叠层数或勾选直接叠满，满层 {30 + 0.05 * layers}）"
    }
  ];

  // 转职（变形同构体）：同时装备“变形同构体”和下列任一装备时，装备者视为对应盟约成员。
  // 来源：PRTS 装备数据库「变形同构体 → 额外盟约对应关系」（2026-12-22）。
  // 未收录：坚守盾牌→坚守、不屈弹射器→不屈、迅捷作战粮→迅捷、聚合急救箱→聚合（不加伤害）；
  // 灵巧涡轮手套→灵巧（灵巧本身免转职，在特殊效果中勾选）。
  const transferCatalystId = "shapeshifter";
  const transferMap = [
    { equipment: "yanKnife", alliance: "yan" },
    { equipment: "hammer", alliance: "victoria" },
    { equipment: "trembleHammer", alliance: "victoria" },
    { equipment: "solidHammer", alliance: "victoria" },
    { equipment: "fastHammer", alliance: "victoria" },
    { equipment: "burnHammer", alliance: "victoria" },
    { equipment: "electricHammer", alliance: "victoria" },
    { equipment: "ultimateHammer", alliance: "victoria" },
    { equipment: "agorBlade", alliance: "egir" },
    { equipment: "sargonTea", alliance: "sargon" },
    { equipment: "boneKnife", alliance: "iberia" },
    { equipment: "lethaniaDrum", alliance: "lethania" },
    { equipment: "kjeragIce", alliance: "kjerag" },
    { equipment: "ursusBreather", alliance: "ursus" },
    { equipment: "kazimierzFlag", alliance: "kazimierz" },
    { equipment: "siracusaSuit", alliance: "siracusa" },
    { equipment: "scope", alliance: "preci" },
    { equipment: "raidGrenade", alliance: "raid" },
    { equipment: "arcaneArray", alliance: "arcane" }
  ];

  return { LAYERS, SIX, alliances, teamEffects, effects, transferCatalystId, transferMap };
});
