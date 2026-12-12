#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const fix = process.argv.includes("--fix");
const files = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter((f) => /\.(m?js|css|html|ya?ml)$/.test(f) && !f.startsWith("assets/vendor/"));

const REGEX_AFTER = new Set([..."(,=:[!&|?{};+-*%<>~^"]);
const REGEX_KEYWORDS = new Set(["return", "typeof", "case", "do", "else", "in", "of", "new", "delete", "void", "throw", "instanceof", "yield", "await"]);

function scanJs(src, css) {
  const spans = [];
  let i = 0;
  let prev = "";
  let word = "";
  const n = src.length;
  while (i < n) {
    const c = src[i];
    const d = src[i + 1];
    if (c === "/" && d === "*") {
      const end = src.indexOf("*/", i + 2);
      const stop = end < 0 ? n : end + 2;
      spans.push([i, stop]);
      i = stop;
      continue;
    }
    if (!css && c === "/" && d === "/" && !(i === 0 && src.startsWith("#!"))) {
      let stop = src.indexOf("\n", i);
      if (stop < 0) stop = n;
      spans.push([i, stop]);
      i = stop;
      continue;
    }
    if (!css && i === 0 && src.startsWith("#!")) {
      i = src.indexOf("\n");
      continue;
    }
    if (c === '"' || c === "'" || (!css && c === "`")) {
      i++;
      while (i < n && src[i] !== c) i += src[i] === "\\" ? 2 : 1;
      i++;
      prev = c;
      word = "";
      continue;
    }
    if (!css && c === "/" && (prev === "" || REGEX_AFTER.has(prev) || REGEX_KEYWORDS.has(word))) {
      i++;
      let cls = false;
      while (i < n) {
        const e = src[i];
        if (e === "\\") { i += 2; continue; }
        if (e === "[") cls = true;
        else if (e === "]") cls = false;
        else if (e === "/" && !cls) break;
        i++;
      }
      i++;
      while (i < n && /[a-z]/i.test(src[i])) i++;
      prev = "/";
      word = "";
      continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) {
      let j = i;
      while (j < n && /[\w$]/.test(src[j])) j++;
      word = src.slice(i, j);
      prev = "a";
      i = j;
      continue;
    }
    prev = c;
    word = "";
    i++;
  }
  return spans;
}

function scanHtml(src) {
  const spans = [];
  let i = 0;
  while ((i = src.indexOf("<!--", i)) >= 0) {
    const end = src.indexOf("-->", i + 4);
    const stop = end < 0 ? src.length : end + 3;
    spans.push([i, stop]);
    i = stop;
  }
  return spans;
}

function scanYaml(src) {
  const spans = [];
  let pos = 0;
  for (const line of src.split("\n")) {
    let q = "";
    for (let k = 0; k < line.length; k++) {
      const c = line[k];
      if (q) { if (c === q) q = ""; continue; }
      if (c === '"' || c === "'") { if (k === 0 || /[\s:\-\[{,]/.test(line[k - 1])) q = c; continue; }
      if (c === "#" && (k === 0 || /\s/.test(line[k - 1]))) { spans.push([pos + k, pos + line.length]); break; }
    }
    pos += line.length + 1;
  }
  return spans;
}

function strip(src, spans) {
  let out = "";
  let last = 0;
  for (const [a, b] of spans) {
    out += src.slice(last, a) + "\u0001";
    last = b;
  }
  out += src.slice(last);
  return out
    .split("\n")
    .filter((l) => !(l.includes("\u0001") && l.replace(/\u0001/g, "").trim() === ""))
    .map((l) => (l.includes("\u0001") ? l.replace(/\u0001/g, "").replace(/[ \t]+$/, "") : l))
    .join("\n");
}

let found = 0;
for (const f of files) {
  const src = readFileSync(f, "utf8");
  const spans = /\.m?js$/.test(f) ? scanJs(src, false) : f.endsWith(".css") ? scanJs(src, true) : f.endsWith(".html") ? scanHtml(src) : scanYaml(src);
  if (!spans.length) continue;
  found += spans.length;
  if (fix) writeFileSync(f, strip(src, spans));
  else for (const [a] of spans) console.log(`${f}:${src.slice(0, a).split("\n").length}: ${src.slice(a, a + 60).split("\n")[0]}`);
}
if (found && !fix) {
  console.error(`주석 ${found}개. 이유와 맥락은 커밋·PR·이슈에 쓴다.`);
  process.exit(1);
}
if (fix) console.log(`주석 ${found}개 제거`);
