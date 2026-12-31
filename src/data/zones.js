(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonZones = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  const ZONES = [
    { key: "baseAttackMul", label: "基础攻击力乘算", description: "局外练度符文：直接乘干员原始白值（进战斗前）" },
    { key: "baseAttackFlat", label: "基础攻击力平加", description: "加在基础攻击力括号内（玛恩纳类）" },
    { key: "attackPercent", label: "攻击力加成%（加算组）", description: "所有“攻击力 +X%”相加后乘基础攻击力" },
    { key: "additionalAttack", label: "附加攻击力（最终加算）", description: "在攻击力%之后、倍率之前加进括号内（阿戈尔吞噬/鼓舞）" },
    { key: "attackScale", label: "攻击力倍率（抗性前独立乘算）", description: "技能倍率、天赋“攻击力提升至”、动能弩等" },
    { key: "fixedPenetration", label: "固定穿透", description: "先扣目标防御/法抗/元素抗的固定值" },
    { key: "percentPenetration", label: "百分比无视/穿透", description: "百分比无视防御/法抗/元素抗" },
    { key: "resistanceReduction", label: "抗性削减", description: "从目标防御/法抗中扣除的数值（奥术叠层）" },
    { key: "damageMultiplier", label: "造成的伤害提高（抗性后独立乘算）", description: "谢拉格、维多利亚、协防、精准狙击镜、竞技旗、驱逐者、瓶装反应等" },
    { key: "skillDamageMultiplier", label: "技能期伤害提高", description: "仅技能状态生效的独立伤害提高" },
    { key: "attackSpeed", label: "攻击速度（加算）", description: "直接加到攻速值上（再按 clamp 20–600 计算间隔）" },
    { key: "intervalMultiplier", label: "间隔/攻速倍率", description: "直接乘间隔或技能期攻速（可靠怀表类）" },
    { key: "extraDamage", label: "额外/周期伤害（独立体系）", description: "不吃技能倍率，按每次伤害/每次攻击/每秒结算" },
    { key: "weakpoint", label: "弱点伤害", description: "物理/法术理论伤害取高" },
    { key: "omitted", label: "未计入（非伤害）", description: "经济、生存、回转等，不参与 DPH/DPS" },
    { key: "assumption", label: "计算假设（非乘区）", description: "仅用于输出假设说明" }
  ];

  const ZONE_KEYS = ZONES.map((item) => item.key);

  function get(key) {
    return ZONES.find((item) => item.key === key) || null;
  }

  function has(key) {
    return ZONE_KEYS.includes(key);
  }

  return { ZONES, ZONE_KEYS, get, has };
});
