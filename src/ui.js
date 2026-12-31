(function (root) {
  const calculator = root.GarrisonCalculator;
  const rules = root.GarrisonRules;
  const app = document.getElementById("app");
  const numberFormat = new Intl.NumberFormat("zh-CN", {
    maximumFractionDigits: 2
  });

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function format(value) {
    return value === null || value === undefined || Number.isNaN(value)
      ? "—"
      : numberFormat.format(value);
  }

  function field(label, name, value, options = {}) {
    const type = options.type || "number";
    const step = options.step || "any";
    const min = options.min === undefined ? "" : ` min="${options.min}"`;
    const max = options.max === undefined ? "" : ` max="${options.max}"`;
    const wide = options.wide ? " field--wide" : "";
    const placeholder = options.placeholder ? ` placeholder="${escapeHtml(options.placeholder)}"` : "";
    const disabled = options.disabled ? " disabled" : "";
    return `
      <div class="field${wide}">
        <label for="${name}">${escapeHtml(label)}</label>
        <input id="${name}" name="${name}" type="${type}" step="${step}" value="${escapeHtml(value ?? "")}"${min}${max}${placeholder}${disabled}>
      </div>`;
  }

  function selectField(label, name, options, value, wide = false) {
    return `
      <div class="field${wide ? " field--wide" : ""}">
        <label for="${name}">${escapeHtml(label)}</label>
        <select id="${name}" name="${name}">
          ${options.map((option) => `
            <option value="${escapeHtml(option.value)}"${option.value === value ? " selected" : ""}>${escapeHtml(option.label)}</option>
          `).join("")}
        </select>
      </div>`;
  }

  function allianceOptions() {
    return rules.alliances
      .filter((item) => item.id !== "none")
      .map((item) => `
        <label class="check-row">
          <input type="checkbox" name="alliance" value="${escapeHtml(item.id)}">
          <span class="check-copy">
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(item.status === "implemented" ? item.description : item.description || "输出效果已登记")}</small>
          </span>
        </label>
      `).join("");
  }

  function equipmentOptions(selected = "none") {
    return rules.equipment.map((item) => `
      <option value="${escapeHtml(item.id)}"${item.id === selected ? " selected" : ""}>
        ${escapeHtml(item.name)}${item.tier === "none" ? "" : ` · ${escapeHtml(item.tier)}`}
      </option>
    `).join("");
  }

  function renderShell() {
    app.className = "";
    app.innerHTML = `
      <form id="calculator-form">
        <div class="layout">
          <div class="column">
            <section class="panel">
              <p class="section-kicker">01 / OPERATOR</p>
              <h2>干员与技能</h2>
              <div class="field-grid">
                ${field("干员名称（可选）", "operatorName", "", { type: "text", placeholder: "例如：某干员", wide: true })}
                ${field("基础攻击力", "baseAttack", 100, { min: 0 })}
                ${field("平A攻击间隔（秒）", "normalInterval", 1, { min: 0.01 })}
                ${field("技能攻击力加成（%）", "skillAttackBonus", 0, { min: 0 })}
                ${field("技能攻击倍率（%）", "skillAttackMultiplier", 100, { min: 0 })}
                ${field("技能攻击间隔（秒）", "skillInterval", 1, { min: 0.01 })}
                ${field("技能持续时间（秒，可选）", "skillDuration", "", { min: 0.01 })}
                ${field("技能实际攻击次数（可选）", "skillAttackCount", "", { min: 1, step: 1 })}
                ${field("平A命中段数", "normalHits", 1, { min: 1, step: 1 })}
                ${field("技能命中段数", "skillHits", 1, { min: 1, step: 1 })}
                ${selectField("平A伤害类型", "normalDamageType", damageTypeOptions(), "physical")}
                ${selectField("技能伤害类型", "skillDamageType", damageTypeOptions(), "physical")}
              </div>
              <p class="footer-note">技能实际攻击次数与持续时间同时填写时，优先用窗口平均 DPS；否则使用攻击间隔计算稳态 DPS。</p>
            </section>

            <section class="panel">
              <p class="section-kicker">02 / TARGET</p>
              <h2>目标属性</h2>
              <div class="field-grid">
                ${field("目标防御力", "defense", 0, { min: 0 })}
                ${field("目标法术抗性（%）", "artsResistance", 0, { min: 0 })}
                ${field("目标元素抗性（%）", "elementalResistance", 0, { min: 0 })}
                ${field("目标距离（格，可选）", "targetDistance", "", { min: 0 })}
              </div>
            </section>

            <section class="panel">
              <p class="section-kicker">03 / ADVANCED</p>
              <h2>其他直接效果</h2>
              <div class="field-grid">
                ${field("平坦攻击力", "attackFlat", 0, { min: 0 })}
                ${field("攻击力加成（%）", "attackPercent", 0, { min: 0 })}
                ${field("最终伤害加成（%）", "finalDamagePercent", 0, { min: 0 })}
                ${field("攻速加成（%）", "attackSpeedPercent", 0, { min: 0 })}
                ${field("物理固定穿透", "physicalFixedPen", 0, { min: 0 })}
                ${field("法术固定穿透", "artsFixedPen", 0, { min: 0 })}
                ${field("元素固定穿透", "elementalFixedPen", 0, { min: 0 })}
                ${field("物理百分比穿透（%）", "physicalPercentPen", 0, { min: 0, max: 100 })}
                ${field("法术百分比穿透（%）", "artsPercentPen", 0, { min: 0, max: 100 })}
                ${field("元素百分比穿透（%）", "elementalPercentPen", 0, { min: 0, max: 100 })}
              </div>
            </section>
          </div>

          <div class="column">
            <section class="panel">
              <p class="section-kicker">04 / ALLIANCES</p>
              <h2>盟约</h2>
              <div class="check-list">${allianceOptions()}</div>
              <div id="condition-fields" class="condition-grid"></div>
            </section>

            <section class="panel">
              <p class="section-kicker">05 / EQUIPMENT</p>
              <h2>装备（0–2 件）</h2>
              <div class="field-grid">
                ${selectField("装备槽位 1", "equipment1", rules.equipment.map((item) => ({ value: item.id, label: `${item.name}${item.tier === "none" ? "" : ` · ${item.tier}`}` })), "none", true)}
                ${selectField("装备槽位 2", "equipment2", rules.equipment.map((item) => ({ value: item.id, label: `${item.name}${item.tier === "none" ? "" : ` · ${item.tier}`}` })), "none", true)}
              </div>
              <p class="footer-note">未核实的装备会显示在结果的“未计入”区域，不会套用猜测数值。</p>
            </section>

            <section class="panel">
              <p class="section-kicker">06 / CONFIG</p>
              <h2>配置操作</h2>
              <div class="button-row">
                <button class="button button--primary" type="button" id="copy-config">复制当前配置</button>
                <button class="button button--ghost" type="button" id="paste-config">粘贴并恢复</button>
              </div>
              <p id="config-status" class="footer-note">配置仅保存在本页，不会上传。</p>
            </section>
          </div>

          <div class="column column--results">
            <section class="panel" id="results-panel">
              <p class="section-kicker">07 / OUTPUT</p>
              <h2>计算结果</h2>
              <div id="result-content"></div>
            </section>
          </div>
        </div>
      </form>`;
  }

  function damageTypeOptions() {
    return [
      { value: "physical", label: "物理伤害" },
      { value: "arts", label: "法术伤害" },
      { value: "elemental", label: "元素伤害" },
      { value: "true", label: "真实伤害" }
    ];
  }

  function readNumber(form, name, fallback = 0) {
    const value = form.elements[name]?.value;
    return value === "" || value === undefined ? fallback : Number(value);
  }

  function readNullableNumber(form, name) {
    const value = form.elements[name]?.value;
    return value === "" || value === undefined ? null : Number(value);
  }

  function selectedAlliances(form) {
    return [...form.querySelectorAll('input[name="alliance"]:checked')].map((input) => input.value);
  }

  function readConditions(form) {
    const conditions = {};
    form.querySelectorAll("[data-condition]").forEach((input) => {
      conditions[input.dataset.condition] = input.type === "checkbox" ? input.checked : input.value;
    });
    return conditions;
  }

  function buildConfig(form) {
    const activeEffects = rules.getActiveEffects({
      alliances: selectedAlliances(form),
      equipment: [form.elements.equipment1.value, form.elements.equipment2.value],
      conditions: readConditions(form)
    });
    const modifiers = {
      ...activeEffects.modifiers,
      attackFlat: readNumber(form, "attackFlat"),
      attackPercent: readNumber(form, "attackPercent"),
      finalDamagePercent: readNumber(form, "finalDamagePercent") + activeEffects.modifiers.finalDamagePercent,
      attackSpeedPercent: readNumber(form, "attackSpeedPercent") + activeEffects.modifiers.attackSpeedPercent,
      fixedPenetration: {
        physical: readNumber(form, "physicalFixedPen"),
        arts: readNumber(form, "artsFixedPen"),
        elemental: readNumber(form, "elementalFixedPen")
      },
      percentPenetration: {
        physical: readNumber(form, "physicalPercentPen"),
        arts: readNumber(form, "artsPercentPen"),
        elemental: readNumber(form, "elementalPercentPen")
      }
    };
    return {
      baseAttack: readNumber(form, "baseAttack"),
      normalInterval: readNullableNumber(form, "normalInterval"),
      skillAttackBonus: readNumber(form, "skillAttackBonus"),
      skillAttackMultiplier: readNumber(form, "skillAttackMultiplier"),
      skillInterval: readNullableNumber(form, "skillInterval"),
      skillDuration: readNullableNumber(form, "skillDuration"),
      skillAttackCount: readNullableNumber(form, "skillAttackCount"),
      normalHits: readNumber(form, "normalHits", 1),
      skillHits: readNumber(form, "skillHits", 1),
      normalDamageType: form.elements.normalDamageType.value,
      skillDamageType: form.elements.skillDamageType.value,
      target: {
        defense: readNumber(form, "defense"),
        artsResistance: readNumber(form, "artsResistance"),
        elementalResistance: readNumber(form, "elementalResistance")
      },
      modifiers,
      extraDamage: activeEffects.extraDamage,
      assumptions: [
        ...activeEffects.assumptions,
        "盟约和装备条件按当前勾选/输入直接视为满足"
      ],
      omittedEffects: activeEffects.omittedEffects
    };
  }

  function renderConditionFields(form) {
    const selected = selectedAlliances(form);
    const definitions = selected
      .map((id) => rules.alliances.find((item) => item.id === id))
      .filter(Boolean)
      .flatMap((item) => (item.conditions || []).map((condition) => ({ ...condition, key: `${item.id}.${condition.id}` })));
    const container = document.getElementById("condition-fields");
    if (!definitions.length) {
      container.innerHTML = `<span class="hint">选择有条件字段的盟约后，会在这里显示层数、状态或部署数量。</span>`;
      return;
    }
    container.innerHTML = definitions.map((condition) => {
      const id = `condition-${condition.key}`;
      if (condition.type === "checkbox") {
        return `
          <label class="check-row">
            <input id="${id}" data-condition="${escapeHtml(condition.key)}" type="checkbox"${condition.default ? " checked" : ""}>
            <span class="check-copy"><strong>${escapeHtml(condition.label)}</strong><small>作为当前计算假设</small></span>
          </label>`;
      }
      if (condition.type === "select") {
        return selectField(condition.label, id, condition.options.map((value) => ({ value, label: value })), condition.default);
      }
      return field(condition.label, id, condition.default, {
        min: condition.min,
        max: condition.max,
        wide: false
      }).replace(`name="${id}"`, `name="${id}" data-condition="${escapeHtml(condition.key)}"`);
    }).join("");
    container.querySelectorAll("select").forEach((select) => {
      const definition = definitions.find((item) => `condition-${item.key}` === select.id);
      if (definition) {
        select.dataset.condition = definition.key;
      }
    });
  }

  function renderList(items, emptyText) {
    return items.length
      ? `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
      : `<p class="muted">${escapeHtml(emptyText)}</p>`;
  }

  function renderState(title, state) {
    const extraRows = state.extras.parts.map((part) => `
      <tr>
        <td>${escapeHtml(part.source)}</td>
        <td>${escapeHtml(part.damageType)}</td>
        <td>${format(part.count)}</td>
        <td>${format(part.guaranteed)}</td>
        <td>${format(part.expected)}</td>
      </tr>
    `).join("");
    return `
      <div class="result-block">
        <h3>${escapeHtml(title)}</h3>
        <div class="result-grid">
          <div class="metric metric--main"><span class="label">主攻击 DPH</span><strong>${format(state.main.dph)}</strong></div>
          <div class="metric"><span class="label">附加伤害 DPH</span><strong>${format(state.extras.dph)}</strong></div>
          <div class="metric"><span class="label">总 DPH</span><strong>${format(state.dph)}</strong></div>
          <div class="metric metric--warn"><span class="label">DPS</span><strong>${format(state.dps)}</strong></div>
        </div>
        <p class="footer-note">攻击力 ${format(state.attackPower)} · ${state.main.hits} 段 · 攻击间隔 ${format(state.interval)} 秒</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>附加来源</th><th>类型</th><th>次数</th><th>必现值</th><th>期望值</th></tr></thead>
            <tbody>${extraRows || `<tr><td colspan="5" class="muted">无附加伤害</td></tr>`}</tbody>
          </table>
        </div>
      </div>`;
  }

  function renderResults(result) {
    const container = document.getElementById("result-content");
    if (!result.valid) {
      container.innerHTML = `<div class="notice notice--danger"><strong>输入有误</strong>${renderList(result.errors, "请检查输入。")}</div>`;
      return;
    }
    container.innerHTML = `
      <div class="result-grid">
        <div class="metric"><span class="label">平A最终攻击力</span><strong>${format(result.attackPower.normal)}</strong></div>
        <div class="metric metric--main"><span class="label">技能最终攻击力</span><strong>${format(result.attackPower.skill)}</strong></div>
      </div>
      ${renderState("平A状态", result.normal)}
      ${renderState("技能状态", result.skill)}
      <div class="result-block">
        <h3>计算假设</h3>
        <div class="notice notice--good">${renderList(result.assumptions, "没有额外假设。")}</div>
      </div>
      <div class="result-block">
        <h3>未计入效果</h3>
        <div class="notice">${renderList(result.omittedEffects, "当前选择的盟约和装备都已接入计算。")}</div>
      </div>`;
  }

  function readConfigSnapshot(form) {
    return {
      dataVersion: rules.DATA_VERSION,
      operatorName: form.elements.operatorName.value,
      fields: Object.fromEntries([...form.elements].filter((element) => element.name).map((element) => [element.name, element.value])),
      alliances: selectedAlliances(form),
      conditions: readConditions(form)
    };
  }

  function restoreConfig(form, snapshot) {
    if (snapshot.dataVersion !== rules.DATA_VERSION) {
      throw new Error(`配置版本 ${snapshot.dataVersion || "未知"} 与当前版本不一致`);
    }
    if (snapshot.fields) {
      Object.entries(snapshot.fields).forEach(([name, value]) => {
        if (form.elements[name]) {
          form.elements[name].value = value;
        }
      });
    }
    form.querySelectorAll('input[name="alliance"]').forEach((input) => {
      input.checked = snapshot.alliances?.includes(input.value);
    });
    renderConditionFields(form);
    Object.entries(snapshot.conditions || {}).forEach(([key, value]) => {
      const input = form.querySelector(`[data-condition="${CSS.escape(key)}"]`);
      if (input) {
        if (input.type === "checkbox") input.checked = Boolean(value);
        else input.value = value;
      }
    });
  }

  function update(form) {
    renderConditionFields(form);
    renderResults(calculator.calculate(buildConfig(form)));
  }

  renderShell();
  const form = document.getElementById("calculator-form");
  form.addEventListener("input", () => update(form));
  form.addEventListener("change", () => update(form));
  document.getElementById("copy-config").addEventListener("click", async () => {
    const status = document.getElementById("config-status");
    try {
      await navigator.clipboard.writeText(JSON.stringify(readConfigSnapshot(form), null, 2));
      status.textContent = "已复制当前配置。";
    } catch {
      status.textContent = "复制失败，请检查浏览器剪贴板权限。";
    }
  });
  document.getElementById("paste-config").addEventListener("click", async () => {
    const status = document.getElementById("config-status");
    try {
      const snapshot = JSON.parse(await navigator.clipboard.readText());
      restoreConfig(form, snapshot);
      update(form);
      status.textContent = "已恢复配置。";
    } catch (error) {
      status.textContent = `恢复失败：${error.message}`;
    }
  });
  update(form);
})(window);
