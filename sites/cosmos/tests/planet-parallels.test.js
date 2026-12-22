import test from "node:test";
import assert from "node:assert/strict";
import {
  COSMOS_PLANETS_3D,
  findPlanetById,
  findNearestPlanet,
  buildSemicolonDeepLink
} from "../js/planet-parallels.js";

test("COSMOS_PLANETS_3D includes Sun and all 8 planets with Semicolon parallels", () => {
  assert.equal(COSMOS_PLANETS_3D.length, 9);
  for (const p of COSMOS_PLANETS_3D) {
    assert.ok(p.id && p.name, "Planet must have id and name");
    assert.ok(p.semicolon && p.semicolon.concept && p.semicolon.codeSnippet, `Planet ${p.name} missing Semicolon parallel`);
  }
});

test("findPlanetById resolves known planets and returns null for unknown", () => {
  const saturn = findPlanetById("saturn");
  assert.equal(saturn?.name, "Saturn");
  assert.equal(saturn?.hasRings, true);
  assert.equal(findPlanetById("pluto-missing"), null);
});

test("findNearestPlanet detects closest body within scan threshold", () => {
  const bodies = [
    { planet: findPlanetById("earth"), x: 24, y: 0, z: 0, size: 1.55 },
    { planet: findPlanetById("mars"), x: 32, y: 0, z: 0, size: 1.2 }
  ];
  const hit = findNearestPlanet({ x: 25, y: 0, z: 1, bodies }, 10);
  assert.equal(hit?.planet.id, "earth");

  const miss = findNearestPlanet({ x: 200, y: 0, z: 200, bodies }, 10);
  assert.equal(miss, null);
});

test("buildSemicolonDeepLink formats valid query params for Semicolon AI", () => {
  const jupiter = findPlanetById("jupiter");
  const url = buildSemicolonDeepLink(jupiter);
  assert.ok(url.startsWith("/semicolon/pages/axiom.html?"));
  assert.ok(url.includes("planet=Jupiter"));
  assert.ok(url.includes("pipeline=beast-cosmos"));
});
