const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { SYSTEM_INSTRUCTION } = require("../src/ai/skill.cjs");

const root = path.resolve(__dirname, "../..");

test("the project SKILL.md stays synchronized with the runtime instruction", () => {
  const skillPath = path.join(root, "skills", "hasta-egitimi-asistani", "SKILL.md");
  const skill = fs.readFileSync(skillPath, "utf8");
  const body = skill
    .replace(/\r\n/g, "\n")
    .replace(/^---\n[\s\S]*?\n---\n/, "")
    .trim();

  assert.equal(body, SYSTEM_INSTRUCTION.trim());
});

test("similar education recommendations reference existing, distinct records", () => {
  const data = require("../src/data/veri.json").egitimler;
  const similar = require("../src/data/benzerler.json");
  const ids = new Set(data.map((record) => record.id));

  assert.deepEqual(Object.keys(similar).sort(), [...ids].sort());
  for (const [id, recommendations] of Object.entries(similar)) {
    assert.ok(recommendations.length > 0);
    assert.ok(recommendations.length <= 3);
    assert.equal(new Set(recommendations).size, recommendations.length);
    assert.equal(recommendations.includes(id), false);
    assert.ok(recommendations.every((recommendedId) => ids.has(recommendedId)));
  }
});

test("EmbeddingGemma notebook is valid and produces a related-record map", () => {
  const notebook = JSON.parse(
    fs.readFileSync(path.join(root, "notebooks", "embeddinggemma.ipynb"), "utf8")
  );
  const code = notebook.cells
    .filter((cell) => cell.cell_type === "code")
    .flatMap((cell) => cell.source)
    .join("");

  assert.equal(notebook.nbformat, 4);
  assert.match(code, /google\/embeddinggemma-2/);
  assert.match(code, /model\.similarity/);
  assert.match(code, /benzerler\.json/);
});
