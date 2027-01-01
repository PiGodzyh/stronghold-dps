const test = require("node:test");
const assert = require("node:assert/strict");
const selection = require("../src/selection.js");
const operatorData = require("../src/data/operators.js");
const rules = require("../src/rules.js");

const degen = operatorData.operators.degenbrecher;
const ground = { bonds: [], position: "地面" };
const high = { bonds: [], position: "高台" };
const eq = (...ids) => ids.map((id) => ({ id, tier: "base" }));

test("native bonds are always active and cannot be removed", () => {
  assert.deepEqual(selection.activeAlliances(degen, [], []), ["kazimierz", "kjerag", "lethania"]);
  assert.equal(selection.isNative("kjerag", degen), true);
  assert.equal(selection.isNative("yan", degen), false);
});

test("olga natively carries ursus and skillful, and her native bonds do not double-count transfers", () => {
  const olga = operatorData.operators.olga;
  assert.deepEqual(selection.activeAlliances(olga, [], []), ["ursus", "skillful"]);
  assert.equal(selection.isNative("ursus", olga), true);
  assert.equal(selection.isNative("skillful", olga), true);
  const derived = selection.deriveTransfers(eq("shapeshifter", "ursusBreather"), olga);
  assert.deepEqual(derived.ids, []);
  assert.match(derived.notes[0], /已由干员自带/);
});

test("transfer alliances require both shapeshifter and a mapped partner", () => {
  assert.deepEqual(selection.deriveTransfers(eq("yanKnife"), degen).ids, []);
  const withCatalyst = selection.deriveTransfers(eq("shapeshifter", "yanKnife"), degen);
  assert.deepEqual(withCatalyst.ids, ["yan"]);
  assert.equal(withCatalyst.sources.yan, "yanKnife");
  assert.deepEqual(withCatalyst.notes, []);
  assert.deepEqual(
    selection.activeAlliances(degen, eq("shapeshifter", "yanKnife"), []),
    ["kazimierz", "kjerag", "lethania", "yan"]
  );
});

test("the whole 维式重锤 series maps to victoria", () => {
  for (const id of ["hammer", "trembleHammer", "solidHammer", "fastHammer", "burnHammer", "electricHammer", "ultimateHammer"]) {
    assert.deepEqual(selection.deriveTransfers(eq("shapeshifter", id), degen).ids, ["victoria"], id);
  }
});

test("every transfer-required alliance can be derived from its mapped equipment", () => {
  const expected = {
    yanKnife: "yan",
    sargonTea: "sargon",
    agorBlade: "egir",
    siracusaSuit: "siracusa",
    ursusBreather: "ursus",
    boneKnife: "iberia",
    lethaniaDrum: "lethania",
    kazimierzFlag: "kazimierz",
    kjeragIce: "kjerag",
    scope: "preci",
    raidGrenade: "raid",
    arcaneArray: "arcane"
  };
  for (const [equipment, alliance] of Object.entries(expected)) {
    assert.deepEqual(selection.activeAlliances(ground, eq("shapeshifter", equipment), []), [alliance], equipment);
  }
});

test("transfer notes explain missing catalyst, missing partner and native overlap", () => {
  assert.match(selection.deriveTransfers(eq("yanKnife"), ground).notes[0], /变形同构体/);
  assert.match(selection.deriveTransfers(eq("shapeshifter"), ground).notes[0], /未搭配可转职装备/);
  assert.match(selection.deriveTransfers(eq("shapeshifter", "kazimierzFlag"), degen).notes[0], /已由干员自带/);
});

test("free alliances are selected separately from transfer alliances", () => {
  assert.deepEqual(selection.freeAlliances(ground).map((item) => item.id), ["skillful", "sunt"]);
  assert.deepEqual(selection.freeAlliances(high).map((item) => item.id), ["preci", "skillful", "sunt"]);
  assert.equal(selection.isFree("skillful", ground), true);
  assert.equal(selection.isFree("sunt", ground), true);
  assert.equal(selection.isFree("preci", high), true);
  assert.equal(selection.isFree("preci", ground), false);
  assert.deepEqual(
    selection.activeAlliances(ground, [], ["skillful", "sunt", "preci"]),
    ["skillful", "sunt"]
  );
  assert.deepEqual(
    selection.activeAlliances(high, [], ["preci", "skillful"]),
    ["preci", "skillful"]
  );
  assert.deepEqual(selection.toggleFree([], "preci", true, ground), []);
  assert.deepEqual(selection.toggleFree([], "preci", true, high), ["preci"]);
});

test("precision is free for high-ground operators and equipment-only for ground operators", () => {
  assert.equal(selection.acquireOf("preci", high), "free");
  assert.equal(selection.acquireOf("preci", ground), "transfer");
  assert.deepEqual(selection.activeAlliances(ground, eq("shapeshifter", "scope"), []), ["preci"]);
  assert.deepEqual(selection.activeAlliances(high, eq("shapeshifter", "scope"), ["preci"]), ["preci"]);
  assert.deepEqual(selection.deriveTransfers(eq("shapeshifter", "scope"), high).ids, ["preci"]);
});

test("multiple transfer alliances are determined by equipment without a quota", () => {
  assert.equal("transferSlots" in selection, false);
  const derived = selection.deriveTransfers(eq("shapeshifter", "yanKnife", "sargonTea", "agorBlade"), ground);
  assert.deepEqual(derived.ids, ["yan", "sargon", "egir"]);
  assert.deepEqual(derived.notes, []);
});

test("derived alliance list feeds the rules engine together with equipment effects", () => {
  const equipment = eq("shapeshifter", "yanKnife");
  const active = selection.activeAlliances(degen, equipment, ["skillful"]);
  assert.deepEqual(active, ["kazimierz", "kjerag", "lethania", "yan", "skillful"]);
  const effects = rules.getActiveEffects({
    alliances: active,
    equipment,
    conditions: { "yan.layers": 10, "yan.six": true, "skillful.layers": 10 },
    targetStates: { frozen: true }
  });
  assert.equal(effects.attackSources.find((item) => item.source === "炎").value, 32);
  assert.equal(effects.attackSources.find((item) => item.source.includes("炎国短刀")).value, 50);
  assert.equal(effects.speedSources.find((item) => item.source === "灵巧").value, 20);
});

test("acrbot elite has 6 equipment slots and can derive five transfers from one shapeshifter", () => {
  const acrbot = operatorData.operators.acrbot;
  assert.equal(acrbot.isCooperate, true);
  assert.ok(acrbot.bonds.includes("emptyShip"));
  assert.equal(acrbot.presets.normal.equipmentSlots, 4);
  assert.equal(acrbot.presets.elite.equipmentSlots, 6);
  const gear = eq("shapeshifter", "yanKnife", "sargonTea", "agorBlade", "boneKnife", "arcaneArray");
  assert.equal(gear.length, 6);
  const derived = selection.deriveTransfers(gear, acrbot);
  assert.deepEqual(derived.ids, ["yan", "sargon", "egir", "iberia", "arcane"]);
  assert.deepEqual(derived.notes, []);
  assert.deepEqual(
    selection.activeAlliances(acrbot, gear, []),
    ["yan", "sargon", "egir", "iberia", "arcane"]
  );
});
