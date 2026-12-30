// チャット（フェリシアとファリヒン）が答えるときに使う「サイトの要点の資料」を作る
// 使い方:
//   1) 各ページを表示した状態の HTML を保存する（JavaScript で描く中身も含めるため）
//      msedge --headless=new --virtual-time-budget=6000 --dump-dom file:///.../docs/kl.html > dom/kl.html
//      （malls/index.html は dom/malls_index.html として保存）
//   2) node scripts/build-kb.mjs <dom のフォルダ>
//   → src/kb.js ができる（ページ一覧・章ごとの本文）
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

// 索引は Worker の起動時に src/search.js が作る
const N = CHUNKS.length;

const out = `// 自動生成（scripts/build-kb.mjs）。手で直さないでください
export const PAGES = ${JSON.stringify(PAGES)};
export const CHUNKS = ${JSON.stringify(CHUNKS)};
`;
fs.writeFileSync(new URL("../src/kb.js", import.meta.url), out);
console.log("pages", PAGES.length, "chunks", N, "bytes", out.length);
