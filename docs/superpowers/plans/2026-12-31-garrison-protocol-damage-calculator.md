# 卫戍协议·规程伤害计算器 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个无需后端、双击即可运行的单干员单目标伤害计算器，支持盟约、最多两件装备、四类伤害、附加伤害、概率期望、DPH 和两种 DPS。

**Architecture:** 使用独立目录中的静态 `index.html`，将规则数据、纯函数计算核心和界面逻辑分成 HTML 内的独立脚本模块。先用无 DOM 依赖的计算函数固定公式，再由界面读取输入、渲染结果和复制配置；规则数据包含版本、来源、条件和未计入说明。

**Tech Stack:** HTML5、CSS、原生 JavaScript（ES2022）、Node.js 自带测试运行方式或浏览器控制台脚本、Git。

**Spec:** `docs/superpowers/specs/2026-12-31-garrison-protocol-damage-calculator-design.md`

## Global Constraints

- 第一版保持单干员、单目标，不模拟完整战斗时间轴。
- 盟约条件由用户直接声明满足，不模拟条件达成过程。
- 装备槽位为零至两件；规则数据以 PRTS「规程·序列Ⅰ」为版本边界。
- 计算结果必须区分主攻击、确定性附加伤害、概率期望附加伤害和未计入效果。
- 支持物理、法术、元素、真实四种伤害类型。
- 提供技能期间 DPS 和平 A DPS，不计算技能循环平均 DPS。
- 维多利亚基础伤害提升计入；六人维多利亚逐件装备加攻不计入。
- 奥术和伊比利亚骨刺刀附加伤害不能由附加伤害再次触发。
- 规则无法可靠表达时必须显示未计入原因，不能静默忽略。
- 不改造工作区内现有的 `Essay-Judge` 项目。

---

### Task 1: 初始化独立项目与 Git 仓库

**Files:**
- Create: `garrison-protocol-calculator/index.html`
- Create: `garrison-protocol-calculator/tests/README.md`
- Create: `garrison-protocol-calculator/.gitignore`
- Create: `garrison-protocol-calculator/README.md`

**Interfaces:**
- Produces: 可直接打开的 HTML 入口文件和独立 Git 仓库。

- [ ] **Step 1: 创建最小可打开 HTML**

创建 `index.html`，包含页面标题、根容器和空的脚本加载入口；页面打开时显示“卫戍协议·规程伤害计算器”。

- [ ] **Step 2: 添加项目说明和忽略规则**

`README.md` 说明双击打开方式、当前规则版本和不支持的复杂机制。`.gitignore` 忽略编辑器临时文件、系统文件和测试输出。

- [ ] **Step 3: 初始化 Git**

运行：

```powershell
git init
git add index.html README.md .gitignore docs
git commit -m "chore: initialize garrison protocol calculator"
```

预期：仓库存在，初始提交包含设计规格和计划。

### Task 2: 建立纯函数伤害计算核心

**Files:**
- Create: `garrison-protocol-calculator/src/calculator.js`
- Create: `garrison-protocol-calculator/tests/calculator.test.js`
- Modify: `garrison-protocol-calculator/index.html`

**Interfaces:**
- Consumes: `CalculatorConfig`
- Produces: `calculate(config)`，返回 `CalculationResult`
- Exports/attaches: `window.GarrisonCalculator.calculate` 和 `window.GarrisonCalculator.validate`

`CalculatorConfig` 至少包含：

```js
{
  baseAttack: number,
  normalInterval: number | null,
  skillAttackBonus: number,
  skillAttackMultiplier: number,
  skillInterval: number | null,
  skillDuration: number | null,
  skillAttackCount: number | null,
  normalHits: number,
  skillHits: number,
  normalDamageType: "physical" | "arts" | "elemental" | "true",
  skillDamageType: "physical" | "arts" | "elemental" | "true",
  target: {
    defense: number,
    artsResistance: number,
    elementalResistance: number
  },
  modifiers: {
    attackFlat: number,
    attackPercent: number,
    finalDamagePercent: number,
    attackSpeedPercent: number,
    fixedPenetration: Partial<Record<DamageType, number>>,
    percentPenetration: Partial<Record<DamageType, number>>
  },
  extraDamage: DamagePart[],
  assumptions: string[],
  omittedEffects: string[]
}
```

- [ ] **Step 1: 写基础失败测试**

在 `tests/calculator.test.js` 中先写断言：

```js
const result = calculate({
  baseAttack: 100,
  skillAttackBonus: 0,
  skillAttackMultiplier: 100,
  normalDamageType: "physical",
  skillDamageType: "physical",
  target: { defense: 0, artsResistance: 0, elementalResistance: 0 },
  modifiers: emptyModifiers(),
  extraDamage: [],
  normalHits: 1,
  skillHits: 1,
  normalInterval: 1,
  skillInterval: 1,
  skillDuration: null,
  skillAttackCount: null,
  assumptions: [],
  omittedEffects: []
});

assert.equal(result.normal.main.dph, 100);
assert.equal(result.skill.main.dph, 100);
```

- [ ] **Step 2: 实现输入校验和基础结算**

实现 `validate(config)`、`calculate(config)`、`resolveAttackPower()`、`resolveInterval()`、`resolveDamage()`。百分比输入统一使用“100 表示 100%”的 UI 约定，函数内部转换为比例。

- [ ] **Step 3: 添加四类伤害和保底测试**

测试物理扣防、法术减抗、元素减抗、真实伤害，以及物理/法术/元素的 5% 基本伤害保底；测试固定穿透先于百分比穿透。

- [ ] **Step 4: 添加多段逐段结算测试**

用两个不同防御下限场景验证：多段伤害必须逐段结算后相加，不能合并倍率后只扣一次防御。

- [ ] **Step 5: 添加 DPS 测试**

验证：

```js
assert.equal(result.normal.dps, result.normal.dph / result.normal.interval);
assert.equal(result.skill.dps, result.skill.dph / result.skill.interval);
```

窗口攻击次数和持续时间存在时，验证使用 `dph * attackCount / duration`，不再重复套用攻速。

- [ ] **Step 6: 运行测试并提交**

运行：

```powershell
node --test tests/calculator.test.js
```

预期：全部通过。提交：

```powershell
git add src/calculator.js tests/calculator.test.js index.html
git commit -m "feat: add damage calculation core"
```

### Task 3: 建立盟约与装备规则数据

**Files:**
- Create: `garrison-protocol-calculator/src/rules.js`
- Create: `garrison-protocol-calculator/tests/rules.test.js`
- Modify: `garrison-protocol-calculator/index.html`

**Interfaces:**
- Produces: `window.GarrisonRules`
- `GarrisonRules.alliances`：盟约数据数组
- `GarrisonRules.equipment`：装备数据数组
- `GarrisonRules.getActiveEffects(selection)`：返回标准化效果和说明

- [ ] **Step 1: 写规则数据结构测试**

验证每条数据都有 `id`、`name`、`version`、`source`、`status` 和 `effects`；每件装备有 `tier` 和 `slotCompatible`。

- [ ] **Step 2: 添加常用输出盟约**

先加入会影响输出的盟约数据和条件字段，至少覆盖：

- 维多利亚基础伤害提升；
- 奥术附加法术伤害；
- 卡西米尔附加真实伤害或部署层数相关输出；
- 谢拉格的目标状态相关输出；
- 莱塔尼亚攻速/法术相关输出；
- 精准、独行、绝技等攻击/穿透/伤害效果。

每条数据都带来源和“已核实/说明项/未计入”状态。

- [ ] **Step 3: 添加优先装备**

先加入直接影响 DPH/DPS 的装备，至少覆盖：

- 维式重锤及其进阶形态；
- 阿戈尔重刃；
- 加速维式重锤；
- 激光发射器；
- 精准狙击镜；
- 铳骑之威；
- 伊比利亚骨刺刀基础/进阶。

生存、费用和不影响输出的装备保留说明或标记为未计入。

- [ ] **Step 4: 实现效果组合**

实现条件开关、层数、目标状态、装备品质、固定/百分比穿透、附加伤害和概率期望；确保奥术与骨刺刀不互相触发。

- [ ] **Step 5: 运行规则测试并提交**

运行：

```powershell
node --test tests/rules.test.js tests/calculator.test.js
```

提交：

```powershell
git add src/rules.js tests/rules.test.js index.html
git commit -m "feat: add alliance and equipment rules"
```

### Task 4: 完成单文件界面

**Files:**
- Create: `garrison-protocol-calculator/src/ui.js`
- Create: `garrison-protocol-calculator/src/styles.css`
- Modify: `garrison-protocol-calculator/index.html`

**Interfaces:**
- Consumes: `GarrisonCalculator.calculate`
- Consumes: `GarrisonRules.alliances`, `GarrisonRules.equipment`, `GarrisonRules.getActiveEffects`
- Produces: 可直接双击运行的完整计算器界面

- [ ] **Step 1: 创建输入表单**

添加干员/技能、目标、盟约、两个装备槽和条件假设区域。核心输入包括基础攻击力、技能加攻、技能倍率、平 A/技能攻击间隔和伤害类型。

- [ ] **Step 2: 创建盟约和装备选择**

下拉框选项来自规则数据；选中条目后动态显示层数、人数、目标状态、距离和品质字段。装备槽允许空值。

- [ ] **Step 3: 接入即时计算**

监听 `input`、`change` 和条件开关事件，构造 `CalculatorConfig`，调用纯函数计算核心，并将校验错误显示到字段旁。

- [ ] **Step 4: 渲染结果和解释**

结果区展示最终攻击力、主攻击 DPH、附加 DPH、必现 DPH、期望 DPH、技能期间 DPS、平 A DPS、伤害类型拆解、盟约/装备贡献、假设和未计入效果。

- [ ] **Step 5: 实现配置复制**

复制按钮将 JSON 配置写入剪贴板；粘贴配置按钮读取 JSON、校验字段并恢复表单。配置必须包含数据版本、盟约层数、触发假设和装备品质。

- [ ] **Step 6: 添加响应式样式**

桌面端使用三栏布局；窄屏变为单栏；错误、警告和结果卡片使用清晰的颜色和文本，不依赖图标表达唯一含义。

- [ ] **Step 7: 本地打开验收并提交**

直接打开 `index.html`，验证输入变化、条件切换、装备品质和复制恢复。提交：

```powershell
git add index.html src/ui.js src/styles.css
git commit -m "feat: add calculator interface"
```

### Task 5: 完成端到端验收和文档

**Files:**
- Modify: `garrison-protocol-calculator/README.md`
- Modify: `garrison-protocol-calculator/tests/README.md`
- Create: `garrison-protocol-calculator/tests/fixtures.md`

**Interfaces:**
- Consumes: 完整静态 HTML 计算器
- Produces: 可复核的手算样例、测试说明和最终 Git 提交

- [ ] **Step 1: 添加手算样例**

在 `tests/fixtures.md` 中记录无盟约、物理扣防、法术减抗、真实伤害、多段保底、奥术和骨刺刀组合的输入与预期输出。

- [ ] **Step 2: 运行全部自动测试**

运行：

```powershell
node --test tests/*.test.js
```

预期：全部通过。

- [ ] **Step 3: 进行浏览器验收**

打开 `index.html`，检查：

- 页面无需网络即可打开；
- 空输入和非法输入有字段级提示；
- 输入变化会即时更新；
- 主攻击、附加伤害和期望值分开显示；
- 未计入效果会显示原因；
- 复制配置后恢复结果一致；
- 移动端窗口下核心字段仍可操作。

- [ ] **Step 4: 更新 README**

写明运行方式、数据版本、计算口径、条件效果口径、DPH/DPS 定义和未支持项。

- [ ] **Step 5: 提交最终版本**

```powershell
git add README.md tests
git commit -m "docs: document calculator usage and fixtures"
```

### Task 6: 版本检查与交付

**Files:**
- Modify: `garrison-protocol-calculator/README.md` if needed

- [ ] **Step 1: 检查 Git 状态**

运行：

```powershell
git status --short
git log --oneline --decorate -5
```

预期：没有未提交的实现文件，提交历史包含初始化、计算核心、规则数据、界面和文档。

- [ ] **Step 2: 检查入口文件**

确认 `index.html`、`src/calculator.js`、`src/rules.js`、`src/ui.js` 和 `src/styles.css` 都存在，并且 `index.html` 不依赖网络资源。

- [ ] **Step 3: 输出交付摘要**

说明已实现内容、测试命令、浏览器验收结果、规则版本和仍未支持的复杂机制；不把“未计入”效果描述成已实现。
