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

test("education cards include the evaluated hydration and activity safeguards", () => {
  const cards = require("../src/data/veri.json").egitimler;
  const hydration = cards.find(({ id }) => id === "saglikli-beslenme");
  const activity = cards.find(({ id }) => id === "fiziksel-aktivite");
  const hydrationText = hydration.maddeler.join(" ");
  const activityText = activity.maddeler.join(" ");

  assert.match(hydrationText, /sıvı kısıtlaması.*yönlendirmeyi izleyin/);
  assert.match(activityText, /uzun oturma dönemlerinde.*kısa hareket molaları/);
  assert.match(activityText, /zamanla artırın.*vücudunuzun sinyallerini/);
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

test("archived Colab result matches the app recommendation map and card IDs", () => {
  const data = require("../src/data/veri.json").egitimler;
  const current = require("../src/data/benzerler.json");
  const archived = JSON.parse(
    fs.readFileSync(
      path.join(root, "notebooks", "embeddinggemma-colab-sonuc-2026-12-07.json"),
      "utf8"
    )
  );
  const ids = data.map((record) => record.id).sort();

  assert.deepEqual(Object.keys(archived).sort(), ids);
  assert.deepEqual(archived, current);
});

test("executed Colab notebook preserves model, CUDA, and recommendation outputs", () => {
  const notebook = JSON.parse(
    fs.readFileSync(
      path.join(root, "docs", "kanitlar", "embeddinggemma.ipynb"),
      "utf8"
    )
  );
  const codeCells = notebook.cells.filter((cell) => cell.cell_type === "code");
  const evidence = JSON.stringify(codeCells);

  assert.ok(codeCells.length >= 5);
  assert.ok(codeCells.every((cell) => Number.isInteger(cell.execution_count)));
  assert.ok(evidence.includes("google/embeddinggemma-2"));
  assert.ok(evidence.includes("Model: google/embeddinggemma-2;"));
  assert.ok(evidence.includes("cuda"));
  assert.ok(evidence.includes("0.8555"));
  assert.match(evidence, /saglikli-beslenme/);
});

test("EmbeddingGemma input is an exact export of the education cards shown in the app", () => {
  const source = require("../src/data/veri.json").egitimler;
  const input = JSON.parse(
    fs.readFileSync(
      path.join(root, "notebooks", "embeddinggemma-veri.json"),
      "utf8"
    )
  );
  assert.equal(input.source_file, "uygulama/src/data/veri.json#egitimler");
  assert.deepEqual(input.records, source);
});

test("EmbeddingGemma notebook is valid and produces a related-record map", () => {
  const notebook = JSON.parse(
    fs.readFileSync(path.join(root, "notebooks", "embeddinggemma.ipynb"), "utf8")
  );
  const codeCells = notebook.cells.filter((cell) => cell.cell_type === "code");
  const code = codeCells
    .filter((cell) => cell.cell_type === "code")
    .flatMap((cell) => cell.source)
    .join("");

  assert.equal(notebook.nbformat, 4);
  assert.match(code, /google\/embeddinggemma-2/);
  assert.match(code, /prompt_name="SentenceSimilarity"/);
  assert.match(code, /torch\.nn\.functional\.cosine_similarity/);
  assert.match(code, /count = min\(3, len\(records\) - 1\)/);
  assert.match(code, /scores\[index\] = float\("-inf"\)/);
  assert.match(code, /torch\.topk\(scores, k=count\)/);
  assert.match(
    code,
    /json\.dump\(recommendations, file, ensure_ascii=False, indent=2\)/
  );
  assert.match(code, /benzerler\.json/);
  assert.match(code, /embeddinggemma-veri\.json/);
  assert.ok(codeCells.every((cell) => cell.execution_count === null));
  assert.ok(codeCells.every((cell) => cell.outputs.length === 0));
});
