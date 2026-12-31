(function (root, factory) {
  const isNode = typeof module !== "undefined" && module.exports;
  const api = factory(
    isNode ? require("./data/alliances.js") : root.GarrisonAllianceData,
    isNode ? require("./data/equipment.js") : root.GarrisonEquipmentData
  );
  if (isNode) {
    module.exports = api;
  }
  root.GarrisonSelection = api;
})(typeof window !== "undefined" ? window : globalThis, function (allianceData, equipmentData) {
  const DEFAULT_OPERATOR = { bonds: [], transferSlots: 1, position: "地面" };
  const byId = Object.fromEntries(allianceData.alliances.map((item) => [item.id, item]));
  const equipmentById = Object.fromEntries(((equipmentData && equipmentData.equipment) || []).map((item) => [item.id, item]));
  const catalystId = allianceData.transferCatalystId || "shapeshifter";
  const transferMap = allianceData.transferMap || [];

  function bondsOf(operator) {
    return (operator && operator.bonds) || [];
  }

  function isNative(id, operator) {
    return bondsOf(operator).includes(id);
  }

  function isRanged(operator) {
    return Boolean(operator) && operator.position === "高台";
  }

  // acquire: "transfer" | "free" | "ranged"（ranged：高台免转职，地面需要转职）
  function acquireOf(id, operator) {
    const item = byId[id];
    if (!item) return null;
    if (item.acquire === "ranged") return isRanged(operator) ? "free" : "transfer";
    return item.acquire;
  }

  function isFree(id, operator) {
    return acquireOf(id, operator) === "free";
  }

  function freeAlliances(operator) {
    return allianceData.alliances.filter((item) => isFree(item.id, operator));
  }

  function transferSlots(operator) {
    const value = Number(operator && operator.transferSlots);
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 1;
  }

  function equipmentList(equipment) {
    return (equipment || []).filter((item) => item && item.id && item.id !== "none");
  }

  function equipmentName(id) {
    return (equipmentById[id] && equipmentById[id].name) || id;
  }

  function mappedAlliance(equipmentId) {
    const row = transferMap.find((item) => item.equipment === equipmentId);
    return row ? row.alliance : null;
  }

  // 转职必须同时装备“变形同构体”和映射表里的搭配装备；每个转职盟约占 1 个 transferSlots 名额。
  function deriveTransfers(equipment, operator) {
    const items = equipmentList(equipment);
    const hasCatalyst = items.some((item) => item.id === catalystId);
    const partners = items
      .filter((item) => item.id !== catalystId)
      .map((item) => ({ item, alliance: mappedAlliance(item.id) }))
      .filter((entry) => entry.alliance && byId[entry.alliance]);
    const ids = [];
    const sources = {};
    const notes = [];

    if (!hasCatalyst) {
      for (const { item, alliance } of partners) {
        if (isNative(alliance, operator)) continue;
        notes.push(`${equipmentName(item.id)}：需与${equipmentName(catalystId)}同时装备才能获得【${byId[alliance].name}】盟约（当前未生效）`);
      }
      return { ids, sources, notes };
    }

    const limit = transferSlots(operator);
    const seen = new Set();
    for (const { item, alliance } of partners) {
      const target = byId[alliance];
      if (isNative(alliance, operator)) {
        notes.push(`${equipmentName(item.id)} + ${equipmentName(catalystId)}：对应【${target.name}】盟约已由干员自带，不重复计入`);
        continue;
      }
      if (seen.has(alliance)) continue;
      seen.add(alliance);
      if (ids.length >= limit) {
        notes.push(`${equipmentName(item.id)} + ${equipmentName(catalystId)}：转职名额已满（${limit} 个），【${target.name}】未计入`);
        continue;
      }
      ids.push(alliance);
      sources[alliance] = item.id;
    }
    if (!partners.length) {
      notes.push(`${equipmentName(catalystId)}：未搭配可转职装备，未获得额外盟约`);
    }
    return { ids, sources, notes };
  }

  function normalizeFree(selected, operator) {
    const allowed = new Set(freeAlliances(operator).map((item) => item.id));
    const clean = [];
    for (const id of selected || []) {
      if (allowed.has(id) && !clean.includes(id)) clean.push(id);
    }
    return clean;
  }

  function activeAlliances(operator, equipment, freeSelected) {
    const out = [];
    const ids = [
      ...bondsOf(operator).filter((id) => byId[id]),
      ...deriveTransfers(equipment, operator).ids,
      ...normalizeFree(freeSelected, operator)
    ];
    for (const id of ids) {
      if (byId[id] && !out.includes(id)) out.push(id);
    }
    return out;
  }

  function toggleFree(selected, id, checked, operator) {
    const allowed = new Set(freeAlliances(operator).map((item) => item.id));
    const next = (selected || []).filter((item) => allowed.has(item));
    if (!allowed.has(id)) return normalizeFree(next, operator);
    if (checked) {
      if (!next.includes(id)) next.push(id);
    } else {
      return normalizeFree(next.filter((item) => item !== id), operator);
    }
    return normalizeFree(next, operator);
  }

  return {
    DEFAULT_OPERATOR,
    transferCatalystId: catalystId,
    isNative,
    isRanged,
    acquireOf,
    isFree,
    freeAlliances,
    transferSlots,
    deriveTransfers,
    normalizeFree,
    activeAlliances,
    toggleFree
  };
});
