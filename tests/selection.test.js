const test = require("node:test");
const assert = require("node:assert/strict");
const selection = require("../src/selection.js");
const operatorData = require("../src/data/operators.js");

const degen = operatorData.operators.degenbrecher;

test("native bonds are always included and cannot be unchecked", () => {
  assert.deepEqual(selection.normalize([], degen), ["kazimierz", "kjerag", "lethania"]);
  assert.deepEqual(
    selection.toggle(["kazimierz", "kjerag", "lethania"], "kazimierz", false, degen),
    ["kazimierz", "kjerag", "lethania"]
  );
  assert.equal(selection.isNative("kjerag", degen), true);
  assert.equal(selection.isNative("yan", degen), false);
});

test("transfer-requiring alliances are limited to transferSlots", () => {
  let selected = selection.toggle(["kazimierz", "kjerag", "lethania"], "yan", true, degen);
  assert.deepEqual(selected, ["kazimierz", "kjerag", "lethania", "yan"]);
  selected = selection.toggle(selected, "sargon", true, degen);
  assert.deepEqual(selected, ["kazimierz", "kjerag", "lethania", "sargon"]);
  assert.equal(selection.transferSelected(selected, degen).length, 1);
  assert.equal(selection.transferSlots(degen), 1);
});

test("free alliances do not consume transfer slots", () => {
  assert.equal(selection.isFree("skillful"), true);
  assert.equal(selection.isFree("sunt"), true);
  assert.equal(selection.isFree("yan"), false);
  let selected = selection.toggle(["kazimierz", "kjerag", "lethania"], "yan", true, degen);
  selected = selection.toggle(selected, "skillful", true, degen);
  selected = selection.toggle(selected, "sunt", true, degen);
  assert.ok(selected.includes("yan"));
  assert.ok(selected.includes("skillful"));
  assert.ok(selected.includes("sunt"));
});

test("transferSlots is configurable per operator (e.g. 大丑 can transfer 5)", () => {
  const flexible = { bonds: [], transferSlots: 5 };
  const all = ["yan", "sargon", "victoria", "kjerag", "egir", "siracusa", "kazimierz"];
  let selected = selection.normalize(all, flexible);
  assert.equal(selected.length, 5);
  assert.deepEqual(selected, all.slice(2));
  selected = selection.toggle(selected, "ursus", true, flexible);
  assert.equal(selected.length, 5);
  assert.ok(selected.includes("ursus"));
  assert.equal(selection.transferSlots(flexible), 5);
  assert.equal(selection.transferSlots(undefined), 1);
});

test("switching operator drops old native bonds and carries over transfers", () => {
  const custom = { bonds: [], transferSlots: 1 };
  let selected = selection.toggle(["kazimierz", "kjerag", "lethania"], "yan", true, degen);
  const toCustom = selection.switchOperator(selected, degen, custom);
  assert.deepEqual(toCustom, ["yan"]);
  const backToDegen = selection.switchOperator(toCustom, custom, degen);
  assert.deepEqual(backToDegen, ["kazimierz", "kjerag", "lethania", "yan"]);
});
