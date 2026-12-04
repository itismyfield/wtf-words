#!/usr/bin/env node
// 부하 시험용 가짜 용어 N개를 만든다. 실제 terms/의 낱말과 anim을 섞어 쓴다. terms/에는 쓰지 않는다.
// 사용: node scripts/gen-fake.mjs 50000 /tmp/wtfw-fake/terms
import { readFileSync, readdirSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const N = Number(process.argv[2]), DIR = process.argv[3] && resolve(process.argv[3]);
if (!N || !DIR) { console.error("사용: node scripts/gen-fake.mjs <개수> <출력 폴더>"); process.exit(1); }
if (DIR === join(ROOT, "terms")) { console.error("terms/에는 가짜 용어를 쓰지 않는다"); process.exit(1); }

let seed = 20261205;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const pick = (a) => a[Math.floor(rnd() * a.length)];

const real = readdirSync(join(ROOT, "terms")).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(join(ROOT, "terms", f), "utf8")));
const words = [...new Set(real.flatMap((t) => [t.summary, t.without, t.with, t.prompt].join(" ").split(/\s+/)).filter((w) => /[가-힣]/.test(w)))];
const kos = [...new Set(real.flatMap((t) => (t.ko || "").split(" ")).concat(words.map((w) => w.replace(/[^가-힣]/g, "")).filter((w) => w.length >= 2 && w.length <= 4)))];
const en = [...new Set(real.flatMap((t) => t.term.split(/[^A-Za-z]+/)).filter((w) => w.length > 2))].concat("signal frame buffer echo drift pulse anchor ghost vector lattice orbit prism relay ember quill rune tide vault".split(" "));
const FIELDS = ["game-direction", "game-design", "frontend-ux", "game-ux", "backend", "misc"];
const cap = (w) => w[0].toUpperCase() + w.slice(1).toLowerCase();

// 이름을 먼저 정해 두고, 본문 곳곳에 다른 용어 이름을 섞어 링크가 생기게 한다
const names = Array.from({ length: N }, (_, i) => {
  const a = pick(en), b = pick(en), term = cap(a) + " " + b.toLowerCase() + " " + i;
  return { id: (a + "-" + b + "-" + i).toLowerCase().replace(/[^a-z0-9-]/g, ""), term, ko: rnd() < 0.6 ? pick(kos) + " " + pick(kos) + " " + i : "" };
});
const sentence = (n) => {
  const out = [];
  for (let i = 0; i < n; i++) {
    if (rnd() < 0.04) { const o = pick(names); out.push(o.ko && rnd() < 0.5 ? o.ko : o.term); } else out.push(pick(words));
  }
  return out.join(" ");
};
const start = Date.UTC(2023, 0, 1), span = Date.UTC(2026, 11, 5) - start;
rmSync(DIR, { recursive: true, force: true });
mkdirSync(DIR, { recursive: true });
names.forEach((nm, i) => {
  const t = {
    id: nm.id, term: nm.term, ko: nm.ko || undefined, field: pick(FIELDS),
    summary: sentence(9 + Math.floor(rnd() * 6)), without: sentence(12 + Math.floor(rnd() * 8)), with: sentence(12 + Math.floor(rnd() * 8)),
    prompt: sentence(14 + Math.floor(rnd() * 8)), source: pick(["lauren", "swyx", "가붕이", "fake"]),
    added: new Date(start + Math.floor(rnd() * span / 864e5) * 864e5).toISOString().slice(0, 10),
    related: Array.from({ length: Math.floor(rnd() * 4) }, () => pick(names).id).filter((r) => r !== nm.id),
    anim: structuredClone(pick(real).anim)
  };
  writeFileSync(join(DIR, t.id + ".json"), JSON.stringify(t, null, 2) + "\n");
});
console.log("가짜 용어 " + N + "개 → " + DIR);
