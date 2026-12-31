# 卫戍协议·规程伤害计算器

单文件静态 HTML 伤害计算器，参考 PRTS Wiki 的《明日方舟：卫戍协议·规程》规则。

## 使用

直接双击打开 `index.html`，无需后端、构建工具或网络连接。

当前数据版本：规程·序列Ⅰ，包含 2026-12-23 的 1.0.2 调整。

## 计算范围

- 单干员、单目标；
- 物理、法术、元素、真实伤害；
- 最多两件装备；
- 盟约条件由用户直接声明满足；
- 概率效果按长期期望值；
- 展示主攻击、附加伤害、DPH、技能期间 DPS 和平 A DPS。

第一版不模拟技能循环、多目标、完整编队、逐帧触发、元素损伤爆发过程和复杂时间轴。

## 测试

如果本机安装 Node.js，可在项目目录运行：

```powershell
node --test tests/*.test.js
```

## 目录

- `index.html`：可直接打开的入口；
- `src/calculator.js`：纯函数计算核心；
- `src/rules.js`：盟约与装备规则数据；
- `src/ui.js`：界面交互；
- `src/styles.css`：页面样式；
- `docs/superpowers/specs/`：设计规格；
- `docs/superpowers/plans/`：实现计划。
