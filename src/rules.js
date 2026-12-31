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
    formulas: "https://prts.wiki/w/基本公式"
  };

  const alliances = [
    {
      id: "none",
      name: "不选择盟约",
      group: "基础",
      status: "implemented",
      effects: []
    },
    {
      id: "arcane",
      name: "奥术",
      group: "输出",
      status: "implemented",
      conditions: [{ id: "layers", label: "奥术层数", type: "number", min: 0, max: 99, default: 0 }],
      description: "按层数为符合条件的非附加伤害事件添加法术伤害。",
      source: SOURCES.alliances
    },
    {
      id: "iberia",
      name: "伊比利亚",
      group: "输出",
      status: "implemented",
      conditions: [{ id: "tier", label: "骨刺刀品质", type: "select", options: ["基础", "进阶"], default: "基础" }],
      description: "骨刺刀对符合条件的非附加伤害事件添加法术伤害。",
      source: SOURCES.equipment
    },
    {
      id: "victoria",
      name: "维多利亚",
      group: "输出",
      status: "listed",
      description: "基础伤害提升已登记，具体版本数值需逐条核对后启用；六人逐件装备加攻不计入。",
      source: SOURCES.alliances
    },
    {
      id: "sherang",
      name: "谢拉格",
      group: "输出",
      status: "listed",
      conditions: [{ id: "targetFrozen", label: "目标寒冷/冻结", type: "checkbox", default: false }],
      description: "目标状态相关输出效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    },
    {
      id: "kazimierz",
      name: "卡西米尔",
      group: "输出",
      status: "listed",
      conditions: [{ id: "deployedCount", label: "有效部署数量", type: "number", min: 0, max: 12, default: 0 }],
      description: "部署数量和额外真实伤害相关效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    },
    {
      id: "leithanien",
      name: "莱塔尼亚",
      group: "输出",
      status: "listed",
      description: "攻速和法术相关效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    },
    {
      id: "precision",
      name: "精准",
      group: "输出",
      status: "listed",
      description: "远程伤害、穿透和目标条件效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    },
    {
      id: "solo",
      name: "独行",
      group: "输出",
      status: "listed",
      description: "独行相关攻击力效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    },
    {
      id: "skill",
      name: "绝技",
      group: "输出",
      status: "listed",
      description: "技能期间相关输出效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    },
    {
      id: "laterano",
      name: "拉特兰",
      group: "输出",
      status: "listed",
      description: "额外弹道相关效果已登记，尚未启用未核实数值。",
      source: SOURCES.alliances
    }
  ];

  const equipment = [
    {
      id: "none",
      name: "不装备",
      tier: "none",
      status: "implemented",
      effects: []
    },
    {
      id: "iberia-bone-knife",
      name: "伊比利亚骨刺刀",
      tier: "基础",
      status: "implemented",
      description: "每个符合条件的非附加伤害事件添加一段 25% 自身攻击力的法术伤害。",
      source: SOURCES.equipment
    },
    {
      id: "iberia-bone-knife-advanced",
      name: "伊比利亚骨刺刀",
      tier: "进阶",
      status: "implemented",
      description: "每个符合条件的非附加伤害事件添加两段 25% 自身攻击力的法术伤害。",
      source: SOURCES.equipment
    },
    {
      id: "victoria-heavy-hammer",
      name: "维式重锤",
      tier: "基础",
      status: "listed",
      description: "攻击力和攻速效果已登记，数值待核对后启用。",
      source: SOURCES.equipment
    },
    {
      id: "victoria-heavy-hammer-advanced",
      name: "加速维式重锤",
      tier: "进阶",
      status: "listed",
      description: "攻击力和攻速效果已登记，数值待核对后启用。",
      source: SOURCES.equipment
    },
    {
      id: "agor-heavy-blade",
      name: "阿戈尔重刃",
      tier: "基础",
      status: "listed",
      description: "攻击力和攻速效果已登记，数值待核对后启用。",
      source: SOURCES.equipment
    },
    {
      id: "laser-emitter",
      name: "激光发射器",
      tier: "基础",
      status: "listed",
      description: "法术抗性穿透效果已登记，数值待核对后启用。",
      source: SOURCES.equipment
    },
    {
      id: "precision-scope",
      name: "精准狙击镜",
      tier: "基础",
      status: "listed",
      description: "远距离伤害效果已登记，数值待核对后启用。",
      source: SOURCES.equipment
    },
    {
      id: "cavalry-power",
      name: "铳骑之威",
      tier: "基础",
      status: "listed",
      description: "额外物理弹效果已登记，数值待核对后启用。",
      source: SOURCES.equipment
    }
  ];

  function emptyEffects() {
    return {
      modifiers: {
        attackFlat: 0,
        attackPercent: 0,
        finalDamagePercent: 0,
        attackSpeedPercent: 0,
        attackMultipliers: [],
        damageMultipliers: [],
        fixedPenetration: {},
        percentPenetration: {}
      },
      extraDamage: [],
      assumptions: [],
      omittedEffects: []
    };
  }

  function addOmitted(result, item) {
    result.omittedEffects.push(`${item.name}：${item.description || "该效果尚未实现"}`);
  }

  function applyAlliance(result, alliance, conditions) {
    if (!alliance || alliance.id === "none") {
      return;
    }
    if (alliance.id === "arcane") {
      const layers = Number(conditions[`${alliance.id}.layers`] || 0);
      result.extraDamage.push({
        source: "奥术附加法术伤害",
        damageType: "arts",
        base: "finalAttack",
        multiplier: 20 + 0.4 * layers,
        probability: 1,
        triggerUnit: "perHit",
        usesSkillMultiplier: false
      });
      result.assumptions.push(`奥术层数 = ${layers}`);
      return;
    }
    addOmitted(result, alliance);
  }

  function applyEquipment(result, item, conditions) {
    if (!item || item.id === "none") {
      return;
    }
    if (item.id === "iberia-bone-knife" || item.id === "iberia-bone-knife-advanced") {
      result.extraDamage.push({
        source: item.name + item.tier,
        damageType: "arts",
        base: "finalAttack",
        multiplier: 25,
        probability: 1,
        hits: item.tier === "进阶" ? 2 : 1,
        triggerUnit: "perHit",
        usesSkillMultiplier: false
      });
      result.assumptions.push(`${item.name}品质 = ${item.tier}`);
      return;
    }
    addOmitted(result, item);
  }

  function getActiveEffects(selection = {}) {
    const result = emptyEffects();
    const conditions = selection.conditions || {};
    const selectedAlliances = selection.alliances || [];
    const selectedEquipment = selection.equipment || [];

    selectedAlliances
      .map((id) => alliances.find((item) => item.id === id))
      .filter(Boolean)
      .forEach((item) => applyAlliance(result, item, conditions));

    selectedEquipment
      .map((id) => equipment.find((item) => item.id === id))
      .filter(Boolean)
      .forEach((item) => applyEquipment(result, item, conditions));

    return result;
  }

  return {
    DATA_VERSION,
    SOURCES,
    alliances,
    equipment,
    getActiveEffects
  };
});
