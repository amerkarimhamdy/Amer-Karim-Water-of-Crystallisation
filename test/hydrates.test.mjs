import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const H = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("the molar mass of the anhydrous salts", () => {
  close(H.molarMass('CuSO4'), 159.5, 1e-12, "copper sulphate");
  close(H.molarMass('Na2CO3'), 106, 1e-12, "sodium carbonate");
  close(H.molarMass('CaCl2'), 111, 1e-12, "calcium chloride");
  close(H.molarMass('MgSO4'), 120, 1e-12, "magnesium sulphate");
  assert.throws(() => H.molarMass('CuSO4X'), /مش في الجدول/);
});

test("the water lost as a percentage of the hydrate", () => {
  close(H.waterPercent(249.5, 159.5), 36.07, 0.01, "copper sulphate pentahydrate is about 36 % water");
  assert.throws(() => H.waterPercent(100, 120), /لازم تكون أقل/);
});

test("the waters of crystallisation from a lab mass loss", () => {
  const r = H.watersOfCrystallisation(249.5, 159.5, 'CuSO4');
  close(r.n, 5, 1e-9, "five waters");
  assert.equal(r.nearestWhole, 5);
  assert.equal(r.closeToWhole, true);
  close(r.anhydrousMolarMass, 159.5, 1e-12, "the anhydrous molar mass");
});

test("a measurement that does not land on a whole number says so", () => {
  const r = H.watersOfCrystallisation(200, 159.5, 'CuSO4');
  assert.equal(r.closeToWhole, false, "about 2.6 waters is not a formula");
});

test("the formula written with its water", () => {
  assert.equal(H.hydrateFormula('CuSO4', 5), 'CuSO4·5H2O');
  assert.equal(H.hydrateFormula('Na2CO3', 10), 'Na2CO3·10H2O');
  assert.equal(H.hydrateFormula('CuSO4', 1), 'CuSO4·H2O');
  assert.throws(() => H.hydrateFormula('CuSO4', 0), /من 1 وطالع/);
});

test("the molar mass of the hydrate itself", () => {
  close(H.hydrateMolarMass('CuSO4', 5), 249.5, 1e-12, "the pentahydrate");
  close(H.hydrateMolarMass('Na2CO3', 10), 286, 1e-12, "washing soda");
  assert.throws(() => H.hydrateMolarMass('CuSO4', 2.5), /عدد صحيح/);
});

test("bad input is refused, not guessed", () => {
  assert.throws(() => H.counts(''), /اكتب صيغة/);
  assert.throws(() => H.counts('Ca(OH2'), /قوس مش مقفول/);
  assert.throws(() => H.waterPercent(0, 10), /أكبر من صفر/);
  assert.throws(() => H.watersOfCrystallisation(249.5, 159.5, 'Xx2'), /مش في الجدول/);
});