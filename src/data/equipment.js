(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonEquipmentData = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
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

  const PASSIVE_IDS = [
    "shield", "coin", "idTag", "drink", "snowCloak", "catapult", "emergencyTicket", "sargonTea",
    "thriftDoll", "radio", "moneyDoll", "recommendation", "medkit", "ration", "goliathHelmet",
    "arcaneArray", "raidGrenade", "piggyBank", "multiSupplement", "deposit", "unretreatShield",
    "pager", "buzzer", "camo", "shieldDrone", "m3Armor", "lethaniaDrum",
    "promoTicket", "beak", "beacon", "mimic", "doctorProjection", "pegasusHelmet", "hrRecord",
    "unretreatField", "riotGas", "dice", "hrDoc", "shapeshifter", "guardSystem"
  ];

  for (const item of equipment) {
    if (item.id === "shapeshifter") item.omittedReason = "额外盟约需手动勾选对应盟约";
    else if (PASSIVE_IDS.includes(item.id)) item.omittedReason = "不影响单次 DPH/DPS";
  }

  // 一行 = 一个“来源 → 乘区”的效果分配；公式为字符串表达式（见 src/data/expr.js）。
  const effects = [
    { id: "hammer_attack", owner: "hammer", zone: "attackPercent", source: "维式重锤", value: "advanced ? 25 : 15" },
    { id: "solvent_attack", owner: "solvent", zone: "attackPercent", source: "源石溶剂", value: "advanced ? 60 : 40" },
    {
      id: "trembleHammer_attack", owner: "trembleHammer", zone: "attackPercent", source: "战栗维式重锤", value: "advanced ? 35 : 20",
      assumption: "战栗维式重锤：10% 概率战栗 2 秒，未自动联动目标战栗状态"
    },
    {
      id: "turboGlove_speed", owner: "turboGlove", zone: "attackSpeed", source: "灵巧涡轮手套（满层）", value: "advanced ? 60 : 40",
      assumption: "灵巧涡轮手套按叠满 20 层计"
    },
    { id: "siracusaSuit_speed", owner: "siracusaSuit", zone: "attackSpeed", source: "叙拉古正装", value: "advanced ? 25 : 15" },
    { id: "scope_mult", owner: "scope", zone: "damageMultiplier", source: "精准狙击镜", when: "distance > 3", value: "advanced ? 1.5 : 1.3" },
    { id: "scope_near", owner: "scope", zone: "assumption", when: "distance <= 3", value: "精准狙击镜：目标距离不超过 3 格，未生效" },
    {
      id: "yanKnife_attack", owner: "yanKnife", zone: "attackPercent", source: "炎国短刀（满 10 层）", value: "advanced ? 80 : 50",
      assumption: "炎国短刀按开启技能叠满 10 层计"
    },
    { id: "agorBlade_attack", owner: "agorBlade", zone: "attackPercent", source: "阿戈尔重刃", value: "advanced ? 60 : 40" },
    { id: "agorBlade_speed", owner: "agorBlade", zone: "attackSpeed", source: "阿戈尔重刃", value: "-10" },
    { id: "solidHammer_attack", owner: "solidHammer", zone: "attackPercent", source: "坚固维式重锤", value: "advanced ? 45 : 25" },
    { id: "fastHammer_attack", owner: "fastHammer", zone: "attackPercent", source: "加速维式重锤", value: "advanced ? 45 : 25" },
    { id: "fastHammer_speed", owner: "fastHammer", zone: "attackSpeed", source: "加速维式重锤", value: "30" },
    {
      id: "ursusBreather_attack", owner: "ursusBreather", zone: "attackPercent", source: "乌萨斯呼吸器（满层）", value: "advanced ? 90 : 40",
      assumption: "乌萨斯呼吸器按再部署叠满计"
    },
    {
      id: "boneKnife_extra", owner: "boneKnife", zone: "extraDamage", source: "伊比利亚骨刺刀", damageType: "arts",
      multiplier: "25", hits: "advanced ? 2 : 1", cadence: "perHit", note: "仅由非附加伤害触发，不吃技能倍率"
    },
    {
      id: "kazimierzFlag_mult", owner: "kazimierzFlag", zone: "damageMultiplier", source: "卡西米尔竞技旗", value: "advanced ? 1.6 : 1.35",
      assumption: "卡西米尔竞技旗按部署后 15 秒内满值计"
    },
    { id: "burnHammer_attack", owner: "burnHammer", zone: "attackPercent", source: "灼燃维式重锤", value: "advanced ? 50 : 30" },
    { id: "kjeragIce_note", owner: "kjeragIce", zone: "assumption", value: "谢拉格不融冰：概率寒冷可触发谢拉格寒冷/冻结倍率" },
    {
      id: "watch_interval", owner: "watch", zone: "intervalMultiplier", source: "可靠怀表（技能期攻速 ×0.75）",
      displayValue: "技能期攻速 ×0.75", value: "0.75"
    },
    { id: "baton_mult", owner: "baton", zone: "damageMultiplier", source: "驱逐者警棍", when: "target.abnormal", value: "1.3" },
    { id: "riotGear_mult", owner: "riotGear", zone: "damageMultiplier", source: "驱逐者防暴装备", when: "target.abnormal", value: "1.3" },
    {
      id: "crossbow_scale", owner: "crossbow", zone: "attackScale", value: "1.09",
      assumption: "动能单手弩：30% 概率该次攻击力倍率 ×1.30，按期望 ×1.09 计入攻击力倍率乘区"
    },
    { id: "dualArm_attack", owner: "dualArm", zone: "attackPercent", source: "双模机械臂", value: "advanced ? 50 : 30" },
    { id: "dualArm_weakpoint", owner: "dualArm", zone: "weakpoint" },
    { id: "electricHammer_attack", owner: "electricHammer", zone: "attackPercent", source: "电流维式重锤", value: "advanced ? 50 : 30" },
    {
      id: "electricHammer_pen", owner: "electricHammer", zone: "percentPenetration", when: "target.paralyzed",
      targets: ["physical", "arts"], value: "30"
    },
    {
      id: "mercenaryTag_attack", owner: "mercenaryTag", zone: "attackPercent", source: "佣兵名牌",
      value: "(advanced ? 12 : 6) * min(allianceCount, 8)"
    },
    {
      id: "bottledReaction_mult", owner: "bottledReaction", zone: "damageMultiplier", source: "瓶装烈性反应",
      when: "target.elementalBurst", value: "advanced ? 1.5 : 1.3"
    },
    { id: "pegasusSpear_attack", owner: "pegasusSpear", zone: "attackPercent", source: "天马之枪", value: "50" },
    {
      id: "kineticAccelerator_speed", owner: "kineticAccelerator", zone: "attackSpeed", source: "动能加速器（满 60 层）", value: "120",
      assumption: "动能加速器按叠满 60 层计"
    },
    { id: "heart_attack", owner: "heart", zone: "attackPercent", source: "汲取者之心", value: "30" },
    { id: "heart_speed", owner: "heart", zone: "attackSpeed", source: "汲取者之心", value: "30" },
    {
      id: "ultimateHammer_attack", owner: "ultimateHammer", zone: "attackPercent", source: "终极维式重锤",
      value: "20 * max(0, ultimateHammers)",
      assumption: "终极维式重锤：场上其他特殊维式重锤 {ultimateHammers} 种（特殊效果未自动并入）"
    },
    { id: "assaultCrossbow_scale", owner: "assaultCrossbow", zone: "attackScale", value: "1.09" },
    { id: "assaultCrossbow_speed", owner: "assaultCrossbow", zone: "attackSpeed", source: "动能轰击弩（满 60 层）", value: "120" },
    {
      id: "assaultCrossbow_splash", owner: "assaultCrossbow", zone: "extraDamage", source: "动能轰击弩·满层溅射期望",
      damageType: "physical", multiplier: "100", probability: "0.3", cadence: "perAttack",
      note: "攻速叠满后每次攻击 30% 概率 100% 攻击力范围物伤"
    },
    {
      id: "assaultCrossbow_note", owner: "assaultCrossbow", zone: "assumption",
      value: "动能轰击弩：攻击力倍率按 30% 概率 ×1.30 的期望 ×1.09 计；溅射按命中当前目标计"
    },
    { id: "devourerScythe_attack", owner: "devourerScythe", zone: "attackPercent", source: "汲取者之镰", value: "30" },
    { id: "devourerScythe_speed", owner: "devourerScythe", zone: "attackSpeed", source: "汲取者之镰", value: "30" },
    { id: "devourerScythe_skill_attack", owner: "devourerScythe", zone: "attackPercent", state: "skill", value: "30" },
    { id: "devourerScythe_skill_speed", owner: "devourerScythe", zone: "attackSpeed", state: "skill", value: "30" },
    { id: "devourerScythe_note", owner: "devourerScythe", zone: "assumption", value: "汲取者之镰：技能期间攻击力 +30%、攻速 +30% 翻倍" },
    { id: "pegasusGlory_attack", owner: "pegasusGlory", zone: "attackPercent", source: "天马之耀", value: "50" },
    {
      id: "pegasusGlory_extra", owner: "pegasusGlory", zone: "extraDamage", source: "天马之耀·额外真伤", damageType: "true",
      multiplier: "30", cadence: "perHit", note: "仅由非附加伤害触发"
    }
  ];

  return { equipment, PASSIVE_IDS, effects };
});
