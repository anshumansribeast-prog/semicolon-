import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { readKnowledgeAccount } from "../server/lib/knowledge-account.js";

const account = readKnowledgeAccount();
assert.equal(account.personas.length, 3);
for (const persona of account.personas) {
  assert.equal(persona.learned + persona.remaining, persona.total, persona.id);
  assert.equal(persona.gained, persona.learned, persona.id);
}
const beast = account.personas.find((p) => p.id === "beast");
const axiom = account.personas.find((p) => p.id === "axiom");
const helper = account.personas.find((p) => p.id === "helper");
assert.equal(beast.site, "cosmos");
assert.equal(axiom.site, "semicolon");
assert.equal(helper.site, "semicolon");
assert.equal(account.sites.length, 2);
assert.ok(beast.learned > 30);
assert.ok(beast.remaining > 0);
assert.ok(axiom.learned > 20);
assert.ok(axiom.remaining > 0);
assert.equal(helper.defaultName, "Henwin");
assert.equal(helper.learned, 0);
assert.equal(helper.remaining, helper.lessons.length);
assert.ok(helper.lessons.includes("semicolon-story"));
assert.equal(account.totalGained, beast.gained + axiom.gained + helper.gained);

assert.equal(existsSync("ada.html"), false, "ada.html must be removed from Cosmos");
assert.equal(existsSync("knowledge.html"), false, "knowledge.html must be replaced by observatory.html");

const page = readFileSync("observatory.html", "utf8");
assert.equal((page.match(/class="lesson-code"/g) || []).length, 9);
assert.match(page, /id="semicolon-story"/);
assert.match(page, /data-knowledge-account/);
assert.match(readFileSync("account.html", "utf8"), /data-knowledge-account="cosmos"/);

console.log("Knowledge account tests passed", {
  beast: beast.learned + "/" + beast.total,
  axiom: axiom.learned + "/" + axiom.total,
  helper: helper.remaining,
});
