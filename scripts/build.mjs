#!/usr/bin/env node
import { readFileSync, readdirSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const t0 = performance.now();
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 && process.argv[i + 1] ? resolve(process.argv[i + 1]) : d; };
const SRC = arg("--src", join(ROOT, "terms")), OUT = arg("--out", join(ROOT, "data")), VIZ = arg("--viz", join(ROOT, "assets/viz.js"));

const FIELDS = [
  ["game-direction", "게임연출", "Game direction"], ["film-direction", "영상연출", "Film & animation"],
  ["game-design", "게임디자인", "Game design"],
  ["frontend-ux", "프론트엔드 UI/UX", "Frontend UI/UX"], ["game-ux", "게임 UI/UX", "Game UI/UX"],
  ["backend", "백엔드", "Backend"], ["game-programming", "게임 프로그래밍", "Game programming"],
  ["art", "아트·원화", "Art & illustration"], ["misc", "자유주제", "Misc"]
];
const FI = new Map(FIELDS.map((f, i) => [f[0], i]));
const CHUNK = 100, DSHARDS = 256, RECENT = 50, LB = 128, HB = 512, CB = 32;
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };

const presets = new Set();
const sceneMap = {};
const scenesDir = join(dirname(VIZ), "scenes");
const presetRe = /\bP3?(?:\.([A-Za-z_$][\w$]*)|\[\s*["']([^"']+)["']\s*\])\s*=(?!=)/g;
const vizSrc = readFileSync(VIZ, "utf8");
for (const src of [vizSrc, readFileSync(VIZ.replace(/viz\.js$/, "viz3d.js"), "utf8")]) {
  for (const m of src.matchAll(presetRe)) presets.add(m[1] || m[2]);
}
const defaultViz = !process.argv.includes("--viz") || VIZ === join(ROOT, "assets/viz.js");
if (defaultViz) {
  for (const file of readdirSync(scenesDir).filter((f) => f.endsWith(".js")).sort()) {
    for (const m of readFileSync(join(scenesDir, file), "utf8").matchAll(presetRe)) {
      const name = m[1] || m[2];
      presets.add(name);
      sceneMap[name] = file;
    }
  }
}

const errors = [], terms = [], ids = new Map();
if (defaultViz && /\bfrom\s+["']\.\/scenes\//.test(vizSrc)) errors.push("assets/viz.js: ./scenes/ 정적 import는 허용되지 않는다");
const REQ = ["id", "term", "field", "summary", "without", "with", "prompt", "source", "added"];
for (const file of readdirSync(SRC).filter((f) => f.endsWith(".json")).sort()) {
  const bad = (m) => errors.push(file + ": " + m);
  let t;
  try { t = JSON.parse(readFileSync(join(SRC, file), "utf8")); } catch (e) { bad("JSON 파싱 실패 (" + e.message + ")"); continue; }
  if (!t || typeof t !== "object" || Array.isArray(t)) { bad("객체가 아니다"); continue; }
  for (const k of REQ) if (typeof t[k] !== "string" || !t[k].trim()) bad(k + " 필드가 없거나 빈 문자열이다");
  if (t.ko != null && typeof t.ko !== "string") bad("ko는 문자열이어야 한다");
  if (typeof t.id === "string") {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.id)) bad("id는 영문 소문자·숫자·하이픈만 쓴다");
    if (file !== t.id + ".json") bad("파일 이름은 " + t.id + ".json이어야 한다");
    if (ids.has(t.id)) bad("id가 " + ids.get(t.id) + "와 겹친다"); else ids.set(t.id, file);
  }
  if (!FI.has(t.field)) bad("field \"" + t.field + "\"는 " + [...FI.keys()].join(", ") + " 중 하나여야 한다");
  if (typeof t.added !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(t.added) || isNaN(Date.parse(t.added)) || new Date(t.added).toISOString().slice(0, 10) !== t.added) bad("added는 실제 날짜 YYYY-MM-DD여야 한다");
  if (t.related != null && !(Array.isArray(t.related) && t.related.every((r) => typeof r === "string"))) bad("related는 id 문자열 배열이어야 한다");
  if (t.clips !== undefined && !(Array.isArray(t.clips) && t.clips.length <= 2 && t.clips.every((clip) =>
    clip && [clip.title, clip.channel].every((s) => typeof s === "string" && s.trim()) &&
    typeof clip.youtube === "string" && /^[a-zA-Z0-9_-]{11}$/.test(clip.youtube) &&
    (clip.start === undefined || (Number.isSafeInteger(clip.start) && clip.start >= 0))
  ))) bad("clips는 title, channel, YouTube ID(youtube), 선택 시작 초(start)를 담은 최대 두 개의 영상 배열이어야 한다");
  if (!t.anim || typeof t.anim !== "object") bad("anim이 없다");
  else if (!presets.has(t.anim.preset)) bad("anim.preset \"" + t.anim.preset + "\"에 해당하는 시각 예제가 없다");
  else if (defaultViz && t.anim.preset !== "zfight" && !Object.prototype.hasOwnProperty.call(sceneMap, t.anim.preset)) bad("anim.preset \"" + t.anim.preset + "\"의 씬 모듈을 찾지 못했다");
  terms.push(t);
}
for (const t of terms) for (const r of t.related || []) if (!ids.has(r)) errors.push(t.id + ".json: related \"" + r + "\"인 용어가 없다");
if (!terms.length) errors.push(SRC + ": 용어 파일이 없다");
if (errors.length) {
  console.error("빌드 실패: " + errors.length + "건\n" + errors.slice(0, 200).map((e) => "  - " + e).join("\n"));
  process.exit(1);
}

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
terms.sort((a, b) => FI.get(a.field) - FI.get(b.field) || cmp(a.added, b.added) || cmp(a.id, b.id));
const day = (s) => Date.parse(s) / 864e5;
const byId = new Map(terms.map((t, o) => [t.id, o]));
const fields = FIELDS.map(([id, ko, en]) => ({ id, ko, en, n: 0, s: 0 }));
terms.forEach((t) => { fields[FI.get(t.field)].n++; });
fields.forEach((f, i) => { f.s = i ? fields[i - 1].s + fields[i - 1].n : 0; });

rmSync(OUT, { recursive: true, force: true });
for (const d of ["r", "d", "s"]) mkdirSync(join(OUT, d), { recursive: true });
const ver = createHash("sha1");
let bytes = 0, files = 0, largest = { name: "", n: 0 };
function put(name, data) {
  const s = JSON.stringify(data), n = Buffer.byteLength(s);
  writeFileSync(join(OUT, name), s);
  if (name !== "manifest.json") ver.update(name).update(s);
  bytes += n; files++;
  if (n > largest.n && name !== "manifest.json") largest = { name, n };
}

const row = (t) => [t.id, t.term, t.ko || "", FI.get(t.field), t.added, t.summary, t.anim];
for (let k = 0; k * CHUNK < terms.length; k++) put("r/" + k + ".json", terms.slice(k * CHUNK, (k + 1) * CHUNK).map(row));

const runs = [];
terms.forEach((t) => {
  const f = FI.get(t.field), d = day(t.added), r = runs.length - 3;
  if (r >= 0 && runs[r] === f && runs[r + 1] === d) runs[r + 2]++; else runs.push(f, d, 1);
});
put("dates.json", runs);
const newest = terms.map((_, o) => o).sort((a, b) => day(terms[b].added) - day(terms[a].added) || b - a);
put("recent.json", newest.slice(0, RECENT).map((o) => [o].concat(row(terms[o]))));

const isLatin = (c) => c !== undefined && /[A-Za-z0-9]/.test(c);
const isHangul = (c) => c !== undefined && /[가-힣]/.test(c);
const lower = (s) => { const l = s.toLowerCase(); if (l.length === s.length) return l; let o = ""; for (const c of s) { const x = c.toLowerCase(); o += x.length === c.length ? x : c; } return o; };
const edges = new Map(), ends = [[]];
const aliases = [];
terms.forEach((t) => [t.term, t.ko].forEach((name) => { if (name) aliases.push({ name, id: t.id, exact: /[A-Za-z]/.test(name) ? null : name }); }));
aliases.sort((a, b) => b.name.length - a.name.length);
for (const a of aliases) {
  let n = 0;
  const key = lower(a.name);
  for (let i = 0; i < key.length; i++) {
    const e = n * 65536 + key.charCodeAt(i);
    let c = edges.get(e);
    if (c === undefined) { c = ends.length; ends.push(null); edges.set(e, c); }
    n = c;
  }
  (ends[n] || (ends[n] = [])).push({ len: a.name.length, id: a.id, exact: a.exact });
}
function links(text, self) {
  const out = [], low = lower(text), hits = [];
  let i = 0;
  while (i < text.length) {
    let hit = null;
    const prev = text[i - 1], first = text[i];
    if (!(isLatin(prev) && isLatin(first)) && !(isHangul(prev) && isHangul(first))) {
      hits.length = 0;
      for (let j = i, n = 0; j < low.length; j++) {
        n = edges.get(n * 65536 + low.charCodeAt(j));
        if (n === undefined) break;
        if (ends[n]) hits.push(ends[n]);
      }
      for (let h = hits.length - 1; h >= 0 && !hit; h--) {
        for (const a of hits[h]) {
          if (a.id === self || (a.exact && text.substr(i, a.len) !== a.exact)) continue;
          if (isLatin(text[i + a.len - 1]) && isLatin(text[i + a.len])) continue;
          hit = a; break;
        }
      }
    }
    if (hit) { out.push([i, hit.len, hit.id]); i += hit.len; } else i++;
  }
  return out;
}

const shards = Array.from({ length: DSHARDS }, () => ({}));
terms.forEach((t, o) => {
  const p = terms[(o - 1 + terms.length) % terms.length], n = terms[(o + 1) % terms.length];
  const rec = { id: t.id, term: t.term, ko: t.ko || "", field: t.field, summary: t.summary, without: t.without, with: t.with, prompt: t.prompt, source: t.source, added: t.added, anim: t.anim, ord: o };
  const L = {};
  for (const k of ["summary", "without", "with"]) { const l = links(t[k], t.id); if (l.length) L[k] = l; }
  if (t.clips?.length) rec.clips = t.clips;
  rec.links = L;
  rec.rel = (t.related || []).map((r) => [r, terms[byId.get(r)].term]);
  rec.nav = [[p.id, p.term], [n.id, n.term]];
  shards[fnv(t.id) & (DSHARDS - 1)][t.id] = rec;
});
shards.forEach((s, i) => put("d/" + i.toString(16).padStart(2, "0") + ".json", s));

const lat = new Map(), han = new Map(), one = new Map();
const add = (m, tok, o) => { let a = m.get(tok); if (!a) m.set(tok, (a = [])); if (a[a.length - 1] !== o) a.push(o); };
terms.forEach((t, o) => {
  const f = FIELDS[FI.get(t.field)];
  const hay = [t.term, t.ko, t.summary, t.without, t.with, t.prompt, t.source, f[1], f[2]].join("\n").toLowerCase();
  for (const w of hay.match(/[a-z0-9]+/g) || []) if (w.length > 1) add(lat, w, o);
  for (const r of hay.match(/[가-힣]{2,}/g) || []) for (let i = 0; i + 1 < r.length; i++) add(han, r.slice(i, i + 2), o);
  const names = (t.term + " " + (t.ko || "")).toLowerCase();
  for (const c of names.match(/[가-힣]/g) || []) add(one, c, o);
  for (const w of names.match(/[a-z0-9]+/g) || []) add(one, w[0], o);
});
const delta = (a) => a.map((x, i) => (i ? x - a[i - 1] : x));
function writeIndex(prefix, count, m, keyOf) {
  const out = Array.from({ length: count }, () => ({}));
  m.forEach((a, tok) => { out[fnv(keyOf(tok)) % count][tok] = delta(a); });
  out.forEach((s, i) => put("s/" + prefix + i + ".json", s));
}
writeIndex("a", LB, lat, (w) => w.slice(0, 2));
writeIndex("h", HB, han, (w) => w);
writeIndex("c", CB, one, (w) => w);

const scenes = Object.fromEntries(Object.entries(sceneMap).sort(([a], [b]) => cmp(a, b)));
const v = ver.digest("hex").slice(0, 10);
put("manifest.json", {
  v, total: terms.length, last: terms.reduce((m, t) => (t.added > m ? t.added : m), ""),
  fields, chunk: CHUNK, dshards: DSHARDS, recent: RECENT, lb: LB, hb: HB, cb: CB, scenes
});
console.log("WTF Words: " + terms.length + "개 용어 → " + OUT + " (" + files + "개 파일, " + (bytes / 1048576).toFixed(1) + " MB, 가장 큰 파일 " + largest.name + " " + (largest.n / 1024).toFixed(0) + " KB, 버전 " + v + ", " + Math.round(performance.now() - t0) + " ms)");
