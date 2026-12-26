// Test the actual bank and study sources before the static export. No private inputs.
const assert = require("node:assert/strict");
const path = require("node:path");
const { readFileSync } = require("node:fs");
const ts = require("typescript");
function read(name) {
  const js = ts.transpileModule(readFileSync(path.join(__dirname, "../src", name + ".ts"), "utf8"), {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
    },
  }).outputText;
  const target = {};
  const resolve = (key) => {
    if (key === "./words") return read("lib/words");
    assert.match(key, /^@\/content\/[\w/.\-]+\.json$/);
    return require(path.join(__dirname, "../src", key.slice(2)));
  };
  new Function("exports", "require", js)(target, resolve);
  return target;
}
const { catalog, casesFor, questions, topicIndex } = read("lib/academy");
const { lessonNotes } = read("lib/notes");
const { getLab } = read("components/labData");
const { primer } = read("lib/primer");
const expected = {
  "CCAO-F": [6, 21],
  "CCDV-F": [8, 24],
  "CCDV-P": [8, 25],
  "CCAR-F": [5, 30],
  "CCAR-P": [7, 39],
};
for (const lang of ["es", "en", "fr", "ja"]) {
  const archive = require("../src/content/bundle." + lang + ".json").certs;
  assert.equal(archive.length, 4);
  assert.equal(archive.flatMap((c) => c.domains).length, 27);
  assert(archive.every((c) => c.domains.every((d) => d.html.length > 500)));
  const courses = catalog(lang);
  assert.deepEqual(
    courses.map((c) => c.code),
    Object.keys(expected),
  );
  let count = 0,
    topics = 0,
    bank = 0,
    mocks = 0,
    labCount = 0;
  for (const c of courses) {
    const { domains, code } = c;
    assert.equal(domains.length, expected[code][0]);
    assert.equal(domains.flatMap((d) => d.topics).length, expected[code][1]);
    assert.equal(
      domains.reduce((a, d) => a + d.weight, 0),
      100,
    );
    const pool = questions(c, lang);
    bank += pool.length;
    const ids = new Set(pool.map((q) => q.id));
    assert.equal(ids.size, pool.length);
    assert.equal(new Set(pool.map((q) => q.stem)).size, pool.length);
    for (const q of pool) {
      assert(q.explanationEs.length > 25 && q.objective);
      assert.equal(q.correct.length, q.type === "multiple-response" ? 2 : 1);
      assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length);
      assert(q.correct.every((k) => q.options.find((o) => o.key === k)));
    }
    const exams = [questions(c, lang, 0), questions(c, lang, 1)];
    assert.equal(new Set(exams.flat().map((q) => q.id)).size, 2 * c.items);
    if (code === "CCAR-F") assert.equal(new Set(exams.flat().map((q) => q.scenario)).size, 6);
    for (const exam of exams) {
      assert.equal(exam.length, c.items);
      assert(exam.every((q) => ids.has(q.id)));
      if (code === "CCAR-F") assert.equal(new Set(exam.map((q) => q.scenario)).size, 4);
      else assert(exam.some((q) => q.correct.length === 2));
      mocks += exam.length;
    }
    for (const d of domains) {
      count++;
      const examples = casesFor(code, d.n);
      const notes = lessonNotes(code, d.n);
      assert.equal(notes.length, d.topics.length, code + " " + d.n);
      assert(primer(lang, code, d.n)?.length > 15 && d.title);
      const lab = getLab(lang, code, d.n);
      assert(lab?.title);
      labCount++;
      let solved = false;
      for (let i = 0; i < lab.controls[0].length - 1; i++)
        for (let j = 0; j < lab.controls[1].length - 1; j++) solved ||= lab.run(i, j).ok;
      assert(solved);
      for (const exam of exams) assert.equal(exam.filter((q) => q.domain === d.n).length, d.quota);
      examples.forEach((e, i) =>
        assert(e.length === 5 && e.every(Boolean) && d.topics[topicIndex(code, d, i)]),
      );
      d.topics.forEach((topic, i) => {
        topics++;
        assert(d.pages[i] > 0 && notes[i]?.length > 65 && d.points[i] > 0);
        assert(pool.filter((q) => q.domain === d.n && q.objective === topic).length >= 4, topic);
        for (const exam of exams)
          assert(
            exam.some((q) => q.domain === d.n && q.objective === topic),
            topic,
          );
      });
    }
  }
  assert.equal(mocks, 680);
  console.log(lang, { count, topics, bank, mocks, labCount });
}
