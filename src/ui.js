(function (root) {
  const calculator = root.GarrisonCalculator;
  const rules = root.GarrisonRules;
  const operators = root.GarrisonOperators;
  const selection = root.GarrisonSelection;
  const bosses = root.GarrisonBosses;
  const app = document.getElementById("app");
  const numberFormat = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
  const pctFormat = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 1 });

  function esc(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function format(value) {
    return value === null || value === undefined || Number.isNaN(Number(value))
      ? "—"
      : numberFormat.format(Number(value));
  }

  function formatPct(value) {
    return value === null || value === undefined || Number.isNaN(Number(value))
      ? "—"
      : pctFormat.format(Number(value));
  }

  function num(value, fallback = 0) {
    if (value === "" || value === null || value === undefined) return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function nullable(value) {
    return value === "" || value === null || value === undefined ? null : Number(value);
  }

  const DAMAGE_TYPE_LABELS = {
    physical: "物理",
    arts: "法术",
    elemental: "元素",
    true: "真实"
  };
  const CADENCE_LABELS = {
    perHit: "每次主伤害",
    perAttack: "每次攻击/施放",
    perSkill: "每次技能",
    perSecond: "每秒"
  };

  const state = {
    operatorId: "degenbrecher",
    bossId: "boss_1",
    presetStatus: "elite",
    skill: 3,
    module: "Y",
    potential: 1,
    selfOwned: "none",
    targetBlocked: true,
    targetTrembling: true,
    targetAerial: false,
    seaMonster: false,
    targetBlockedBySelf: false,
    eliteInRange: true,
    custom: {
      name: "",
      baseAttack: 100,
      normalInterval: 1,
      normalHits: 1,
      normalAttackScale: 100,
      normalDamageType: "physical",
      skillAttackBonus: 0,
      skillAttackMultiplier: 200,
      skillInterval: 1,
      skillDuration: 10,
      skillAttackCount: 1,
      skillHits: 1,
      skillAttackScale: 100,
      skillDamageType: "physical"
    },
    target: {
      defense: 0,
      artsResistance: 0,
      elementalResistance: 0,
      distance: 4,
      frozen: true,
      paralyzed: false,
      abnormal: false,
      elementalBurst: false
    },
    advanced: {
      attackPercent: 0,
      additionalAttack: 0,
      baseAttackFlat: 0,
      attackSpeed: 0,
      physicalFixedPen: 0,
      artsFixedPen: 0,
      elementalFixedPen: 0,
      physicalPercentPen: 0,
      artsPercentPen: 0,
      elementalPercentPen: 0,
      finalDamagePercent: 0
    },
    freeAlliances: {},
    teamEffects: {},
    conditions: {},
    equipment: [{ id: "none", tier: "base" }, { id: "none", tier: "base" }],
    equipmentSearch: "",
    ultimateHammers: 0
  };

  function ensureConditions(id) {
    const definition = rules.findAlliance(id);
    if (!definition) return;
    (definition.conditions || []).forEach((condition) => {
      const key = `${id}.${condition.id}`;
      if (state.conditions[key] === undefined) {
        state.conditions[key] = condition.default;
      }
    });
  }

  function currentOperatorConfig() {
    return operators.get(state.operatorId) || selection.DEFAULT_OPERATOR;
  }

  function selectedFreeAlliances() {
    return selection.normalizeFree(
      Object.keys(state.freeAlliances || {}).filter((id) => state.freeAlliances[id]),
      currentOperatorConfig()
    );
  }

  function activeAlliances() {
    return selection.activeAlliances(currentOperatorConfig(), state.equipment, selectedFreeAlliances());
  }

  function ensureActiveConditions() {
    activeAlliances().forEach(ensureConditions);
  }

  function syncFreeAlliances(operator) {
    const next = {};
    for (const item of selection.freeAlliances(operator)) {
      next[item.id] = Boolean(state.freeAlliances && state.freeAlliances[item.id]);
    }
    state.freeAlliances = next;
  }

  function currentPreset() {
    const op = operators.get(state.operatorId);
    if (!op) return null;
    return op.presets[state.presetStatus] || op.presets.elite;
  }

  function equipmentSlotCount() {
    const preset = currentPreset();
    const count = preset && Number(preset.equipmentSlots);
    return Number.isFinite(count) && count > 0 ? count : 2;
  }

  function syncEquipmentSlots() {
    const count = equipmentSlotCount();
    const current = Array.isArray(state.equipment) ? state.equipment : [];
    const next = [];
    for (let index = 0; index < count; index += 1) {
      next.push(current[index] || { id: "none", tier: "base" });
    }
    state.equipment = next;
  }

  function presetBuildOptions() {
    const op = operators.get(state.operatorId);
    if (!op) return null;
    const presetState = op.presets[state.presetStatus] || op.presets.elite;
    return {
      presetStatus: state.presetStatus,
      skill: state.skill,
      skillLevel: presetState.skillLevel,
      module: state.module,
      moduleLevel: presetState.moduleLevel,
      potential: state.potential,
      elite: presetState.elite,
      level: presetState.level,
      selfOwned: state.selfOwned,
      targetBlocked: state.targetBlocked,
      targetTrembling: state.targetTrembling,
      targetAerial: state.targetAerial,
      seaMonster: state.seaMonster,
      targetBlockedBySelf: Boolean(state.targetBlockedBySelf),
      eliteInRange: state.eliteInRange !== false,
      iberiaLayers: Number(state.conditions && state.conditions["iberia.layers"]) || 0
    };
  }

  syncFreeAlliances(currentOperatorConfig());
  syncEquipmentSlots();
  ensureActiveConditions();
  for (const item of rules.teamEffects || []) state.teamEffects[item.id] = false;

  const defaultBoss = bosses.get(state.bossId);
  if (defaultBoss) {
    state.target.defense = defaultBoss.defense;
    state.target.artsResistance = defaultBoss.artsResistance;
    state.target.elementalResistance = defaultBoss.elementalResistance;
  }

  function bossOptionsHtml() {
    const option = (boss) => `<option value="${esc(boss.id)}"${state.bossId === boss.id ? " selected" : ""}>${esc(boss.name)} · ${format(boss.hp)} HP · 防御 ${format(boss.defense)} / 法抗 ${formatPct(boss.artsResistance)}%</option>`;
    const normal = bosses.list().filter((boss) => !boss.hidden);
    const hidden = bosses.list().filter((boss) => boss.hidden);
    return `
      <optgroup label="终极模拟 · 第 14 回合（终局领袖）">${normal.map(option).join("")}</optgroup>
      <optgroup label="终极模拟 · 第 15 回合（隐秘核心）">${hidden.map(option).join("")}</optgroup>`;
  }

  function bossSummaryHtml() {
    const boss = bosses.get(state.bossId);
    if (!boss) {
      return `<p class="hint">请选择 Boss 预设。</p>`;
    }
    const notes = [
      `终极模拟 · 第 ${boss.round} 回合${boss.hidden ? " · 隐秘核心" : ""}`,
      `领袖单次伤害上限 ${format(bosses.LEADER_DAMAGE_CAP)}，单次超过则该次伤害不生效`,
      ...boss.notes
    ];
    return `
      <div class="summary-box">
        <div class="summary-head"><strong>${esc(boss.name)}</strong><span>${esc(boss.enemyId)}</span></div>
        <p class="summary-line"><span>生命值</span>${format(boss.hp)}</p>
        <p class="summary-line"><span>防御力</span>${format(boss.defense)}</p>
        <p class="summary-line"><span>法术抗性</span>${formatPct(boss.artsResistance)}%</p>
        <p class="summary-line"><span>元素抗性</span>${formatPct(boss.elementalResistance)}%</p>
        <p class="summary-foot">${notes.map(esc).join("；")}。</p>
      </div>`;
  }

  function renderBossSummary() {
    const box = document.getElementById("boss-summary");
    if (box) box.innerHTML = bossSummaryHtml();
  }

  function syncTargetInputs() {
    document.querySelectorAll("[data-target]").forEach((input) => {
      input.value = state.target[input.dataset.target];
    });
  }

  function selectHtml(label, attrs, options, value, wide = false) {
    return `
      <div class="field${wide ? " field--wide" : ""}">
        <label>${esc(label)}</label>
        <select ${attrs}>
          ${options.map((option) => `<option value="${esc(option.value)}"${String(option.value) === String(value) ? " selected" : ""}>${esc(option.label)}</option>`).join("")}
        </select>
      </div>`;
  }

  function inputHtml(label, attrs, value, options = {}) {
    const step = options.step ?? "any";
    const min = options.min === undefined ? "" : ` min="${options.min}"`;
    const max = options.max === undefined ? "" : ` max="${options.max}"`;
    return `
      <div class="field${options.wide ? " field--wide" : ""}">
        <label>${esc(label)}</label>
        <input ${attrs} type="${options.type || "number"}" step="${step}" value="${esc(value)}"${min}${max}>
      </div>`;
  }

  function damageTypeOptions() {
    return Object.entries(DAMAGE_TYPE_LABELS).map(([value, label]) => ({ value, label: `${label}伤害` }));
  }

  function operatorPresetOptionsHtml() {
    return [
      ...operators.list().map((item) => ({ value: item.id, label: `${item.name} · ${item.tier}预设` })),
      { value: "custom", label: "自定义干员" }
    ];
  }

  function operatorFieldsHtml() {
    const operatorOptions = operatorPresetOptionsHtml();
    if (state.operatorId === "custom") {
      const c = state.custom;
      return `
        <div class="field-grid">
          ${selectHtml("干员预设", 'data-op="operatorId"', operatorOptions, state.operatorId, true)}
          ${inputHtml("干员名称（可选）", 'data-custom="name"', c.name, { type: "text", wide: true })}
          ${inputHtml("基础攻击力", 'data-custom="baseAttack"', c.baseAttack, { min: 0, step: "0.1" })}
          ${inputHtml("技能加攻（%，与攻击力百分比加算）", 'data-custom="skillAttackBonus"', c.skillAttackBonus, { min: 0 })}
          ${inputHtml("技能倍率（%，减防前乘算）", 'data-custom="skillAttackMultiplier"', c.skillAttackMultiplier, { min: 0 })}
          ${inputHtml("普攻间隔（秒）", 'data-custom="normalInterval"', c.normalInterval, { min: 0.01 })}
          ${inputHtml("技能间隔（秒，可空）", 'data-custom="skillInterval"', c.skillInterval, { min: 0.01 })}
          ${inputHtml("技能时长（秒，可空）", 'data-custom="skillDuration"', c.skillDuration, { min: 0.01 })}
          ${inputHtml("技能内攻击次数（可空）", 'data-custom="skillAttackCount"', c.skillAttackCount, { min: 1, step: 1 })}
          ${inputHtml("普攻命中数", 'data-custom="normalHits"', c.normalHits, { min: 1, step: 1 })}
          ${inputHtml("技能命中数", 'data-custom="skillHits"', c.skillHits, { min: 1, step: 1 })}
          ${inputHtml("普攻攻击力倍率（%）", 'data-custom="normalAttackScale"', c.normalAttackScale, { min: 0 })}
          ${inputHtml("技能攻击力倍率（%）", 'data-custom="skillAttackScale"', c.skillAttackScale, { min: 0 })}
          ${selectHtml("普攻伤害类型", 'data-custom="normalDamageType"', damageTypeOptions(), c.normalDamageType)}
          ${selectHtml("技能伤害类型", 'data-custom="skillDamageType"', damageTypeOptions(), c.skillDamageType)}
        </div>
        <p class="footer-note">自定义干员走同一套乘区：技能加攻加入攻击力加算组，技能倍率在减防/减抗前生效；盟约与装备自动叠加；装备位默认 2 个。</p>`;
    }

    const op = operators.get(state.operatorId);
    const preset = op.presets[state.presetStatus] || op.presets.elite;
    const presetOptions = [
      { value: "normal", label: op.presets.normal.label },
      { value: "elite", label: op.presets.elite.label }
    ];
    const skillOptions = op.skills.map((skill) => ({ value: skill.id, label: `S${skill.id} ${skill.name}` }));
    const moduleOptions = [
      { value: "none", label: "无模组" },
      ...Object.entries(op.modules || {}).map(([key, module]) => ({ value: key, label: `${key}「${module.name}」` }))
    ];
    const maxPotential = op.maxPotential || 6;
    const potentialOptions = Array.from({ length: maxPotential }, (_, index) => ({ value: index + 1, label: `潜能 ${index + 1}` }));
    const skill = op.skills.find((item) => item.id === Number(state.skill)) || op.skills[op.skills.length - 1];
    const slotText = preset.equipmentSlots ? ` · ${preset.equipmentSlots} 装备位` : "";
    const fixedBuild = `${["精英0", "精英1", "精英2"][preset.elite]} Lv.${preset.level} · 技能 ${preset.skillLevel} 级 · ${preset.moduleLevel > 0 ? `模组等级 ${preset.moduleLevel}` : "无模组"}${slotText}`;
    const potentialField = maxPotential > 1
      ? selectHtml("潜能", 'data-op="potential"', potentialOptions, state.potential)
      : `<div class="field"><label>潜能</label><input type="text" value="无法提升" disabled></div>`;
    let traitChecks = "";
    if (op.id === "degenbrecher") traitChecks = `
      <div class="check-grid" style="margin-top: 10px">
        <label class="check-row">
          <input type="checkbox" data-op="targetBlocked"${state.targetBlocked ? " checked" : ""}>
          <span class="check-copy"><strong>目标被阻挡</strong><small>S2 对阻挡目标改为 3 次斩击；乌萨斯 6 人按阻挡计</small></span>
        </label>
        <label class="check-row">
          <input type="checkbox" data-op="targetTrembling"${state.targetTrembling ? " checked" : ""}>
          <span class="check-copy"><strong>目标已处于战栗</strong><small>锏的第二天赋：攻击战栗目标无视防御；S2/S3 100% 触发</small></span>
        </label>
      </div>`;
    else if (op.id === "irene") traitChecks = `
      <div class="check-grid" style="margin-top: 10px">
        <label class="check-row">
          <input type="checkbox" data-op="targetAerial"${state.targetAerial ? " checked" : ""}>
          <span class="check-copy"><strong>目标为空中单位</strong><small>第一天赋「审判之火」：对空中单位 100% 触发无视防御；地面目标 50% 概率按期望 ×0.5 计</small></span>
        </label>
        <label class="check-row">
          <input type="checkbox" data-op="seaMonster"${state.seaMonster ? " checked" : ""}>
          <span class="check-copy"><strong>场上有【海怪】敌人</strong><small>第二天赋「净化之剑」攻速加成翻倍；模组 Y 额外攻击力同样翻倍</small></span>
        </label>
      </div>`;
    else if (op.id === "olga") traitChecks = `
      <div class="check-grid" style="margin-top: 10px">
        <label class="check-row">
          <input type="checkbox" data-op="targetBlockedBySelf"${state.targetBlockedBySelf ? " checked" : ""}>
          <span class="check-copy"><strong>目标被奥尔佳自身阻挡</strong><small>教官特性：攻击自身未阻挡的敌人时攻击力提升至 120%（模组 X 130%）；勾选后按被自身阻挡计（100%）</small></span>
        </label>
        <label class="check-row">
          <input type="checkbox" data-op="eliteInRange"${state.eliteInRange !== false ? " checked" : ""}>
          <span class="check-copy"><strong>攻击范围内存在精英/领袖敌人</strong><small>第一天赋「先声夺人」：额外攻击力加成生效（Boss 为领袖，默认计入）</small></span>
        </label>
      </div>`;

    return `
      <div class="field-grid">
        ${selectHtml("干员预设", 'data-op="operatorId"', operatorOptions, state.operatorId, true)}
        ${selectHtml("预设状态", 'data-op="presetStatus"', presetOptions, state.presetStatus, true)}
        ${selectHtml("技能", 'data-op="skill"', skillOptions, state.skill)}
        ${preset.moduleLevel > 0 ? selectHtml("模组", 'data-op="module"', moduleOptions, state.module) : ""}
        ${potentialField}
        ${selectHtml("局外练度档位", 'data-op="selfOwned"', op.selfOwned.map((item) => ({ value: item.value, label: item.label })), state.selfOwned, true)}
      </div>
      <p class="footer-note">当前模拟固定养成：${esc(fixedBuild)}（由预设状态决定，不可编辑）；信赖固定 0%。局外练度按实际养成状态选择档位：一档精英0 Lv.1、二档精英1 Lv.1、三档精英2 Lv.1、四档精英2 Lv.60；本计算器只用攻击力一列（0% / +5% / +10% / +10%）。</p>
      ${traitChecks}
      <div id="operator-summary" class="summary-box"></div>
      <p class="footer-note">${esc(skill.type)}。${esc(skillSummary(op, skill, preset.skillLevel))}</p>`;
  }

  function skillSummary(op, skill, skillLevel) {
    return operators.skillSummary(op, skill, skillLevel);
  }

  function specialEffectsHtml() {
    const operator = currentOperatorConfig();
    const teamItems = rules.teamEffects || [];
    const freeItems = selection.freeAlliances(operator).filter((item) => !selection.isNative(item.id, operator));
    if (!teamItems.length && !freeItems.length) return "";
    const rows = [
      ...teamItems.map((item) => ({ id: item.id, name: item.name, description: item.description, checked: state.teamEffects[item.id], attr: `data-teameffect="${esc(item.id)}"` })),
      ...freeItems.map((item) => ({
        id: item.id,
        name: `${item.name}（免转职）`,
        description: `${item.description}${item.id === "preci" ? " 高台干员无需转职；地面干员需同时装备变形同构体与精准狙击镜。" : ""}`,
        checked: Boolean(state.freeAlliances[item.id]),
        attr: `data-freealliance="${esc(item.id)}"`
      }))
    ];
    return `
      <div class="alliance-group-title">特殊效果 / 免转职盟约</div>
      <div class="check-grid">
        ${rows.map((row) => `
          <label class="check-row">
            <input type="checkbox" ${row.attr}${row.checked ? " checked" : ""}>
            <span class="check-copy"><strong>${esc(row.name)}</strong><small>${esc(row.description)}</small></span>
          </label>`).join("")}
      </div>`;
  }

  function allianceListHtml() {
    const operator = currentOperatorConfig();
    const active = activeAlliances();
    const transfers = selection.deriveTransfers(state.equipment, operator);
    const partnerName = (id) => (rules.equipment.find((entry) => entry.id === id) || {}).name || id;
    const chips = active.map((id) => {
      const item = rules.findAlliance(id);
      if (!item) return "";
      const native = selection.isNative(id, operator);
      const partnerId = transfers.sources[id];
      const tag = native ? `${item.activeCount}人 · 自带` : partnerId ? `${item.activeCount}人 · 转职` : `${item.activeCount}人 · 免转职`;
      const title = native
        ? `${item.description}（干员自带盟约，自动生效）`
        : partnerId
          ? `${item.description}（来源：${partnerName(selection.transferCatalystId || "shapeshifter")} + ${partnerName(partnerId)}）`
          : `${item.description}（免转职盟约，可在下方勾选）`;
      return `
        <div class="alliance-chip is-active${native ? " is-native" : ""}${partnerId ? " is-transfer" : ""}" title="${esc(title)}">
          <span>${esc(item.name)}</span>
          <small>${esc(tag)}</small>
        </div>`;
    }).join("");
    return `
      <div class="alliance-group-title">当前生效盟约 · ${active.length}</div>
      ${chips ? `<div class="alliance-grid">${chips}</div>` : `<p class="hint">当前没有生效中的盟约。</p>`}
      <p class="footer-note">自带盟约来自干员配置，自动生效；转职盟约由装备自动判定——同时装备「变形同构体」与对应装备后生效。免转职盟约在下方勾选。</p>
      ${specialEffectsHtml()}`;
  }

  function conditionFieldsHtml() {
    const expr = root.GarrisonExpr;
    const selected = activeAlliances().map((id) => rules.findAlliance(id)).filter(Boolean);
    if (!selected.length) {
      return `<p class="hint">当前没有生效中的盟约，因此没有需要填写的层数与触发条件。</p>`;
    }
    return selected.map((item) => {
      const conditions = item.conditions || [];
      const values = {};
      for (const condition of conditions) {
        const key = `${item.id}.${condition.id}`;
        const value = state.conditions[key] ?? condition.default;
        values[condition.id] = condition.type === "checkbox" ? Boolean(value) : num(value, 0);
      }
      const visible = conditions.filter((condition) => !condition.showWhen || !expr || expr.evaluate(condition.showWhen, values));
      const fields = visible.length
        ? visible.map((condition) => {
          const key = `${item.id}.${condition.id}`;
          const value = state.conditions[key] ?? condition.default;
          if (condition.type === "checkbox") {
            return `
              <label class="check-row">
                <input type="checkbox" data-condition="${key}"${value ? " checked" : ""}>
                <span class="check-copy"><strong>${esc(condition.label)}</strong></span>
              </label>`;
          }
          return `
            <div class="field">
              <label>${esc(condition.label)}</label>
              <input type="number" data-condition="${key}" min="${condition.min ?? ""}" max="${condition.max ?? ""}" value="${esc(value)}">
            </div>`;
        }).join("")
        : `<p class="hint">无额外条件。</p>`;
      return `
        <div class="condition-card">
          <div class="condition-card-head"><strong>${esc(item.name)}</strong><span>${esc(item.description)}</span></div>
          <div class="condition-grid">${fields}</div>
        </div>`;
    }).join("");
  }

  function equipmentMatches(item, query) {
    if (!query) return true;
    const haystack = [item.name, item.tierLabel, item.variants.base, item.variants.advanced, item.id]
      .filter(Boolean).join(" ").toLowerCase();
    return haystack.includes(query);
  }

  function equipmentSearchCount(query) {
    const normalized = String(query || "").trim().toLowerCase();
    return rules.equipment.filter((item) => item.id !== "none" && equipmentMatches(item, normalized)).length;
  }

  function equipmentSearchStatusText(query) {
    const normalized = String(query || "").trim();
    const total = rules.equipment.filter((item) => item.id !== "none").length;
    if (!normalized) return `共 ${total} 件装备；输入关键字按名称、品质或效果说明筛选。`;
    const count = equipmentSearchCount(normalized);
    return count
      ? `匹配 ${count} / ${total} 件装备。`
      : `没有匹配的装备（共 ${total} 件）；清空搜索恢复全部装备。`;
  }

  function equipmentOptionsHtml(selected, query = "") {
    const normalized = String(query || "").trim().toLowerCase();
    const options = [];
    options.push(`<option value="none::base"${selected.id === "none" ? " selected" : ""}>不装备</option>`);
    let matchedCount = 0;
    rules.equipment.forEach((item) => {
      if (item.id === "none") return;
      const isCurrent = selected.id === item.id;
      const matches = equipmentMatches(item, normalized);
      if (normalized && !isCurrent && !matches) return;
      if (matches) matchedCount += 1;
      const tiers = item.fixed ? ["base"] : ["base", "advanced"];
      tiers.forEach((tier) => {
        const value = `${item.id}::${tier}`;
        const isSelected = isCurrent && (item.fixed || selected.tier === tier);
        const tierLabel = item.fixed ? "基础&进阶" : tier === "base" ? "基础" : "进阶";
        const prefix = normalized && isCurrent && !matches ? "[当前] " : "";
        options.push(`<option value="${value}"${isSelected ? " selected" : ""}>${prefix}${esc(item.name)}（${tierLabel}）— ${esc(item.variants[tier])}</option>`);
      });
    });
    if (normalized && matchedCount === 0) {
      options.push(`<option value="" disabled>没有匹配的装备</option>`);
    }
    return options.join("");
  }

  function equipmentFieldsHtml() {
    const query = state.equipmentSearch || "";
    const slots = state.equipment.map((item, index) => `
        <div class="field field--wide">
          <label>装备位 ${index + 1}</label>
          <select data-equip="${index}">${equipmentOptionsHtml(item, query)}</select>
        </div>`).join("");
    return `
      <div class="field-grid">
        <div class="field field--wide">
          <label>搜索装备（筛选所有装备位）</label>
          <input type="search" data-equip-search="1" value="${esc(query)}" placeholder="输入名称或关键词，例如：变形同构体、炎国、重锤、精准、攻速">
        </div>
        ${slots}
        ${inputHtml("终极维式重锤：场上其他特殊维式重锤种类数", 'data-ultimate="1"', state.ultimateHammers, { min: 0, max: 10, step: 1, wide: true })}
      </div>
      <p id="equipment-search-status" class="footer-note">${esc(equipmentSearchStatusText(query))}</p>
      <p class="footer-note">组合装备（天马之耀、动能轰击弩、汲取者之镰、驱逐者防暴装备）可直接选择成品；也可分别带组件。装备按基础/进阶品质分别列出。未实现的纯经济/生存效果会列在“未计入效果”。</p>
      <p class="footer-note">转职完全由装备决定：同时装备「变形同构体」与对应装备（如炎国短刀→炎、维式重锤系列→维多利亚、精准狙击镜→精准、奥术法阵→奥术）后，自动获得对应盟约；映射表见 <span class="inline-code">src/data/alliances.js</span> 的 <span class="inline-code">transferMap</span>。装备位数量按干员预设：锏 2 位；大丑普通 4 位、精锐 6 位（可同时转 5 个盟约）。</p>`;
  }

  function renderShell() {
    app.className = "";
    app.innerHTML = `
      <form id="calculator-form" autocomplete="off">
        <div class="layout">
          <div class="config-grid">
          <div class="column">
            <section class="panel">
              <p class="section-kicker">01 / OPERATOR</p>
              <h2>干员与技能</h2>
              <div id="operator-fields">${operatorFieldsHtml()}</div>
            </section>

            <section class="panel">
              <p class="section-kicker">02 / TARGET</p>
              <h2>目标数据</h2>
              <div class="field-grid">
                <div class="field field--wide">
                  <label>Boss 预设（终极模拟）</label>
                  <select data-boss="bossId">${bossOptionsHtml()}</select>
                </div>
              </div>
              <div id="boss-summary">${bossSummaryHtml()}</div>
              <p class="footer-note">Boss 的防御力、法术抗性、元素抗性由配置自动带入，无需手动填写。</p>
              <div class="check-grid" style="margin-top: 10px">
                <label class="check-row"><input type="checkbox" data-ts="frozen"${state.target.frozen ? " checked" : ""}><span class="check-copy"><strong>寒冷 / 冻结</strong><small>谢拉格额外倍率</small></span></label>
                <label class="check-row"><input type="checkbox" data-ts="paralyzed"${state.target.paralyzed ? " checked" : ""}><span class="check-copy"><strong>麻痹</strong><small>电流维式重锤穿透</small></span></label>
                <label class="check-row"><input type="checkbox" data-ts="abnormal"${state.target.abnormal ? " checked" : ""}><span class="check-copy"><strong>眩晕 / 冻结 / 恐惧等异常</strong><small>驱逐者增伤</small></span></label>
                <label class="check-row"><input type="checkbox" data-ts="elementalBurst"${state.target.elementalBurst ? " checked" : ""}><span class="check-copy"><strong>元素爆发</strong><small>瓶装烈性反应增伤</small></span></label>
              </div>
            </section>

            <section class="panel">
              <p class="section-kicker">03 / MANUAL MULTIPLIERS</p>
              <h2>手动补充乘区</h2>
              <div class="field-grid">
                ${inputHtml("额外攻击力加成（%，加算组）", 'data-adv="attackPercent"', state.advanced.attackPercent, { min: 0 })}
                ${inputHtml("额外附加攻击力（最终加算）", 'data-adv="additionalAttack"', state.advanced.additionalAttack, { min: 0 })}
                ${inputHtml("额外基础攻击力平加（玛恩纳类）", 'data-adv="baseAttackFlat"', state.advanced.baseAttackFlat, { min: 0 })}
                ${inputHtml("额外攻速（+X）", 'data-adv="attackSpeed"', state.advanced.attackSpeed)}
                ${inputHtml("额外最终伤害提高（%，抗性后乘算）", 'data-adv="finalDamagePercent"', state.advanced.finalDamagePercent, { min: 0 })}
                ${inputHtml("物理固定穿透", 'data-adv="physicalFixedPen"', state.advanced.physicalFixedPen, { min: 0 })}
                ${inputHtml("法术固定穿透", 'data-adv="artsFixedPen"', state.advanced.artsFixedPen, { min: 0 })}
                ${inputHtml("元素固定穿透", 'data-adv="elementalFixedPen"', state.advanced.elementalFixedPen, { min: 0 })}
                ${inputHtml("物理百分比穿透/无视（%）", 'data-adv="physicalPercentPen"', state.advanced.physicalPercentPen, { min: 0, max: 100 })}
                ${inputHtml("法术百分比穿透（%）", 'data-adv="artsPercentPen"', state.advanced.artsPercentPen, { min: 0, max: 100 })}
                ${inputHtml("元素百分比穿透（%）", 'data-adv="elementalPercentPen"', state.advanced.elementalPercentPen, { min: 0, max: 100 })}
                ${inputHtml("目标距离（格，精准狙击镜 >3 生效）", 'data-target="distance"', state.target.distance, { min: 0 })}
              </div>
              <p class="footer-note">公式：<span class="inline-code">(基础攻击力 × (1 + 攻击力加成%) + 附加攻击力) × 攻击力倍率</span>；之后按防御/法抗减伤，最后乘“造成的伤害提高”类效果。</p>
            </section>
          </div>

          <div class="column">
            <section class="panel">
              <p class="section-kicker">04 / EQUIPMENT</p>
              <h2 id="equipment-heading">装备（0–${equipmentSlotCount()} 件）</h2>
              <div id="equipment-fields">${equipmentFieldsHtml()}</div>
            </section>

            <section class="panel">
              <p class="section-kicker">05 / ALLIANCES</p>
              <h2>盟约</h2>
              <div id="alliance-list">${allianceListHtml()}</div>
              <p class="footer-note">盟约不再手动勾选：干员自带盟约自动生效，转职盟约由装备组合自动推导；灵巧、绝技、高台精准与特殊效果一起列在本节「特殊效果 / 免转职盟约」中单独勾选。</p>
              <div id="condition-fields" class="condition-list">${conditionFieldsHtml()}</div>
            </section>

            <section class="panel">
              <p class="section-kicker">06 / CONFIG</p>
              <h2>配置</h2>
              <div class="button-row">
                <button class="button button--primary" type="button" id="copy-config">复制当前配置</button>
                <button class="button button--ghost" type="button" id="paste-config">粘贴并恢复</button>
              </div>
              <p id="config-status" class="footer-note">配置只在当前页面内存中，刷新即清空。</p>
            </section>
          </div>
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

  function applyPresetDefaults(status) {
    const op = operators.get(state.operatorId);
    if (!op) return;
    const preset = op.presets[status] || op.presets.elite;
    state.module = preset.module;
    if (!op.skills.some((item) => item.id === Number(state.skill))) {
      const fallback = op.skills.find((item) => item.id === Number(op.defaultSkill)) ||
        op.skills[op.skills.length - 1] || op.skills[0];
      state.skill = fallback ? fallback.id : 1;
    }
    const maxPotential = op.maxPotential || 6;
    state.potential = Math.min(maxPotential, Math.max(1, Number(state.potential) || 1));
  }

  function renderOperatorFields() {
    const container = document.getElementById("operator-fields");
    if (!container) return;
    container.innerHTML = operatorFieldsHtml();
  }

  function renderConditionFields() {
    const container = document.getElementById("condition-fields");
    if (!container) return;
    container.innerHTML = conditionFieldsHtml();
  }

  function renderAllianceList() {
    const container = document.getElementById("alliance-list");
    if (!container) return;
    container.innerHTML = allianceListHtml();
  }

  function renderEquipmentFields() {
    const heading = document.getElementById("equipment-heading");
    if (heading) heading.textContent = `装备（0–${equipmentSlotCount()} 件）`;
    const container = document.getElementById("equipment-fields");
    if (!container) return;
    container.innerHTML = equipmentFieldsHtml();
  }

  function refreshEquipmentOptions() {
    const query = state.equipmentSearch || "";
    document.querySelectorAll("select[data-equip]").forEach((select) => {
      const index = Number(select.dataset.equip);
      const current = state.equipment[index];
      if (!current) return;
      select.innerHTML = equipmentOptionsHtml(current, query);
    });
    const status = document.getElementById("equipment-search-status");
    if (status) status.textContent = equipmentSearchStatusText(query);
  }

  function applyControl(element) {
    const value = element.type === "checkbox" ? element.checked : element.value;
    if (element.dataset.boss !== undefined) {
      state.bossId = value;
      const boss = bosses.get(value);
      if (boss) {
        state.target.defense = boss.defense;
        state.target.artsResistance = boss.artsResistance;
        state.target.elementalResistance = boss.elementalResistance;
      }
      return;
    }
    if (element.dataset.freealliance) {
      const id = element.dataset.freealliance;
      for (const item of selection.freeAlliances(currentOperatorConfig())) {
        state.freeAlliances[item.id] = item.id === id ? element.checked : Boolean(state.freeAlliances[item.id]);
      }
      ensureConditions(id);
      return;
    }
    if (element.dataset.teameffect) {
      state.teamEffects[element.dataset.teameffect] = element.checked;
      return;
    }
    if (element.dataset.condition) {
      state.conditions[element.dataset.condition] = element.type === "checkbox" ? element.checked : num(element.value, 0);
      return;
    }
    if (element.dataset.op) {
      const key = element.dataset.op;
      if (element.type === "checkbox") state[key] = element.checked;
      else if (["skill", "potential"].includes(key)) state[key] = num(element.value, 0);
      else state[key] = value;
      return;
    }
    if (element.dataset.custom) {
      const key = element.dataset.custom;
      if (element.type === "text") state.custom[key] = value;
      else if (["normalInterval", "skillInterval", "skillDuration", "skillAttackCount"].includes(key)) state.custom[key] = value === "" ? "" : Number(value);
      else state.custom[key] = Number(value);
      return;
    }
    if (element.dataset.target) {
      state.target[element.dataset.target] = num(value, 0);
      return;
    }
    if (element.dataset.ts) {
      state.target[element.dataset.ts] = element.checked;
      return;
    }
    if (element.dataset.adv) {
      state.advanced[element.dataset.adv] = num(value, 0);
      return;
    }
    if (element.dataset.equip !== undefined) {
      const index = Number(element.dataset.equip);
      const [id, tier] = value.split("::");
      state.equipment[index] = id === "none" ? { id: "none", tier: "base" } : { id, tier: tier || "base" };
      return;
    }
    if (element.dataset.ultimate !== undefined) {
      state.ultimateHammers = num(value, 0);
    }
  }

  function mergeStateModifiers(first, second) {
    const mergeOne = (a, b) => ({
      attackPercent: num(a?.attackPercent) + num(b?.attackPercent),
      attackSpeed: num(a?.attackSpeed) + num(b?.attackSpeed),
      attackScale: num(a?.attackScale, 1) * num(b?.attackScale, 1),
      damageMultipliers: [...(a?.damageMultipliers || []), ...(b?.damageMultipliers || [])],
      fixedPenetration: {
        physical: num(a?.fixedPenetration?.physical) + num(b?.fixedPenetration?.physical),
        arts: num(a?.fixedPenetration?.arts) + num(b?.fixedPenetration?.arts),
        elemental: num(a?.fixedPenetration?.elemental) + num(b?.fixedPenetration?.elemental)
      },
      percentPenetration: {
        physical: num(a?.percentPenetration?.physical) + num(b?.percentPenetration?.physical),
        arts: num(a?.percentPenetration?.arts) + num(b?.percentPenetration?.arts),
        elemental: num(a?.percentPenetration?.elemental) + num(b?.percentPenetration?.elemental)
      }
    });
    return { normal: mergeOne(first?.normal, second?.normal), skill: mergeOne(first?.skill, second?.skill) };
  }

  function buildConfig() {
    const isPreset = Boolean(operators.get(state.operatorId));
    const operator = currentOperatorConfig();
    const transfers = selection.deriveTransfers(state.equipment, operator);
    const conditions = { ...state.conditions };
    conditions["equip.ultimateHammers"] = state.ultimateHammers;

    const effects = rules.getActiveEffects({
      alliances: selection.activeAlliances(operator, state.equipment, selectedFreeAlliances()),
      equipment: state.equipment,
      teamEffects: Object.keys(state.teamEffects).filter((id) => state.teamEffects[id]),
      conditions,
      targetStates: {
        frozen: state.target.frozen,
        paralyzed: state.target.paralyzed,
        abnormal: state.target.abnormal,
        elementalBurst: state.target.elementalBurst,
        blocked: state.targetBlocked,
        trembling: state.targetTrembling
      },
      targetDistance: state.target.distance,
      operator: {
        isRanged: selection.isRanged(operator)
      }
    });

    const modifiers = {
      ...effects.modifiers,
      attackPercent: effects.modifiers.attackPercent + num(state.advanced.attackPercent),
      additionalAttack: effects.modifiers.additionalAttack + num(state.advanced.additionalAttack),
      baseAttackFlat: effects.modifiers.baseAttackFlat + num(state.advanced.baseAttackFlat),
      attackSpeed: effects.modifiers.attackSpeed + num(state.advanced.attackSpeed),
      damageMultipliers: [...effects.modifiers.damageMultipliers],
      fixedPenetration: {
        physical: effects.modifiers.fixedPenetration.physical + num(state.advanced.physicalFixedPen),
        arts: effects.modifiers.fixedPenetration.arts + num(state.advanced.artsFixedPen),
        elemental: effects.modifiers.fixedPenetration.elemental + num(state.advanced.elementalFixedPen)
      },
      percentPenetration: {
        physical: effects.modifiers.percentPenetration.physical + num(state.advanced.physicalPercentPen),
        arts: effects.modifiers.percentPenetration.arts + num(state.advanced.artsPercentPen),
        elemental: effects.modifiers.percentPenetration.elemental + num(state.advanced.elementalPercentPen)
      }
    };
    if (num(state.advanced.finalDamagePercent) > 0) {
      modifiers.damageMultipliers.push({ source: "手动·最终伤害提高", value: 1 + num(state.advanced.finalDamagePercent) / 100 });
    }
    const target = {
      defense: state.target.defense,
      artsResistance: state.target.artsResistance,
      elementalResistance: state.target.elementalResistance
    };
    const assumptions = [...effects.assumptions, ...transfers.notes];
    const omittedEffects = [...effects.omittedEffects];

    if (isPreset) {
      const preset = operators.buildPreset(state.operatorId, presetBuildOptions());
      const presetBaseMultipliers = (preset.modifiers?.damageMultipliers || []).map((item) => ({ ...item }));
      const presetExtraDamage = (preset.extraDamage || []).map((item) => ({ ...item }));
      const mergedModifiers = presetBaseMultipliers.length
        ? { ...modifiers, damageMultipliers: [...modifiers.damageMultipliers, ...presetBaseMultipliers] }
        : modifiers;
      return {
        ...preset,
        target,
        modifiers: mergedModifiers,
        stateModifiers: mergeStateModifiers(effects.stateModifiers, preset.stateModifiers),
        extraDamage: [...presetExtraDamage, ...effects.extraDamage],
        assumptions: [...preset.assumptions, ...assumptions],
        omittedEffects,
        meta: {
          attackSources: [...effects.attackSources, ...(preset.attackSources || [])],
          additionalSources: effects.additionalSources,
          speedSources: [...effects.speedSources, ...(preset.speedSources || [])],
          damageMultiplierSources: [...effects.damageMultiplierSources, ...presetBaseMultipliers],
          resistanceReduction: effects.modifiers.resistanceReduction
        }
      };
    }

    const custom = state.custom;
    const customAssumptions = ["自定义干员：未内置天赋/技能，按手填数值与盟约/装备叠加计算"];
    if (custom.normalAttackScale !== 100) customAssumptions.push(`普攻攻击力倍率 = ${custom.normalAttackScale}%`);
    return {
      baseAttack: num(custom.baseAttack),
      normalInterval: nullable(custom.normalInterval),
      skillAttackBonus: num(custom.skillAttackBonus),
      skillAttackMultiplier: num(custom.skillAttackMultiplier, 100),
      skillInterval: nullable(custom.skillInterval),
      skillDuration: nullable(custom.skillDuration),
      skillAttackCount: nullable(custom.skillAttackCount),
      normalHits: num(custom.normalHits, 1),
      skillHits: num(custom.skillHits, 1),
      normalDamageType: custom.normalDamageType,
      skillDamageType: custom.skillDamageType,
      normalAttackScale: num(custom.normalAttackScale, 100),
      skillAttackScale: num(custom.skillAttackScale, 100),
      target,
      modifiers,
      stateModifiers: effects.stateModifiers,
      extraDamage: effects.extraDamage,
      assumptions: [...customAssumptions, ...assumptions],
      omittedEffects,
      meta: {
        attackSources: effects.attackSources,
        additionalSources: effects.additionalSources,
        speedSources: effects.speedSources,
        damageMultiplierSources: effects.damageMultiplierSources,
        resistanceReduction: effects.modifiers.resistanceReduction
      }
    };
  }

  function bondLabel(id) {
    return (rules.findAlliance(id) || {}).name || ({ emptyShip: "协防干员", soloShip: "独行" })[id] || id;
  }

  function renderOperatorSummary() {
    const box = document.getElementById("operator-summary");
    if (!box) return;
    if (state.operatorId === "custom") {
      box.innerHTML = `<p class="hint">自定义干员：三项目标数值为「基础攻击力 / 技能加攻% / 技能倍率%」；盟约与装备仍自动叠加；装备位默认 2 个。</p>`;
      return;
    }
    const op = operators.get(state.operatorId);
    if (!op) return;
    const preset = operators.buildPreset(state.operatorId, presetBuildOptions());
    const b = preset.baseAttackBreakdown;
    const bondNames = (op.bonds || []).map(bondLabel);
    const factors = (b.baseAttackFactors || [])
      .filter((item) => Math.abs(item.value - 1) > 1e-9)
      .map((item) => ` → ${esc(item.source)} ×${Number(item.value).toFixed(2)}`)
      .join("");
    box.innerHTML = `
      <div class="summary-head"><strong>${esc(op.name)}</strong><span>${esc(op.className)} · ${esc(op.tier)} · ${esc(op.position || "地面")} · ${esc(bondNames.join(" / "))}</span></div>
      <p class="summary-line"><span>特性</span>${esc(op.trait)}</p>
      <p class="summary-line"><span>当前技能</span>${esc(preset.summary.skill)}</p>
      <p class="summary-line"><span>天赋</span>${esc(preset.summary.talent)}</p>
      <p class="summary-line"><span>模组</span>${esc(preset.summary.module)}</p>
      <p class="summary-foot">基础攻击力 ${format(b.leveled)}（${esc(["精英0", "精英1", "精英2"][b.elite])} ${b.level}级）+ 潜能 ${format(b.potentialAttack)} + 模组 ${format(b.moduleAttack)}${factors} = <strong>${format(preset.baseAttack)}</strong></p>`;
  }

  function listOrEmpty(items, emptyText) {
    return items && items.length
      ? `<ul>${items.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>`
      : `<p class="muted">${esc(emptyText)}</p>`;
  }

  function chipList(items, emptyText) {
    if (!items || !items.length) return `<span class="muted">${esc(emptyText)}</span>`;
    return items.map((item) => `<span class="chip">${esc(item.source)} <strong>+${formatPct(item.value)}${typeof item.value === "number" ? "%" : ""}</strong></span>`).join("");
  }

  function triggerList(items, formatter) {
    if (!items || !items.length) return "—";
    return `<ul class="trigger-list">${items.map((item) => `<li>${formatter(item)}</li>`).join("")}</ul>`;
  }

  function renderDirectSources(stateResult) {
    const sources = stateResult.extras.directSources || [];
    if (!sources.length) return `<p class="muted">当前没有直伤。</p>`;
    return `
      <div class="table-wrap table-wrap--wide">
        <table>
          <thead><tr><th>直伤来源</th><th>类型</th><th>形态</th><th>单次 / 每跳</th><th>频率与合计</th><th>DPS</th><th>伤害构成</th><th>触发的附加伤害</th></tr></thead>
          <tbody>
            ${sources.map((source) => {
              const isDot = source.kind === "dot";
              const frequency = isDot
                ? `${format(source.ticksPerSecond)} 跳/秒 · ${format(source.dps)}/秒`
                : `${format(source.hitsPerAttack)} 次/击 · ${format(source.perAttack)}/击`;
              const composition = isDot
                ? "固定持续伤害（非附加）"
                : `${formatPct(source.multiplier)}% × ${formatPct(source.attackScale)}% 攻击倍率`;
              const triggers = triggerList(source.triggers, (trigger) =>
                `${esc(trigger.source)}：${trigger.dps === null ? `${format(trigger.dph)}/击` : `${format(trigger.dps)}/秒`}`);
              return `
                <tr>
                  <td>${esc(source.source)}</td>
                  <td>${esc(DAMAGE_TYPE_LABELS[source.damageType] || source.damageType)}</td>
                  <td>${isDot ? "直伤持续伤害" : "主伤害"}</td>
                  <td>${format(source.perHit)}</td>
                  <td>${frequency}</td>
                  <td>${source.dps === null ? "—" : format(source.dps)}</td>
                  <td>${composition}</td>
                  <td class="trigger-cell">${triggers}</td>
                </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>`;
  }

  function renderExtras(extras) {
    const parts = extras.parts.filter((part) => !part.direct);
    if (!parts.length) return `<p class="muted">当前没有附加伤害。</p>`;
    const triggerNote = extras.directTriggerDps > 0
      ? `<p class="footer-note">直伤持续伤害跳数触发的附加伤害：${format(extras.directTriggerDps)}/秒（已计入 DPS，不计入单轮 / 单次 DPH）。</p>`
      : "";
    return `
      <div class="table-wrap table-wrap--wide">
        <table>
          <thead><tr><th>附加伤害来源</th><th>类型</th><th>触发方式</th><th>单次期望</th><th>频率与合计</th><th>直伤跳数额外触发 DPS</th><th>触发来源拆分</th><th>备注</th></tr></thead>
          <tbody>
            ${parts.map((part) => {
              const isDot = part.cadence === "perSecond";
              const frequency = isDot
                ? `${format(part.count)} 次/秒 · ${format(part.total)}/秒`
                : `${format(part.count)} 次/轮 · ${format(part.total)}/轮`;
              const triggers = part.directTriggers && part.directTriggers.length
                ? triggerList(part.directTriggers, (trigger) => {
                    const detail = trigger.directKind === "main"
                      ? `每次攻击 ×${format(trigger.countPerAttack)} 次`
                      : `${format(trigger.countPerSecond)} 次/秒`;
                    const dps = trigger.dps === null ? "未设间隔" : `${format(trigger.dps)}/秒`;
                    const accounting = trigger.directKind === "main" ? "（已含在频率与合计内）" : "（额外计入 DPS）";
                    return `${esc(trigger.directSource)}：${detail} → ${dps}${accounting}`;
                  })
                : isDot ? "固定附加持续伤害，不按直伤来源重复计算" : "—";
              return `
                <tr>
                  <td>${esc(part.source)}</td>
                  <td>${esc(DAMAGE_TYPE_LABELS[part.damageType] || part.damageType)}</td>
                  <td>${esc(CADENCE_LABELS[part.cadence] || part.cadence)}${part.probability !== 1 ? `（${formatPct(part.probability * 100)}%）` : ""}</td>
                  <td>${format(part.expected)}</td>
                  <td>${frequency}</td>
                  <td>${part.directTriggerDps > 0 ? `${format(part.directTriggerDps)}/秒` : "—"}</td>
                  <td class="trigger-cell">${triggers}</td>
                  <td class="note-cell">${esc(part.note || "")}</td>
                </tr>`;
            }).join("")}
          </tbody>
        </table>
      </div>${triggerNote}`;
  }

  function renderStateBlock(title, stateKey, stateResult, config) {
    const isSkill = stateKey === "skill";
    const intervalLabel = isSkill && config.skillDuration ? `技能时长 ${format(config.skillDuration)} 秒` : `攻击间隔 ${format(stateResult.interval)} 秒`;
    const dpsLabel = isSkill ? "技能期 DPS" : "平 A DPS";
    const dphLabel = isSkill ? (config.skillDuration ? "单次技能总伤" : "技能期单次伤害") : "每轮普攻 DPH";
    return `
      <div class="result-block">
        <h3>${esc(title)} <span class="tag">${esc(intervalLabel)}</span></h3>
        <div class="result-grid result-grid--4">
          <div class="metric metric--main"><span class="label">${dphLabel}</span><strong>${format(stateResult.dph)}</strong></div>
          <div class="metric"><span class="label">主伤害 DPH</span><strong>${format(stateResult.main.dph)}</strong></div>
          <div class="metric"><span class="label">附加伤害 DPH</span><strong>${format(stateResult.extras.dph)}</strong></div>
          <div class="metric metric--warn"><span class="label">${dpsLabel}</span><strong>${format(stateResult.dps)}</strong></div>
        </div>
        <p class="footer-note">最终攻击力 ${format(stateResult.attackPower)} · 主伤害命中 ${format(stateResult.main.hits)} 次 · 每击 ${format(stateResult.main.perHit)} · 持续伤害 ${format(stateResult.dotDps)}/秒${stateResult.extras.directTriggerDps > 0 ? ` · 直伤跳数触发附加伤害 ${format(stateResult.extras.directTriggerDps)}/秒` : ""}${stateResult.interval ? ` · 间隔 ${format(stateResult.interval)} 秒` : ""}</p>
        <h4>直伤</h4>
        ${renderDirectSources(stateResult)}
        <h4>附加伤害</h4>
        ${renderExtras(stateResult.extras)}
      </div>`;
  }

  function renderBossReference(result) {
    const boss = bosses.get(state.bossId);
    if (!boss) return "";
    const ttkFor = (dps) => (dps && dps > 0 ? `${format(boss.hp / dps)} 秒` : "—");
    const overCap = [];
    for (const part of result.skill.main.parts) {
      if (part.value > bosses.LEADER_DAMAGE_CAP) overCap.push(`${part.source} ${format(part.value)}`);
    }
    for (const part of result.skill.extras.parts) {
      if (part.expected > bosses.LEADER_DAMAGE_CAP) overCap.push(`${part.source} ${format(part.expected)}`);
    }
    return `
      <div class="result-block">
        <h3>Boss 击杀参考 <span class="tag">终极模拟 · 第 ${boss.round} 回合${boss.hidden ? " · 隐秘核心" : ""}</span></h3>
        <p class="footer-note">${esc(boss.name)}（${esc(boss.enemyId)}） · 生命 ${format(boss.hp)} · 防御 ${format(boss.defense)} · 法抗 ${formatPct(boss.artsResistance)}%</p>
        <div class="result-grid result-grid--4">
          <div class="metric metric--main"><span class="label">Boss 生命值</span><strong>${format(boss.hp)}</strong></div>
          <div class="metric"><span class="label">平 A DPS 击杀时间</span><strong>${ttkFor(result.normal.dps)}</strong></div>
          <div class="metric metric--warn"><span class="label">技能期 DPS 击杀时间</span><strong>${ttkFor(result.skill.dps)}</strong></div>
          <div class="metric"><span class="label">单次伤害上限</span><strong>${format(bosses.LEADER_DAMAGE_CAP)}</strong></div>
        </div>
        ${boss.notes.length ? `<p class="footer-note">特殊机制：${boss.notes.map(esc).join("；")}。</p>` : ""}
        ${overCap.length ? `<div class="notice notice--danger"><strong>触发单次伤害上限</strong>技能状态下 ${overCap.map(esc).join("、")} 超过 ${format(bosses.LEADER_DAMAGE_CAP)}，按游戏规则该次伤害不生效。此处仅提示，未截断上方计算结果。</div>` : `<p class="footer-note">Boss 单次伤害上限 ${format(bosses.LEADER_DAMAGE_CAP)}；单次超过该值时本次伤害不生效。</p>`}
      </div>`;
  }

  function renderResults(result) {
    const container = document.getElementById("result-content");
    if (!result.valid) {
      container.innerHTML = `<div class="notice notice--danger"><strong>输入有误</strong>${listOrEmpty(result.errors, "请检查输入。")}</div>`;
      return;
    }
    const config = result.config;
    const normalBreak = result.normal.attackBreakdown;
    const skillBreak = result.skill.attackBreakdown;
    const meta = config.meta || {};
    const attackSources = meta.attackSources || [];
    const additionalSources = meta.additionalSources || [];
    const speedSources = meta.speedSources || [];
    const multiplierSources = meta.damageMultiplierSources || [];
    const multiplierProduct = config.modifiers.damageMultipliers.reduce((total, item) => total * (typeof item === "number" ? item : Number(item.value)), 1);

    container.innerHTML = `
      <div class="formula-card">
        <div class="formula-line">
          <span>基础攻击力</span><strong>${format(normalBreak.base)}</strong>
          <small>白值 ${format(normalBreak.rawBaseAttack)} + 平加 ${format(normalBreak.baseAttackFlat)}</small>
        </div>
        <div class="formula-op">×</div>
        <div class="formula-line">
          <span>攻击力加成</span><strong>+${formatPct(normalBreak.attackPercent)}%</strong>
          <small>技能加攻 ${formatPct(num(config.skillAttackBonus))}% 已加入加算组</small>
        </div>
        <div class="formula-op">+</div>
        <div class="formula-line">
          <span>附加攻击力</span><strong>${format(normalBreak.additionalAttack)}</strong>
          <small>阿戈尔吞噬 / 鼓舞等最终加算</small>
        </div>
        <div class="formula-op">=</div>
        <div class="formula-line formula-line--result">
          <span>平 A 最终攻击力 / 技能最终攻击力</span>
          <strong>${format(result.attackPower.normal)} / ${format(result.attackPower.skill)}</strong>
          <small>技能倍率：${config.normalMainParts || config.skillMainParts ? "见下表各段" : `${formatPct(config.skillAttackMultiplier)}%`}</small>
        </div>
      </div>

      ${renderBossReference(result)}

      <div class="source-grid">
        <div class="source-box">
          <h4>攻击力加成来源（加算组）</h4>
          <div class="chip-row">${chipList(attackSources, "无")}</div>
          <p class="hint">技能加攻 +${formatPct(num(config.skillAttackBonus))}%${config.skillAttackBonus ? "" : "（当前技能无加攻）"}</p>
        </div>
        <div class="source-box">
          <h4>附加攻击力来源（最终加算）</h4>
          <div class="chip-row">${additionalSources.length ? additionalSources.map((item) => `<span class="chip">${esc(item.source)} <strong>+${format(item.value)}</strong></span>`).join("") : `<span class="muted">无</span>`}</div>
        </div>
        <div class="source-box">
          <h4>“造成的伤害提高”乘区（抗性后乘算）</h4>
          <div class="chip-row">${multiplierSources.length ? multiplierSources.map((item) => `<span class="chip">${esc(item.source)} <strong>×${format(item.value)}</strong></span>`).join("") : `<span class="muted">无</span>`}</div>
          <p class="hint">合计 ×${format(multiplierProduct)}；多个精准狙击镜等互相独立乘算。</p>
        </div>
        <div class="source-box">
          <h4>攻速来源</h4>
          <div class="chip-row">${speedSources.length ? speedSources.map((item) => `<span class="chip">${esc(item.source)} <strong>${typeof item.value === "number" ? `${item.value > 0 ? "+" : ""}${item.value}` : esc(item.value)}</strong></span>`).join("") : `<span class="muted">无</span>`}</div>
        </div>
      </div>

      ${renderStateBlock("平 A 状态", "normal", result.normal, config)}
      ${renderStateBlock("技能状态", "skill", result.skill, config)}

      <div class="result-block">
        <h3>计算假设</h3>
        <div class="notice notice--good">${listOrEmpty(result.assumptions, "没有额外假设。")}</div>
      </div>
      <div class="result-block">
        <h3>未计入效果</h3>
        <div class="notice">${listOrEmpty(result.omittedEffects, "当前选择没有需要提示的未计入效果。")}</div>
      </div>`;
  }

  function update() {
    renderOperatorSummary();
    const config = buildConfig();
    const result = calculator.calculate(config);
    renderResults(result);
  }

  function handleFormEvent(event) {
    const element = event.target;
    if (!element || !element.matches("input, select")) return;
    const previousOperator = state.operatorId;
    const previousStatus = state.presetStatus;
    applyControl(element);

    if (element.dataset.boss !== undefined) {
      syncTargetInputs();
      renderBossSummary();
      update();
      return;
    }
    if (element.dataset.freealliance !== undefined) {
      renderAllianceList();
      renderConditionFields();
      update();
      return;
    }
    if (element.dataset.equipSearch !== undefined) {
      state.equipmentSearch = element.value;
      refreshEquipmentOptions();
      return;
    }
    if (element.dataset.op === "operatorId") {
      if (operators.get(state.operatorId) && previousOperator !== state.operatorId) {
        state.skill = 0;
        applyPresetDefaults(state.presetStatus);
      }
      syncFreeAlliances(currentOperatorConfig());
      syncEquipmentSlots();
      state.equipmentSearch = "";
      ensureActiveConditions();
      renderOperatorFields();
      renderEquipmentFields();
      renderAllianceList();
      renderConditionFields();
      update();
      return;
    }
    if (element.dataset.equip !== undefined) {
      ensureActiveConditions();
      renderAllianceList();
      renderConditionFields();
      update();
      return;
    }
    if (element.dataset.op === "presetStatus") {
      if (previousStatus !== state.presetStatus) {
        applyPresetDefaults(state.presetStatus);
        syncEquipmentSlots();
        state.equipmentSearch = "";
        ensureActiveConditions();
      }
      renderOperatorFields();
      renderEquipmentFields();
      renderAllianceList();
      renderConditionFields();
      update();
      return;
    }
    if (element.dataset.op === "skill" || element.dataset.op === "module") {
      renderOperatorFields();
      update();
      return;
    }
    if (element.dataset.condition !== undefined) {
      if (element.type === "checkbox") renderConditionFields();
      update();
      return;
    }
    if (element.dataset.custom !== undefined || element.dataset.target !== undefined ||
        element.dataset.ts !== undefined || element.dataset.adv !== undefined ||
        element.dataset.ultimate !== undefined ||
        element.dataset.teameffect !== undefined ||
        element.dataset.op !== undefined) {
      update();
    }
  }

  function snapshot() {
    return {
      dataVersion: rules.DATA_VERSION,
      state
    };
  }

  function restore(data) {
    if (!data || data.dataVersion !== rules.DATA_VERSION || !data.state) {
      throw new Error("配置版本与当前数据版本不一致");
    }
    const restored = JSON.parse(JSON.stringify(data.state));
    if (!restored.freeAlliances) restored.freeAlliances = {};
    Object.assign(state, restored);
    delete state.alliances;
    state.equipmentSearch = "";
    syncEquipmentSlots();
    syncFreeAlliances(currentOperatorConfig());
    ensureActiveConditions();
    state.teamEffects = {
      ...Object.fromEntries((rules.teamEffects || []).map((item) => [item.id, false])),
      ...(state.teamEffects || {})
    };
    const restoredBoss = bosses.get(state.bossId) || bosses.list()[0];
    state.bossId = restoredBoss.id;
    state.target.defense = restoredBoss.defense;
    state.target.artsResistance = restoredBoss.artsResistance;
    state.target.elementalResistance = restoredBoss.elementalResistance;
    renderShell();
    bindButtons();
    update();
  }

  function bindButtons() {
    const copyButton = document.getElementById("copy-config");
    const pasteButton = document.getElementById("paste-config");
    if (!copyButton || !pasteButton) return;
    copyButton.addEventListener("click", async () => {
      const status = document.getElementById("config-status");
      try {
        await navigator.clipboard.writeText(JSON.stringify(snapshot(), null, 2));
        status.textContent = "已复制当前配置。";
      } catch {
        status.textContent = "复制失败：请检查浏览器剪贴板权限。";
      }
    });
    pasteButton.addEventListener("click", async () => {
      const status = document.getElementById("config-status");
      try {
        const data = JSON.parse(await navigator.clipboard.readText());
        restore(data);
        document.getElementById("config-status").textContent = "已恢复配置。";
      } catch (error) {
        status.textContent = `恢复失败：${error.message}`;
      }
    });
  }

  renderShell();
  bindButtons();
  app.addEventListener("input", handleFormEvent);
  app.addEventListener("change", handleFormEvent);
  update();
})(window);
