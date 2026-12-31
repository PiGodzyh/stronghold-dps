(function (root, factory) {
  const isNode = typeof module !== "undefined" && module.exports;
  const api = factory(
    isNode ? require("./data/expr.js") : root.GarrisonExpr,
    isNode ? require("./data/zones.js") : root.GarrisonZones,
    isNode ? require("./data/effect-engine.js") : root.GarrisonEffectEngine,
    isNode ? require("./data/alliances.js") : root.GarrisonAllianceData,
    isNode ? require("./data/equipment.js") : root.GarrisonEquipmentData,
    isNode ? require("./data/operators.js") : root.GarrisonOperatorData
  );
  if (isNode) {
    module.exports = api;
  }
  root.GarrisonRules = api;
})(typeof window !== "undefined" ? window : globalThis, function (expr, zones, engine, allianceData, equipmentData, operatorData) {
  const DATA_VERSION = "规程·序列Ⅰ / 1.0.2";
  const SOURCES = {
    alliances: "https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/盟约报告",
    equipment: "https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/装备数据库",
    formulas: "https://prts.wiki/w/基本公式",
    help: "https://prts.wiki/w/卫戍协议/帮助v2"
  };

  const alliances = allianceData.alliances;
  const equipment = equipmentData.equipment;
  const teamEffects = allianceData.teamEffects || [];
  const operatorTraits = operatorData.traits || [];
  const effects = [...allianceData.effects, ...equipmentData.effects, ...operatorData.traitEffects];
  const effectsByOwner = engine.indexByOwner(effects);
  const allianceById = Object.fromEntries(alliances.map((item) => [item.id, item]));
  const equipmentById = Object.fromEntries(equipment.map((item) => [item.id, item]));
  const teamEffectById = Object.fromEntries(teamEffects.map((item) => [item.id, item]));
  const traitById = Object.fromEntries(operatorTraits.map((item) => [item.id, item]));

  function normalizeTarget(targetStates) {
    const source = targetStates || {};
    return {
      frozen: Boolean(source.frozen),
      paralyzed: Boolean(source.paralyzed),
      abnormal: Boolean(source.abnormal),
      elementalBurst: Boolean(source.elementalBurst),
      blocked: source.blocked !== false
    };
  }

  function allianceContext(id, selection, equipmentList, selectedAlliances) {
    const read = engine.conditionReader(selection.conditions);
    return {
      layers: Math.max(0, read.num(`${id}.layers`, 0)),
      six: read.bool(`${id}.six`, false),
      three: read.bool(`${id}.three`, false),
      deployed: Math.max(0, read.num(`${id}.deployed`, 0)),
      maxed: read.bool(`${id}.maxed`, false),
      devouredAttack: read.num(`${id}.devouredAttack`, 0),
      shredStacks: read.num(`${id}.shredStacks`, 0),
      ranged: read.bool(`${id}.ranged`, true),
      equipCount: equipmentList.length,
      advancedCount: equipmentList.filter((item) => item.tier === "advanced").length,
      allianceCount: selectedAlliances.length,
      distance: Number(selection.targetDistance || 0),
      isRanged: Boolean(selection.operator?.isRanged),
      target: normalizeTarget(selection.targetStates)
    };
  }

  function equipmentContext(tier, selection, equipmentList, selectedAlliances) {
    const read = engine.conditionReader(selection.conditions);
    return {
      advanced: tier === "advanced",
      equipCount: equipmentList.length,
      advancedCount: equipmentList.filter((item) => item.tier === "advanced").length,
      allianceCount: selectedAlliances.length,
      distance: Number(selection.targetDistance || 0),
      isRanged: Boolean(selection.operator?.isRanged),
      ultimateHammers: Math.max(0, read.num("equip.ultimateHammers", 0)),
      target: normalizeTarget(selection.targetStates)
    };
  }

  function getActiveEffects(selection = {}) {
    const res = engine.emptyEffects();
    const selectedAlliances = (selection.alliances || []).filter((id) => id && id !== "none");
    const equipmentList = (selection.equipment || []).filter((item) => item && item.id && item.id !== "none");

    for (const id of selectedAlliances) {
      const owner = allianceById[id];
      if (!owner) continue;
      if (owner.omittedReason) res.omittedEffects.push(`${owner.name}：${owner.omittedReason}`);
      engine.applyRows(res, effectsByOwner.get(id), allianceContext(id, selection, equipmentList, selectedAlliances));
    }

    for (const item of equipmentList) {
      const owner = equipmentById[item.id];
      if (!owner) continue;
      if (owner.omittedReason) res.omittedEffects.push(`${owner.name}：${owner.omittedReason}`);
      engine.applyRows(res, effectsByOwner.get(item.id), equipmentContext(item.tier, selection, equipmentList, selectedAlliances));
    }

    const effectContext = { target: normalizeTarget(selection.targetStates) };
    for (const id of selection.teamEffects || []) {
      if (!teamEffectById[id]) continue;
      engine.applyRows(res, effectsByOwner.get(id), effectContext);
    }
    for (const id of selection.operatorTraits || []) {
      if (!traitById[id]) continue;
      engine.applyRows(res, effectsByOwner.get(id), effectContext);
    }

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
    teamEffects,
    operatorTraits,
    effects,
    zones: zones.ZONES,
    getActiveEffects,
    findEquipment,
    findAlliance
  };
});
