// チャット（フェリシアとファリヒン）が答えるときに使う「サイトの要点の資料」を作る
// 使い方:
//   1) 各ページを表示した状態の HTML を保存する（JavaScript で描く中身も含めるため）
//      msedge --headless=new --virtual-time-budget=6000 --dump-dom file:///.../docs/kl.html > dom/kl.html
//      （malls/index.html は dom/malls_index.html として保存）
//   2) node scripts/build-kb.mjs <dom のフォルダ>
//   → src/kb.js ができる（ページ一覧・章ごとの本文・キーワードの索引）
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) { console.error("usage: node scripts/build-kb.mjs <dom dir>"); process.exit(1); }

const MAX = 650; // 1まとまりの文字数のめやす

function decode(s) {
  return s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}
function text(html) {
  return decode(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|li|h\d|dt|dd|tr|div|figcaption)>/gi, "\n").replace(/<[^>]+>/g, " "))
    .replace(/写真：[^\n]*?(Commons|撮影：[^\n]*)/g, " ") // 写真の出典の行は除く
    .replace(/[^\n]*（新しいタブで開きます）/g, " ") // リンクの案内は除く
    .replace(/[ \t\u3000]+/g, " ").replace(/\s*\n\s*/g, "\n").replace(/\n{2,}/g, "\n").trim();
}

const PAGES = [];
const CHUNKS = [];
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort()) {
  let html = fs.readFileSync(path.join(dir, file), "utf8");
  const id = file.replace(/\.html$/, "").replace("malls_index", "malls");
  const href = id === "malls" ? "malls/index.html" : id + ".html";
  const title = decode((html.match(/<title>([^<]*)/) || [])[1] || id).replace(/\s*\|\s*ジャランジャラン・マレーシア\s*$/, "");
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "");
  PAGES.push({ id, title, href, desc });
  const pi = PAGES.length - 1;

  // 本文だけにする（サイト共通のバー・フッター・スクリプト・図は除く）
  const main = (html.match(/<main[\s\S]*<\/main>/) || [html])[0]
    .replace(/<(script|style|svg|noscript|template)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<(nav)[\s\S]*?<\/nav>/gi, " ");

  // h2 / h3 で章に分ける
  const parts = main.split(/(?=<h[23][\s>])/i);
  let anchor = "";
  for (const part of parts) {
    const hm = part.match(/^<h([23])[^>]*>([\s\S]*?)<\/h\1>/i);
    const heading = hm ? text(hm[2]).replace(/\n/g, " ") : "";
    const idm = part.match(/<h[23][^>]*\sid="([^"]+)"/i);
    if (idm) anchor = idm[1].replace(/-t$/, "");
    const body = text(hm ? part.slice(hm[0].length) : part);
    if (body.length < 30) continue;
    // 長い章は区切る（行の切れ目で）
    let buf = "";
    const flush = () => { if (buf.trim().length >= 30) CHUNKS.push({ p: pi, h: heading, a: anchor, t: buf.trim() }); buf = ""; };
    for (const line of body.split("\n")) {
      if (buf.length + line.length > MAX && buf) flush();
      buf += (buf ? "\n" : "") + line.slice(0, MAX);
    }
    flush();
  }
}

// キーワードの索引（カタカナ・漢字のつながり・英字）
function terms(s) {
  const out = new Set();
  for (const w of s.match(/[ァ-ヶー]{2,}(?:・[ァ-ヶー]{2,})*|[一-龯々]{2,}|[A-Za-z][A-Za-z0-9'’-]{2,}/g) || []) {
    const t = w.toLowerCase();
    out.add(t);
    if (t.includes("・")) t.split("・").forEach((x) => x.length >= 2 && out.add(x));
  }
  return out;
}
const df = new Map();
CHUNKS.forEach((c, i) => {
  for (const t of terms(PAGES[c.p].title + " " + c.h + " " + c.t)) {
    if (!df.has(t)) df.set(t, []);
    df.get(t).push(i);
  }
});
const N = CHUNKS.length;
const TERMS = {};
for (const [t, list] of df) {
  if (list.length > N * 0.12) continue; // どこにでも出る語は使わない
  TERMS[t] = list;
}

const out = `// 自動生成（scripts/build-kb.mjs）。手で直さないでください
export const PAGES = ${JSON.stringify(PAGES)};
export const CHUNKS = ${JSON.stringify(CHUNKS)};
export const TERMS = ${JSON.stringify(TERMS)};
`;
fs.writeFileSync(new URL("../src/kb.js", import.meta.url), out);
console.log("pages", PAGES.length, "chunks", N, "terms", Object.keys(TERMS).length, "bytes", out.length);
