const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const bosses = require("../src/bosses.js");

test("contains the 16 ultimate-mode leaders across rounds 14 and 15", () => {
  assert.equal(bosses.MODE.id, "mode_multi_abyss");
  assert.equal(bosses.MODE.name, "终极模拟");
  assert.equal(bosses.list().length, 16);
  assert.equal(bosses.byRound(14).length, 10);
  assert.equal(bosses.byRound(15).length, 6);
  assert.equal(bosses.byRound(14).every((boss) => boss.hidden === false), true);
  assert.equal(bosses.byRound(15).every((boss) => boss.hidden === true), true);
  assert.equal(new Set(bosses.list().map((boss) => boss.id)).size, 16);
  for (const boss of bosses.list()) {
    assert.ok(boss.name && boss.enemyId);
    assert.ok(boss.hp > 0 && boss.defense >= 0 && boss.artsResistance >= 0);
  }
});

test("uses 1.0.2 activity-table blood values for the ultimate mode", () => {
  assert.equal(bosses.get("boss_1").hp, 6501000);
  assert.equal(bosses.get("boss_2").hp, 3037500);
  assert.equal(bosses.get("boss_3").hp, 6615000);
  assert.equal(bosses.get("boss_4").hp, 6555000);
  assert.equal(bosses.get("boss_6").hp, 5827500);
  assert.equal(bosses.get("boss_7").hp, 6666000);
  assert.equal(bosses.get("boss_11").hp, 3990000);
  assert.equal(bosses.get("boss_12").hp, 6225000);
  assert.equal(bosses.get("boss_13").hp, 3465000);
  assert.equal(bosses.get("boss_17").hp, 2486250);
  assert.equal(bosses.get("boss_8").hp, 10773000);
  assert.equal(bosses.get("boss_9").hp, 8073000);
  assert.equal(bosses.get("boss_10").hp, 14079000);
  assert.equal(bosses.get("boss_14").hp, 8229375);
  assert.equal(bosses.get("boss_15").hp, 10644750);
  assert.equal(bosses.get("boss_16").hp, 8196875);
});

test("uses the PRTS special-version defense and resistance values", () => {
  assert.deepEqual(
    [bosses.get("boss_4").defense, bosses.get("boss_4").artsResistance],
    [500, 40]
  );
  assert.deepEqual(
    [bosses.get("boss_7").defense, bosses.get("boss_7").artsResistance],
    [500, 35]
  );
  assert.deepEqual(
    [bosses.get("boss_17").defense, bosses.get("boss_17").artsResistance],
    [1000, 10]
  );
  assert.deepEqual(
    [bosses.get("boss_8").defense, bosses.get("boss_8").artsResistance],
    [1200, 30]
  );
  assert.equal(bosses.get("boss_1").artsResistance, 25);
  assert.equal(bosses.get("boss_2").artsResistance, 60);
  assert.equal(bosses.get("boss_6").defense, 1030);
});

test("returns null for custom and unknown ids", () => {
  assert.equal(bosses.get("custom"), null);
  assert.equal(bosses.get("missing"), null);
  assert.equal(bosses.get(undefined), null);
});

test("index.html loads the boss config before the UI script", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const bossIndex = html.indexOf("src/bosses.js");
  const uiIndex = html.indexOf("src/ui.js");
  assert.ok(bossIndex > 0);
  assert.ok(uiIndex > bossIndex);
});
