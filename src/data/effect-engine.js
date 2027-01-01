(function (root, factory) {
  const expr = typeof module !== "undefined" && module.exports ? require("./expr.js") : root.GarrisonExpr;
  const api = factory(expr);
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  root.GarrisonEffectEngine = api;
})(typeof window !== "undefined" ? window : globalThis, function (expr) {
  const EXTRA_NUMERIC_FIELDS = ["flatValue", "multiplier", "probability", "hits", "stacks"];
  const EXTRA_FIELDS = [
    "source", "damageType", "base", "flatValue", "multiplier", "probability", "hits", "stacks",
    "cadence", "skillOnly", "normalOnly", "useDamageMultipliers", "direct", "includeDirect", "note"
  ];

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

  function conditionReader(conditions) {
    const source = conditions || {};
    return {
      raw: (key, fallback) => (source[key] === undefined ? fallback : source[key]),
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

  function indexByOwner(rows) {
    const index = new Map();
    for (const row of rows || []) {
      if (!index.has(row.owner)) index.set(row.owner, []);
      index.get(row.owner).push(row);
    }
    return index;
  }

  function statesOf(row) {
    if (row.state === "normal") return ["normal"];
    if (row.state === "skill") return ["skill"];
    return ["normal", "skill"];
  }

  function toNumber(value, ctx) {
    return typeof value === "number" ? value : Number(expr.evaluate(value, ctx));
  }

  function applyRow(res, row, ctx) {
    const hasWhen = row.when !== undefined && row.when !== null && row.when !== "";
    if (hasWhen && !expr.evaluate(row.when, ctx)) return;

    if (row.zone === "assumption") {
      res.assumptions.push(expr.interpolate(row.value, ctx));
      return;
    }
    if (row.zone === "omitted") {
      res.omittedEffects.push(`${row.source}：${row.reason}`);
      return;
    }

    if (row.zone === "extraDamage") {
      const part = { enabled: true, probability: 1 };
      for (const field of EXTRA_FIELDS) {
        if (row[field] === undefined) continue;
        part[field] = EXTRA_NUMERIC_FIELDS.includes(field) ? toNumber(row[field], ctx) : row[field];
      }
      res.extraDamage.push(part);
      return;
    }

    if (row.zone === "weakpoint") {
      for (const state of statesOf(row)) res.modifiers.weakpoint[state] = true;
      return;
    }

    if (row.value === undefined) return;
    const value = toNumber(row.value, ctx);
    const source = row.source || "";

    switch (row.zone) {
      case "baseAttackMul":
        // 局外练度符文：由 baseStats 乘干员白值，不进入战斗内修饰器
        break;
      case "attackPercent":
        if (row.state === "normal" || row.state === "skill") {
          res.stateModifiers[row.state].attackPercent += value;
        } else if (value) {
          res.modifiers.attackPercent += value;
          res.attackSources.push({ source, value });
        }
        break;
      case "additionalAttack":
        if (value) {
          res.modifiers.additionalAttack += value;
          res.additionalSources.push({ source, value });
        }
        break;
      case "attackSpeed":
        if (row.state === "normal" || row.state === "skill") {
          res.stateModifiers[row.state].attackSpeed += value;
        } else if (value) {
          res.modifiers.attackSpeed += value;
          res.speedSources.push({ source, value });
        }
        break;
      case "damageMultiplier":
        if (value && value !== 1) {
          res.modifiers.damageMultipliers.push({ source, value });
          res.damageMultiplierSources.push({ source, value });
        }
        break;
      case "skillDamageMultiplier":
        if (value && value !== 1) {
          res.modifiers.skillDamageMultipliers.push({ source, value });
        }
        break;
      case "attackScale":
        for (const state of statesOf(row)) res.modifiers.attackScale[state] *= value;
        break;
      case "fixedPenetration":
      case "percentPenetration":
      case "resistanceReduction": {
        const targets = row.targets || (row.target ? [row.target] : ["physical"]);
        for (const target of targets) res.modifiers[row.zone][target] += value;
        break;
      }
      case "intervalMultiplier":
        res.modifiers.attackSpeedSkillMultiplier *= value;
        res.speedSources.push({ source, value: row.displayValue !== undefined ? row.displayValue : value });
        break;
      default:
        throw new Error(`未知乘区：${row.zone}（${row.id}）`);
    }

    if (row.assumption) {
      res.assumptions.push(expr.interpolate(row.assumption, { ...ctx, value }));
    }
  }

  function applyRows(res, rows, ctx) {
    for (const row of rows || []) applyRow(res, row, ctx);
    return res;
  }

  return { emptyEffects, conditionReader, indexByOwner, applyRows };
});
