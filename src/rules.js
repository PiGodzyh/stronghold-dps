(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonRules = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const DATA_VERSION = "规程·序列Ⅰ / 1.0.2";
  const SOURCES = {
    alliances: "https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/盟约报告",
    equipment: "https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/装备数据库",
    formulas: "https://prts.wiki/w/基本公式",
    help: "https://prts.wiki/w/卫戍协议/帮助v2"
  };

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
      id: "yan",
      name: "炎",
      group: "核心",
      activeCount: 3,
      conditions: [LAYERS, { ...SIX, label: "6 炎（元素损伤）" }],
      description: "攻击力 +(23+0.9×层数)%；6 炎：攻击造成攻击力 20% 随机元素损伤（不直接扣血）。"
    },
    {
      id: "sargon",
      name: "萨尔贡",
      group: "核心",
      activeCount: 3,
      conditions: [
        LAYERS,
        { ...SIX, label: "6 萨尔贡（流沙）" },
        { id: "skillActive", label: "技能持续期间（流沙每秒伤害）", type: "checkbox", default: true }
      ],
      description: "开启技能时萨尔贡攻速 +12（至多 +300），持续 (5+0.22×层数) 秒；6 萨尔贡：流沙每 5 秒 (5000+25×层数) 法伤，技能期间每秒 (1200+8×层数) 法伤。"
    },
    {
      id: "victoria",
      name: "维多利亚",
      group: "核心",
      activeCount: 3,
      conditions: [LAYERS, SIX],
      description: "携带装备的维多利亚干员伤害提升至 (125+0.8×层数)%；6 维多利亚：每携带 1 件装备攻击力 +40%，进阶装备 +80%。"
    },
    {
      id: "kjerag",
      name: "谢拉格",
      group: "核心",
      activeCount: 3,
      conditions: [LAYERS],
      description: "伤害提升至 125%；目标寒冷/冻结时提升至 (135+1×层数)%。"
    },
    {
      id: "egir",
      name: "阿戈尔",
      group: "核心",
      activeCount: 3,
      conditions: [
        LAYERS,
        { id: "devouredAttack", label: "吞噬获得的基础攻击力之和", type: "number", min: 0, max: 99999, default: 0 }
      ],
      description: "吞噬获得被吞噬者的基础攻击力，进入「附加攻击力」（最终加算）乘区。"
    },
    {
      id: "siracusa",
      name: "叙拉古",
      group: "核心",
      activeCount: 3,
      conditions: [
        LAYERS,
        { id: "deployActive", label: "部署后攻速加成生效", type: "checkbox", default: true },
        { ...SIX, label: "6 叙拉古（真伤概率）" }
      ],
      description: "部署后攻速 +(25+0.8×层数)，持续 (32+0.4×层数) 秒；6 叙拉古：3% 概率造成 (5000+50×层数) 真实伤害（伪随机保底，期望按 1/360.5 计）。"
    },
    {
      id: "kazimierz",
      name: "卡西米尔",
      group: "核心",
      activeCount: 3,
      conditions: [
        LAYERS,
        { id: "deployed", label: "本场已部署干员次数", type: "number", min: 0, max: 99, default: 0 },
        { ...SIX, label: "6 卡西米尔（攻击附真伤）" },
        { id: "attachActive", label: "技能/部署后 30 秒内（真伤生效）", type: "checkbox", default: true }
      ],
      description: "每次部署攻击力 +20%（上限 +(50+1×层数)%）；6 卡西米尔：开启技能或部署后 30 秒内攻击附带 55% 攻击力真伤。"
    },
    {
      id: "ursus",
      name: "乌萨斯",
      group: "核心",
      activeCount: 3,
      conditions: [
        LAYERS,
        { ...SIX, label: "6 乌萨斯（阻挡法伤）" },
        { id: "blocking", label: "阻挡敌人期间", type: "checkbox", default: true }
      ],
      description: "攻击力 +(35+0.75×层数)%；6 乌萨斯阻挡时敌人每秒受到 (50+0.25×层数)% 攻击力法伤。"
    },
    {
      id: "iberia",
      name: "伊比利亚",
      group: "核心",
      activeCount: 3,
      conditions: [LAYERS, { ...SIX, label: "6 伊比利亚（双倍 DoT / 弹射）" }],
      description: "每次造成伤害附加每秒 (11+0.06×层数)% 攻击力持续法伤（至多 10 层）；6 伊比利亚：DoT 2 倍，每次伤害 20% 概率弹射 300% 法伤。"
    },
    {
      id: "lethania",
      name: "莱塔尼亚",
      group: "核心",
      activeCount: 3,
      conditions: [
        LAYERS,
        { ...SIX, label: "6 莱塔尼亚（乐部攻速）" },
        { id: "hasBand", label: "场上有「一个乐部」", type: "checkbox", default: false }
      ],
      description: "攻击力 +(30+1×层数)%（含召唤物）；6 莱塔尼亚且场上有乐部时攻速 +20。"
    },
    {
      id: "preci",
      name: "精准",
      group: "附加",
      activeCount: 2,
      conditions: [
        LAYERS,
        { id: "three", label: "3 名不同精准（无视 30% 防/抗）", type: "checkbox", default: false },
        { id: "ranged", label: "当前干员为远程（吃 3 人穿透）", type: "checkbox", default: true }
      ],
      description: "攻击力 +(10+1.2×层数)%；3 名不同精准：精准和所有远程干员无视 30% 防御与法抗。"
    },
    {
      id: "swift",
      name: "迅捷",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "技能结束概率回技力，不直接改变单次 DPH/DPS。"
    },
    {
      id: "skillful",
      name: "灵巧",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS, { id: "inRange", label: "当前干员享受灵巧攻速光环", type: "checkbox", default: true }],
      description: "灵巧干员及周围 4 格攻速 +(10+1×层数)。"
    },
    {
      id: "stead",
      name: "坚守",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "生命与承伤，不参与 DPH/DPS。"
    },
    {
      id: "deput",
      name: "助力",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "防御与层数，不直接参与 DPH/DPS。"
    },
    {
      id: "visi",
      name: "远见",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "经济类，不参与 DPH/DPS。"
    },
    {
      id: "mira",
      name: "奇迹",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "刷新经济类，不参与 DPH/DPS。"
    },
    {
      id: "invest",
      name: "投资人",
      group: "附加",
      activeCount: 3,
      conditions: [LAYERS],
      description: "获得时特质翻倍，不直接参与 DPH/DPS。"
    },
    {
      id: "raid",
      name: "突袭",
      group: "附加",
      activeCount: 2,
      conditions: [
        LAYERS,
        { id: "active", label: "特殊再部署期间（攻击力生效）", type: "checkbox", default: false }
      ],
      description: "特殊再部署期间攻击力 +(25+1×层数)%；达到 50 层：所有干员攻速 +50。"
    },
    {
      id: "indom",
      name: "不屈",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "复活与技力，不直接参与 DPH/DPS。"
    },
    {
      id: "mani",
      name: "调和",
      group: "附加",
      activeCount: 1,
      conditions: [],
      description: "使场上核心盟约激活人数 +1，无直接伤害效果。"
    },
    {
      id: "empty",
      name: "协防干员",
      group: "附加",
      activeCount: 2,
      conditions: [
        { id: "member", label: "当前干员为协防干员", type: "checkbox", default: false },
        { id: "elite", label: "当前干员为精锐", type: "checkbox", default: false }
      ],
      description: "协防干员伤害提升至 120%，精锐 140%（独立乘区，不在攻击力加算组）。"
    },
    {
      id: "solo",
      name: "独行",
      group: "附加",
      activeCount: 1,
      conditions: [{ id: "active", label: "满足独行条件（仅 1 名不同名独行）", type: "checkbox", default: false }],
      description: "独行干员攻击力和生命值 +60%。"
    },
    {
      id: "sunt",
      name: "绝技",
      group: "附加",
      activeCount: 2,
      conditions: [
        { id: "two", label: "在场 2 名精锐状态干员", type: "checkbox", default: false },
        { id: "operatorElite", label: "当前干员为精锐（吃 +30%）", type: "checkbox", default: false }
      ],
      description: "在场 2 名精锐时，精锐干员攻击力 +30%。"
    },
    {
      id: "doc",
      name: "聚合",
      group: "附加",
      activeCount: 2,
      conditions: [LAYERS],
      description: "回复与庇护，不参与 DPH/DPS。"
    },
    {
      id: "arcane",
      name: "奥术",
      group: "附加",
      activeCount: 2,
      conditions: [
        LAYERS,
        { id: "three", label: "3 名不同奥术（法抗降低）", type: "checkbox", default: false },
        { id: "shredStacks", label: "目标已叠法抗降低层数（每次受伤 -1）", type: "number", min: 0, max: 400, default: 0 }
      ],
      description: "每个非附加伤害事件额外造成 (20+0.4×层数)% 攻击力法伤；3 奥术：每次受伤法抗 -1（上限 -(30+0.05×层数)）。"
    }
  ];

  const equipment = [
    { id: "none", name: "不装备", tierLabel: "—", variants: { base: "无", advanced: "无" }, fixed: true },
    { id: "hammer", name: "维式重锤", tierLabel: "Ⅰ阶", variants: { base: "攻击力 +15%", advanced: "攻击力 +25%" } },
    { id: "shield", name: "坚守盾牌", tierLabel: "Ⅰ阶", variants: { base: "防御力 +20%", advanced: "防御力 +35%" }, fixed: true },
    { id: "coin", name: "盟约之币", tierLabel: "Ⅰ阶", variants: { base: "装备时销毁，获得 1 资金", advanced: "装备时销毁，获得 2 资金" }, fixed: true },
    { id: "idTag", name: "随身身份牌", tierLabel: "Ⅰ阶", variants: { base: "装备时销毁，所属盟约层数 +3", advanced: "装备时销毁，所属盟约层数 +6" }, fixed: true },
    { id: "solvent", name: "源石溶剂", tierLabel: "Ⅰ阶", variants: { base: "攻击力 +40%（每秒受 60 真伤）", advanced: "攻击力 +60%（每秒受 60 真伤）" } },
    { id: "drink", name: "虹彩活血饮料", tierLabel: "Ⅰ阶", variants: { base: "禁疗，每秒回复 75 生命", advanced: "禁疗，每秒回复 150 生命" }, fixed: true },
    { id: "snowCloak", name: "雪祀之衣", tierLabel: "Ⅰ阶", variants: { base: "生命 +15%，嘲讽 -1，阻挡 -1", advanced: "生命 +25%，嘲讽 -1，阻挡 -1" } },
    { id: "catapult", name: "不屈弹射器", tierLabel: "Ⅱ阶", variants: { base: "再部署 -30%，生命 -30%", advanced: "再部署 -50%，生命 -30%" }, fixed: true },
    { id: "emergencyTicket", name: "紧急调度券", tierLabel: "Ⅱ阶", variants: { base: "装备时销毁，随机获得 1 名干员", advanced: "装备时销毁，随机获得 2 名干员" }, fixed: true },
    { id: "trembleHammer", name: "战栗维式重锤", tierLabel: "Ⅱ阶", variants: { base: "攻击力 +20%；攻击 10% 概率战栗 2 秒", advanced: "攻击力 +35%；攻击 10% 概率战栗 2 秒" } },
    { id: "sargonTea", name: "萨尔贡浓茶", tierLabel: "Ⅱ阶", variants: { base: "技力自然回复 +0.15/秒", advanced: "技力自然回复 +0.25/秒" }, fixed: true },
    { id: "thriftDoll", name: "精打细算玩偶", tierLabel: "Ⅱ阶", variants: { base: "销毁，每回合额外 1 资金", advanced: "销毁，每回合额外 2 资金" }, fixed: true },
    { id: "radio", name: "简易通讯机", tierLabel: "Ⅱ阶", variants: { base: "销毁，随机获得 1 名同盟约干员", advanced: "销毁，随机获得 2 名同盟约干员" }, fixed: true },
    { id: "moneyDoll", name: "见钱眼开玩偶", tierLabel: "Ⅱ阶", variants: { base: "销毁，下回合额外 2 资金", advanced: "销毁，下回合额外 4 资金" }, fixed: true },
    { id: "recommendation", name: "卫戍推荐信", tierLabel: "Ⅱ阶", variants: { base: "休整期结束，所属盟约层数 +1", advanced: "休整期结束，所属盟约层数 +2" }, fixed: true },
    { id: "medkit", name: "聚合急救箱", tierLabel: "Ⅱ阶", variants: { base: "范围内友方首次半血治疗 35%", advanced: "范围内友方首次半血治疗 50%" }, fixed: true },
    { id: "turboGlove", name: "灵巧涡轮手套", tierLabel: "Ⅱ阶", variants: { base: "部署后每秒攻速 +2，最多 20 层（满层 +40）", advanced: "部署后每秒攻速 +3，最多 20 层（满层 +60）" } },
    { id: "siracusaSuit", name: "叙拉古正装", tierLabel: "Ⅲ阶", variants: { base: "攻击速度 +15", advanced: "攻击速度 +25" } },
    { id: "scope", name: "精准狙击镜", tierLabel: "Ⅲ阶", variants: { base: "距离 >3 格时伤害 ×1.30（多个乘算）", advanced: "距离 >3 格时伤害 ×1.50（多个乘算）" } },
    { id: "yanKnife", name: "炎国短刀", tierLabel: "Ⅲ阶", variants: { base: "每开技能攻击力 +5%，最多 10 层（满层 +50%）", advanced: "每开技能攻击力 +8%，最多 10 层（满层 +80%）" } },
    { id: "ration", name: "迅捷作战粮", tierLabel: "Ⅲ阶", variants: { base: "部署获得 3 技力", advanced: "部署获得 6 技力" }, fixed: true },
    { id: "goliathHelmet", name: "歌利亚头盔", tierLabel: "Ⅲ阶", variants: { base: "生命 +25%（前方无干员额外 +15%）", advanced: "生命 +45%（前方无干员额外 +25%）" }, fixed: true },
    { id: "agorBlade", name: "阿戈尔重刃", tierLabel: "Ⅲ阶", variants: { base: "攻击力 +40%，攻速 -10", advanced: "攻击力 +60%，攻速 -10" } },
    { id: "arcaneArray", name: "奥术法阵", tierLabel: "Ⅲ阶", variants: { base: "法抗 +20，攻击沉默 5 秒", advanced: "法抗 +30，攻击沉默 5 秒" }, fixed: true },
    { id: "solidHammer", name: "坚固维式重锤", tierLabel: "Ⅲ阶", variants: { base: "攻击力 +25%", advanced: "攻击力 +45%" } },
    { id: "fastHammer", name: "加速维式重锤", tierLabel: "Ⅲ阶", variants: { base: "攻击力 +25%，攻速 +30", advanced: "攻击力 +45%，攻速 +30" } },
    { id: "raidGrenade", name: "突袭手雷", tierLabel: "Ⅲ阶", variants: { base: "部署 10 秒内攻击眩晕 2 秒", advanced: "部署 15 秒内攻击眩晕 2 秒" }, fixed: true },
    { id: "piggyBank", name: "驮兽储蓄罐", tierLabel: "Ⅲ阶", variants: { base: "销毁，随机获得 1~6 资金", advanced: "销毁，随机获得 2~12 资金" }, fixed: true },
    { id: "ursusBreather", name: "乌萨斯呼吸器", tierLabel: "Ⅲ阶", variants: { base: "阻挡 +1，攻击力 +20%，再部署叠加（满 2 层 +40%）", advanced: "阻挡 +1，攻击力 +30%，再部署叠加（满 3 层 +90%）" } },
    { id: "multiSupplement", name: "多功能补剂", tierLabel: "Ⅲ阶", variants: { base: "造成伤害叠所属盟约层数 +1", advanced: "造成伤害叠所属盟约层数 +2" }, fixed: true },
    { id: "boneKnife", name: "伊比利亚骨刺刀", tierLabel: "Ⅲ阶", variants: { base: "每次非附加伤害额外 1 次 25% 攻击力法伤", advanced: "每次非附加伤害额外 2 次 25% 攻击力法伤" } },
    { id: "deposit", name: "定期存折", tierLabel: "Ⅲ阶", variants: { base: "销毁，获得 1 资金", advanced: "销毁，获得 1 资金" }, fixed: true },
    { id: "unretreatShield", name: "不退者之盾", tierLabel: "Ⅲ阶", variants: { base: "免疫控制", advanced: "免疫控制" }, fixed: true },
    { id: "pager", name: "寻呼模块", tierLabel: "Ⅳ阶", variants: { base: "销毁，出现 3 名同盟约干员免费拿 1", advanced: "销毁，出现 3 名同盟约干员免费拿 1" }, fixed: true },
    { id: "buzzer", name: "蜂鸣器", tierLabel: "Ⅳ阶", variants: { base: "生命 +40%，嘲讽 +1", advanced: "生命 +60%，嘲讽 +1" }, fixed: true },
    { id: "camo", name: "伪装服", tierLabel: "Ⅳ阶", variants: { base: "首次受伤后隐匿 15 秒", advanced: "首次受伤后隐匿 25 秒" }, fixed: true },
    { id: "kazimierzFlag", name: "卡西米尔竞技旗", tierLabel: "Ⅳ阶", variants: { base: "部署后 15 秒内伤害 ×1.35", advanced: "部署后 15 秒内伤害 ×1.60" } },
    { id: "burnHammer", name: "灼燃维式重锤", tierLabel: "Ⅳ阶", variants: { base: "攻击力 +30%", advanced: "攻击力 +50%" } },
    { id: "shieldDrone", name: "护盾无人机", tierLabel: "Ⅳ阶", variants: { base: "治疗 10% 概率给 1 层护盾", advanced: "治疗 15% 概率给 1 层护盾" }, fixed: true },
    { id: "m3Armor", name: "M3茧甲", tierLabel: "Ⅳ阶", variants: { base: "战斗阶段被击倒复活 1 次", advanced: "战斗阶段被击倒复活 2 次" }, fixed: true },
    { id: "lethaniaDrum", name: "莱塔尼亚小鼓", tierLabel: "Ⅳ阶", variants: { base: "范围内击倒回 2 技力", advanced: "范围内击倒回 4 技力" }, fixed: true },
    { id: "kjeragIce", name: "谢拉格不融冰", tierLabel: "Ⅳ阶", variants: { base: "造成伤害 12% 概率寒冷 1.5 秒", advanced: "造成伤害 20% 概率寒冷 1.5 秒" }, fixed: true },
    { id: "watch", name: "可靠怀表", tierLabel: "Ⅳ阶", variants: { base: "技能期攻速 -25%（直接乘算）", advanced: "技能期攻速 -25%（直接乘算）" }, fixed: true },
    { id: "promoTicket", name: "一次性促销券", tierLabel: "Ⅳ阶", variants: { base: "销毁，免费拿 1 件装备", advanced: "销毁，免费拿 2 件装备" }, fixed: true },
    { id: "baton", name: "驱逐者警棍", tierLabel: "Ⅳ阶", variants: { base: "对眩晕/冻结/恐惧等目标伤害 +30%", advanced: "对眩晕/冻结/恐惧等目标伤害 +30%" }, fixed: true },
    { id: "crossbow", name: "动能单手弩", tierLabel: "Ⅳ阶", variants: { base: "30% 概率该次攻击力倍率 ×1.30", advanced: "30% 概率该次攻击力倍率 ×1.30" }, fixed: true },
    { id: "beak", name: "汲取者之喙", tierLabel: "Ⅳ阶", variants: { base: "造成伤害回复 5% 生命", advanced: "造成伤害回复 5% 生命" }, fixed: true },
    { id: "dualArm", name: "双模机械臂", tierLabel: "Ⅴ阶", variants: { base: "攻击力 +30%，物理/法术伤害转为弱点伤害", advanced: "攻击力 +50%，物理/法术伤害转为弱点伤害" } },
    { id: "beacon", name: "信标", tierLabel: "Ⅴ阶", variants: { base: "销毁，换 2 名同阶干员", advanced: "销毁，换 2 名同阶干员" }, fixed: true },
    { id: "mimic", name: "拟态物质", tierLabel: "Ⅴ阶", variants: { base: "销毁，复制一名干员", advanced: "销毁，复制一名干员" }, fixed: true },
    { id: "doctorProjection", name: "博士投影", tierLabel: "Ⅴ阶", variants: { base: "下回合晋升精锐", advanced: "立即晋升精锐" }, fixed: true },
    { id: "pegasusHelmet", name: "天马之盔", tierLabel: "Ⅴ阶", variants: { base: "生命 +60%（与天马之枪合成天马之耀）", advanced: "生命 +60%" }, fixed: true },
    { id: "electricHammer", name: "电流维式重锤", tierLabel: "Ⅴ阶", variants: { base: "攻击力 +30%；对麻痹目标无视 30% 防/抗", advanced: "攻击力 +50%；对麻痹目标无视 30% 防/抗" } },
    { id: "mercenaryTag", name: "佣兵名牌", tierLabel: "Ⅴ阶", variants: { base: "每激活 1 种盟约攻击力 +6%（最多 8 层）", advanced: "每激活 1 种盟约攻击力 +12%（最多 8 层）" } },
    { id: "hrRecord", name: "人事部记录", tierLabel: "Ⅴ阶", variants: { base: "销毁，特殊刷新 1 次", advanced: "销毁，特殊刷新 1 次" }, fixed: true },
    { id: "bottledReaction", name: "瓶装烈性反应", tierLabel: "Ⅴ阶", variants: { base: "对元素爆发目标伤害 +30%（多个乘算）", advanced: "对元素爆发目标伤害 +50%（多个乘算）" } },
    { id: "unretreatField", name: "不退者力场", tierLabel: "Ⅴ阶", variants: { base: "阻挡 +2，每阻挡 1 个单位生命/防御 +20%", advanced: "阻挡 +2，每阻挡 1 个单位生命/防御 +20%" }, fixed: true },
    { id: "riotGas", name: "驱逐者瓦斯", tierLabel: "Ⅴ阶", variants: { base: "异常状态时间 +100%", advanced: "异常状态时间 +100%" }, fixed: true },
    { id: "dice", name: "投机骰子", tierLabel: "Ⅴ阶", variants: { base: "销毁，替换 1 个指令", advanced: "销毁，替换 1 个指令" }, fixed: true },
    { id: "pegasusSpear", name: "天马之枪", tierLabel: "Ⅵ阶", variants: { base: "攻击力 +50%（与天马之盔合成天马之耀）", advanced: "攻击力 +50%" }, fixed: true },
    { id: "hrDoc", name: "人事部文档", tierLabel: "Ⅵ阶", variants: { base: "销毁，最大可部署人数变为 9", advanced: "销毁，最大可部署人数变为 9" }, fixed: true },
    { id: "shapeshifter", name: "变形同构体", tierLabel: "Ⅵ阶", variants: { base: "获得额外盟约（不自动计入）", advanced: "获得额外盟约（不自动计入）" }, fixed: true },
    { id: "kineticAccelerator", name: "动能加速器", tierLabel: "Ⅵ阶", variants: { base: "每次攻击攻速 +2，最高 60 层（满层 +120）", advanced: "每次攻击攻速 +2，最高 60 层（满层 +120）" }, fixed: true },
    { id: "heart", name: "汲取者之心", tierLabel: "Ⅵ阶", variants: { base: "攻击力 +30%，攻速 +30", advanced: "攻击力 +30%，攻速 +30" }, fixed: true },
    { id: "ultimateHammer", name: "终极维式重锤", tierLabel: "Ⅵ阶", variants: { base: "每有一种场上特殊维式重锤攻击力 +20%", advanced: "每有一种场上特殊维式重锤攻击力 +20%" }, fixed: true },
    { id: "guardSystem", name: "不退者卫护系统", tierLabel: "Ⅵ阶", variants: { base: "免疫控制，阻挡 +2，技能开启诱导 3 秒", advanced: "免疫控制，阻挡 +2，技能开启诱导 3 秒" }, fixed: true },
    { id: "assaultCrossbow", name: "动能轰击弩", tierLabel: "Ⅵ阶", variants: { base: "30% 概率攻击力倍率 ×1.30；攻速满 60 层后 30% 概率溅射 100% 攻击力物伤", advanced: "30% 概率攻击力倍率 ×1.30；攻速满 60 层后 30% 概率溅射 100% 攻击力物伤" }, fixed: true },
    { id: "devourerScythe", name: "汲取者之镰", tierLabel: "Ⅵ阶", variants: { base: "攻击力 +30%，攻速 +30；技能期间翻倍", advanced: "攻击力 +30%，攻速 +30；技能期间翻倍" }, fixed: true },
    { id: "riotGear", name: "驱逐者防暴装备", tierLabel: "Ⅵ阶", variants: { base: "对眩晕/冻结/恐惧等目标伤害 +30%", advanced: "对眩晕/冻结/恐惧等目标伤害 +30%" }, fixed: true },
    { id: "pegasusGlory", name: "天马之耀", tierLabel: "Ⅵ阶", variants: { base: "攻击力 +50%；造成非附加伤害时额外 30% 攻击力真伤", advanced: "攻击力 +50%；造成非附加伤害时额外 30% 攻击力真伤" }, fixed: true }
  ];

  const OMITTED_ALLIANCES = {
    swift: "迅捷：只影响技能回转",
    stead: "坚守：只影响生命与承伤",
    deput: "助力：只影响防御与层数",
    visi: "远见：经济类",
    mira: "奇迹：刷新经济类",
    invest: "投资人：获得时特质翻倍",
    indom: "不屈：复活与技力",
    mani: "调和：仅补足核心盟约人数",
    doc: "聚合：只影响回复与庇护"
  };

  function emptyEffects() {
    return {
      modifiers: {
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
      },
      stateModifiers: {
        normal: { attackPercent: 0, attackSpeed: 0, attackScale: 1, damageMultipliers: [], fixedPenetration: { physical: 0, arts: 0, elemental: 0 }, percentPenetration: { physical: 0, arts: 0, elemental: 0 } },
        skill: { attackPercent: 0, attackSpeed: 0, attackScale: 1, damageMultipliers: [], fixedPenetration: { physical: 0, arts: 0, elemental: 0 }, percentPenetration: { physical: 0, arts: 0, elemental: 0 } }
      },
      attackSources: [],
      additionalSources: [],
      speedSources: [],
      damageMultiplierSources: [],
      extraDamage: [],
      assumptions: [],
      omittedEffects: []
    };
  }

  function addAttack(res, source, value) {
    if (!value) return;
    res.modifiers.attackPercent += value;
    res.attackSources.push({ source, value });
  }

  function addAdditional(res, source, value) {
    if (!value) return;
    res.modifiers.additionalAttack += value;
    res.additionalSources.push({ source, value });
  }

  function addSpeed(res, source, value) {
    if (!value) return;
    res.modifiers.attackSpeed += value;
    res.speedSources.push({ source, value });
  }

  function addDamageMultiplier(res, source, value) {
    if (!value || value === 1) return;
    res.modifiers.damageMultipliers.push({ source, value });
    res.damageMultiplierSources.push({ source, value });
  }

  function addPen(res, source, type, value, percent = false) {
    if (!value) return;
    const target = percent ? res.modifiers.percentPenetration : res.modifiers.fixedPenetration;
    target[type] += value;
  }

  function addExtra(res, part) {
    res.extraDamage.push({ enabled: true, probability: 1, ...part });
  }

  function addOmitted(res, source, reason) {
    res.omittedEffects.push(`${source}：${reason}`);
  }

  function formatRuleNumber(value) {
    return Math.round(value * 100) / 100;
  }

  function conditionReader(conditions) {
    const source = conditions || {};
    return {
      raw: (key, fallback) => source[key] === undefined ? fallback : source[key],
      num: (key, fallback = 0) => {
        const value = Number(source[key]);
        return Number.isFinite(value) ? value : fallback;
      },
      bool: (key, fallback = false) => {
        const value = source[key];
        if (value === undefined || value === null || value === "") return fallback;
        return value === true || value === "true" || value === "on" || value === 1 || value === "1";
      }
    };
  }

  function applyAlliance(res, id, ctx) {
    const read = conditionReader(ctx.conditions);
    const layers = Math.max(0, read.num(`${id}.layers`, 0));
    const six = read.bool(`${id}.six`, false);
    const target = ctx.targetStates || {};

    if (id === "yan") {
      addAttack(res, "炎", 23 + 0.9 * layers);
      if (six) addOmitted(res, "炎 6 人", "随机元素损伤不直接造成生命伤害");
      return;
    }
    if (id === "sargon") {
      addSpeed(res, "萨尔贡·开技能攻速", 12);
      res.assumptions.push("萨尔贡：按开启技能后攻速 +12 计（层数只影响持续时间，至多 +300）");
      if (six) {
        addExtra(res, {
          source: "萨尔贡 6 人·流沙（每 5 秒）",
          damageType: "arts",
          base: "flat",
          flatValue: (5000 + 25 * layers) / 5,
          cadence: "perSecond",
          useDamageMultipliers: false,
          note: "无来源环境法伤，按每 5 秒一次折算为每秒"
        });
        if (read.bool(`${id}.skillActive`, true)) {
          addExtra(res, {
            source: "萨尔贡 6 人·流沙（技能期间每秒）",
            damageType: "arts",
            base: "flat",
            flatValue: 1200 + 8 * layers,
            cadence: "perSecond",
            skillOnly: true,
            useDamageMultipliers: false,
            note: "无来源环境法伤"
          });
        }
      }
      return;
    }
    if (id === "victoria") {
      if (ctx.equipCount > 0) {
        addDamageMultiplier(res, "维多利亚", (125 + 0.8 * layers) / 100);
      } else {
        res.assumptions.push("维多利亚：当前未携带装备，伤害提升与 6 人装备加攻未生效");
      }
      if (six && ctx.equipCount > 0) {
        addAttack(res, "维多利亚 6 人·装备加攻", 40 * (ctx.equipCount - ctx.advancedCount) + 80 * ctx.advancedCount);
      }
      return;
    }
    if (id === "kjerag") {
      const multiplier = target.frozen ? (135 + layers) / 100 : 1.25;
      addDamageMultiplier(res, target.frozen ? "谢拉格·寒冷/冻结" : "谢拉格", multiplier);
      res.assumptions.push(`谢拉格：${target.frozen ? `寒冷/冻结目标按 (135+${layers})% = ${formatRuleNumber(multiplier * 100)}% 替代 125%` : "伤害提升至 125%"}`);
      return;
    }
    if (id === "egir") {
      addAdditional(res, "阿戈尔·吞噬", Math.max(0, read.num(`${id}.devouredAttack`, 0)));
      return;
    }
    if (id === "siracusa") {
      if (read.bool(`${id}.deployActive`, true)) {
        addSpeed(res, "叙拉古·部署后", 25 + 0.8 * layers);
      }
      if (six) {
        addExtra(res, {
          source: "叙拉古 6 人·真伤",
          damageType: "true",
          base: "flat",
          flatValue: 5000 + 50 * layers,
          probability: 1 / 360.5,
          cadence: "perHit",
          note: "伪随机保底：0.139% 递增至第 720 次必触发，长期期望 1/360.5"
        });
      }
      return;
    }
    if (id === "kazimierz") {
      const deployed = Math.max(0, read.num(`${id}.deployed`, 0));
      if (deployed > 0) {
        addAttack(res, "卡西米尔·部署叠加", Math.min(deployed * 20, 50 + layers));
      }
      if (six && read.bool(`${id}.attachActive`, true)) {
        addExtra(res, {
          source: "卡西米尔 6 人·攻击附真伤",
          damageType: "true",
          multiplier: 55,
          cadence: "perHit",
          note: "开启技能或部署后 30 秒内"
        });
      }
      return;
    }
    if (id === "ursus") {
      addAttack(res, "乌萨斯", 35 + 0.75 * layers);
      if (six && read.bool(`${id}.blocking`, target.blocked !== false)) {
        addExtra(res, {
          source: "乌萨斯 6 人·阻挡法伤",
          damageType: "arts",
          multiplier: 50 + 0.25 * layers,
          cadence: "perSecond",
          note: "阻挡敌人期间每秒"
        });
      }
      return;
    }
    if (id === "iberia") {
      const dot = (11 + 0.06 * layers) * 10 * (six ? 2 : 1);
      addExtra(res, {
        source: six ? "伊比利亚·持续法术流失（10 层 ×2）" : "伊比利亚·持续法术流失（10 层）",
        damageType: "true",
        multiplier: dot,
        cadence: "perSecond",
        note: "按满 10 层；盟约干员在场时实际为法术流失，无视法抗"
      });
      if (six) {
        addExtra(res, {
          source: "伊比利亚 6 人·弹射期望",
          damageType: "arts",
          multiplier: 300,
          probability: 0.2,
          cadence: "perHit",
          note: "20% 概率弹射到额外目标，按 1 个额外目标的期望计"
        });
      }
      return;
    }
    if (id === "lethania") {
      addAttack(res, "莱塔尼亚", 30 + layers);
      if (six && read.bool(`${id}.hasBand`, false)) addSpeed(res, "莱塔尼亚 6 人·乐部", 20);
      return;
    }
    if (id === "preci") {
      addAttack(res, "精准", 10 + 1.2 * layers);
      if (read.bool(`${id}.three`, false) && (ctx.isRanged || read.bool(`${id}.ranged`, true))) {
        addPen(res, "精准 3 人", "physical", 30, true);
        addPen(res, "精准 3 人", "arts", 30, true);
      }
      return;
    }
    if (id === "skillful") {
      if (read.bool(`${id}.inRange`, true)) addSpeed(res, "灵巧", 10 + layers);
      return;
    }
    if (id === "raid") {
      if (read.bool(`${id}.active`, false)) addAttack(res, "突袭·再部署期间", 25 + layers);
      if (layers >= 50) addSpeed(res, "突袭 50 层", 50);
      return;
    }
    if (id === "empty") {
      if (read.bool(`${id}.member`, false)) {
        addDamageMultiplier(res, "协防干员", read.bool(`${id}.elite`, false) ? 1.4 : 1.2);
      }
      return;
    }
    if (id === "solo") {
      if (read.bool(`${id}.active`, false)) addAttack(res, "独行", 60);
      return;
    }
    if (id === "sunt") {
      if (read.bool(`${id}.two`, false) && read.bool(`${id}.operatorElite`, ctx.isElite)) {
        addAttack(res, "绝技", 30);
      }
      return;
    }
    if (id === "arcane") {
      addExtra(res, {
        source: "奥术·额外法伤",
        damageType: "arts",
        multiplier: 20 + 0.4 * layers,
        cadence: "perHit",
        note: "每个非附加伤害事件触发，不吃技能倍率"
      });
      if (read.bool(`${id}.three`, false)) {
        const maxShred = 30 + 0.05 * layers;
        const shred = Math.min(Math.max(0, read.num(`${id}.shredStacks`, 0)), maxShred);
        if (shred > 0) {
          res.modifiers.resistanceReduction.arts += shred;
          res.assumptions.push(`奥术 3 人：目标已叠 ${shred} 层法抗降低（满层 ${maxShred}）`);
        } else {
          res.assumptions.push(`奥术 3 人：法抗降低未计入（可填已叠层数，满层 ${maxShred}）`);
        }
      }
      return;
    }
    if (OMITTED_ALLIANCES[id]) {
      addOmitted(res, ctx.nameById[id] || id, OMITTED_ALLIANCES[id]);
    }
  }

  function applyEquipment(res, id, tier, ctx) {
    if (!id || id === "none") return;
    const advanced = tier === "advanced";
    const read = conditionReader(ctx.conditions);
    const target = ctx.targetStates || {};

    switch (id) {
      case "hammer": addAttack(res, "维式重锤", advanced ? 25 : 15); return;
      case "solvent": addAttack(res, "源石溶剂", advanced ? 60 : 40); return;
      case "trembleHammer":
        addAttack(res, "战栗维式重锤", advanced ? 35 : 20);
        res.assumptions.push("战栗维式重锤：10% 概率战栗 2 秒，未自动联动目标战栗状态");
        return;
      case "turboGlove":
        addSpeed(res, "灵巧涡轮手套（满层）", advanced ? 60 : 40);
        res.assumptions.push("灵巧涡轮手套按叠满 20 层计");
        return;
      case "siracusaSuit": addSpeed(res, "叙拉古正装", advanced ? 25 : 15); return;
      case "scope":
        if (ctx.targetDistance > 3) addDamageMultiplier(res, "精准狙击镜", advanced ? 1.5 : 1.3);
        else res.assumptions.push("精准狙击镜：目标距离不超过 3 格，未生效");
        return;
      case "yanKnife":
        addAttack(res, "炎国短刀（满 10 层）", advanced ? 80 : 50);
        res.assumptions.push("炎国短刀按开启技能叠满 10 层计");
        return;
      case "agorBlade":
        addAttack(res, "阿戈尔重刃", advanced ? 60 : 40);
        addSpeed(res, "阿戈尔重刃", -10);
        return;
      case "solidHammer": addAttack(res, "坚固维式重锤", advanced ? 45 : 25); return;
      case "fastHammer":
        addAttack(res, "加速维式重锤", advanced ? 45 : 25);
        addSpeed(res, "加速维式重锤", 30);
        return;
      case "ursusBreather":
        addAttack(res, "乌萨斯呼吸器（满层）", advanced ? 90 : 40);
        res.assumptions.push("乌萨斯呼吸器按再部署叠满计");
        return;
      case "boneKnife":
        addExtra(res, {
          source: "伊比利亚骨刺刀",
          damageType: "arts",
          multiplier: 25,
          hits: advanced ? 2 : 1,
          cadence: "perHit",
          note: "仅由非附加伤害触发，不吃技能倍率"
        });
        return;
      case "kazimierzFlag":
        addDamageMultiplier(res, "卡西米尔竞技旗", advanced ? 1.6 : 1.35);
        res.assumptions.push("卡西米尔竞技旗按部署后 15 秒内满值计");
        return;
      case "burnHammer": addAttack(res, "灼燃维式重锤", advanced ? 50 : 30); return;
      case "kjeragIce":
        res.assumptions.push("谢拉格不融冰：概率寒冷可触发谢拉格寒冷/冻结倍率，请在目标状态里勾选“寒冷/冻结”");
        return;
      case "watch":
        res.modifiers.attackSpeedSkillMultiplier *= 0.75;
        res.speedSources.push({ source: "可靠怀表（技能期攻速 ×0.75）", value: "技能期攻速 ×0.75" });
        return;
      case "baton": case "riotGear":
        if (target.abnormal) addDamageMultiplier(res, id === "baton" ? "驱逐者警棍" : "驱逐者防暴装备", 1.3);
        return;
      case "crossbow":
        res.modifiers.attackScale.normal *= 1.09;
        res.modifiers.attackScale.skill *= 1.09;
        res.assumptions.push("动能单手弩：30% 概率该次攻击力倍率 ×1.30，按期望 ×1.09 计入攻击力倍率乘区");
        return;
      case "dualArm":
        addAttack(res, "双模机械臂", advanced ? 50 : 30);
        res.modifiers.weakpoint.normal = true;
        res.modifiers.weakpoint.skill = true;
        return;
      case "electricHammer":
        addAttack(res, "电流维式重锤", advanced ? 50 : 30);
        if (target.paralyzed) {
          addPen(res, "电流维式重锤·麻痹", "physical", 30, true);
          addPen(res, "电流维式重锤·麻痹", "arts", 30, true);
        }
        return;
      case "mercenaryTag":
        addAttack(res, "佣兵名牌", (advanced ? 12 : 6) * Math.min(ctx.allianceCount, 8));
        return;
      case "bottledReaction":
        if (target.elementalBurst) addDamageMultiplier(res, "瓶装烈性反应", advanced ? 1.5 : 1.3);
        return;
      case "pegasusSpear": addAttack(res, "天马之枪", 50); return;
      case "kineticAccelerator":
        addSpeed(res, "动能加速器（满 60 层）", 120);
        res.assumptions.push("动能加速器按叠满 60 层计");
        return;
      case "heart":
        addAttack(res, "汲取者之心", 30);
        addSpeed(res, "汲取者之心", 30);
        return;
      case "ultimateHammer": {
        const count = Math.max(0, read.num("equip.ultimateHammers", 0));
        addAttack(res, "终极维式重锤", 20 * count);
        res.assumptions.push(`终极维式重锤：场上其他特殊维式重锤 ${count} 种（特殊效果未自动并入）`);
        return;
      }
      case "assaultCrossbow":
        res.modifiers.attackScale.normal *= 1.09;
        res.modifiers.attackScale.skill *= 1.09;
        addSpeed(res, "动能轰击弩（满 60 层）", 120);
        addExtra(res, {
          source: "动能轰击弩·满层溅射期望",
          damageType: "physical",
          multiplier: 100,
          probability: 0.3,
          cadence: "perAttack",
          note: "攻速叠满后每次攻击 30% 概率 100% 攻击力范围物伤"
        });
        res.assumptions.push("动能轰击弩：攻击力倍率按 30% 概率 ×1.30 的期望 ×1.09 计；溅射按命中当前目标计");
        return;
      case "devourerScythe":
        addAttack(res, "汲取者之镰", 30);
        addSpeed(res, "汲取者之镰", 30);
        res.stateModifiers.skill.attackPercent += 30;
        res.stateModifiers.skill.attackSpeed += 30;
        res.assumptions.push("汲取者之镰：技能期间攻击力 +30%、攻速 +30% 翻倍");
        return;
      case "pegasusGlory":
        addAttack(res, "天马之耀", 50);
        addExtra(res, {
          source: "天马之耀·额外真伤",
          damageType: "true",
          multiplier: 30,
          cadence: "perHit",
          note: "仅由非附加伤害触发"
        });
        return;
      default:
        break;
    }

    const passive = [
      "shield", "coin", "idTag", "drink", "snowCloak", "catapult", "emergencyTicket", "sargonTea",
      "thriftDoll", "radio", "moneyDoll", "recommendation", "medkit", "ration", "goliathHelmet",
      "arcaneArray", "raidGrenade", "piggyBank", "multiSupplement", "deposit", "unretreatShield",
      "pager", "buzzer", "camo", "shieldDrone", "m3Armor", "lethaniaDrum",
      "promoTicket", "beak", "beacon", "mimic", "doctorProjection", "pegasusHelmet", "hrRecord",
      "unretreatField", "riotGas", "dice", "hrDoc", "shapeshifter", "guardSystem"
    ];
    if (passive.includes(id)) {
      const item = ctx.itemById[id];
      const reason = id === "shapeshifter" ? "额外盟约需手动勾选对应盟约" : "不影响单次 DPH/DPS";
      addOmitted(res, item ? item.name : id, reason);
    }
  }

  function getActiveEffects(selection = {}) {
    const res = emptyEffects();
    const selectedAlliances = (selection.alliances || []).filter((id) => id && id !== "none");
    const equipmentList = (selection.equipment || []).filter((item) => item && item.id && item.id !== "none");
    const targetStates = selection.targetStates || {};
    const ctx = {
      conditions: selection.conditions || {},
      targetStates,
      targetDistance: Number(selection.targetDistance || 0),
      equipCount: equipmentList.length,
      advancedCount: equipmentList.filter((item) => item.tier === "advanced").length,
      allianceCount: selectedAlliances.length,
      isElite: Boolean(selection.operator?.isElite),
      isRanged: Boolean(selection.operator?.isRanged),
      nameById: Object.fromEntries(alliances.map((item) => [item.id, item.name])),
      itemById: Object.fromEntries(equipment.map((item) => [item.id, item]))
    };

    selectedAlliances.forEach((id) => applyAlliance(res, id, ctx));
    equipmentList.forEach((item) => applyEquipment(res, item.id, item.tier, ctx));

    return res;
  }

  function findEquipment(id) {
    return equipment.find((item) => item.id === id) || equipment[0];
  }

  function findAlliance(id) {
    return alliances.find((item) => item.id === id) || null;
  }

  return {
    DATA_VERSION,
    SOURCES,
    alliances,
    equipment,
    getActiveEffects,
    findEquipment,
    findAlliance
  };
});
