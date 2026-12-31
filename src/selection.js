(function (root, factory) {
  const isNode = typeof module !== "undefined" && module.exports;
  const api = factory(isNode ? require("./data/alliances.js") : root.GarrisonAllianceData);
  if (isNode) {
    module.exports = api;
  }
  root.GarrisonSelection = api;
})(typeof window !== "undefined" ? window : globalThis, function (allianceData) {
  const DEFAULT_OPERATOR = { bonds: [], transferSlots: 1 };
  const byId = Object.fromEntries(allianceData.alliances.map((item) => [item.id, item]));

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

  function transferSlots(operator) {
    const value = Number(operator && operator.transferSlots);
    return Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 1;
  }

  function transferSelected(selected, operator) {
    return (selected || []).filter((id) => byId[id] && !isNative(id, operator) && !isFree(id, operator));
  }

  // 自带盟约始终保留；转职盟约按选择顺序保留最近的 transferSlots 个；免转职盟约不占名额。
  function normalize(selected, operator) {
    const native = bondsOf(operator);
    const clean = [];
    for (const id of [...native, ...(selected || [])]) {
      if (byId[id] && !clean.includes(id)) clean.push(id);
    }
    const limit = transferSlots(operator);
    const transfers = clean.filter((id) => !native.includes(id) && !isFree(id, operator));
    if (transfers.length <= limit) return clean;
    const keep = new Set(transfers.slice(transfers.length - limit));
    return clean.filter((id) => native.includes(id) || isFree(id, operator) || keep.has(id));
  }

  function toggle(selected, id, checked, operator) {
    if (!byId[id] || isNative(id, operator)) return normalize(selected, operator);
    const next = [...(selected || [])];
    if (checked) {
      if (!next.includes(id)) next.push(id);
    } else {
      return normalize(next.filter((item) => item !== id), operator);
    }
    return normalize(next, operator);
  }

  function switchOperator(selected, oldOperator, newOperator) {
    const oldNative = new Set(bondsOf(oldOperator));
    const carried = (selected || []).filter((id) => !oldNative.has(id));
    return normalize([...bondsOf(newOperator), ...carried], newOperator);
  }

  return { DEFAULT_OPERATOR, isNative, isRanged, acquireOf, isFree, transferSlots, transferSelected, normalize, toggle, switchOperator };
});
