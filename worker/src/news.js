// 現地メディアのRSSから見出しを集め、AIで日本語訳とカテゴリ分けをする。
// 本文は取り込まず、見出しと元記事へのリンクだけを返す。

const FEEDS = [
  { source: "Malay Mail", url: "https://www.malaymail.com/feed/rss/malaysia", cat: "society" },
  { source: "Malay Mail", url: "https://www.malaymail.com/feed/rss/money", cat: "economy" },
  { source: "Malay Mail", url: "https://www.malaymail.com/feed/rss/life", cat: "food" },
  { source: "Free Malaysia Today", url: "https://www.freemalaysiatoday.com/feed/", cat: "society" },
  { source: "New Straits Times", url: "https://www.nst.com.my/feed", cat: "society" },
];

export const CATEGORIES = ["economy", "society", "travel", "food"];
const PER_FEED = 15;
const MAX_ITEMS = 40;
const NEWS_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

// ---------- RSS ----------
function decode(s) {
  return String(s || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/\s+/g, " ").trim();
}
function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, "i"));
  return m ? decode(m[1]) : "";
}

const SKIP = /\/(world|sports?|football|cricket|tennis|motorsport|golf)\//i;
// 動画まとめ・写真まとめなど、見出しだけでは中身が分からないもの
const SKIP_TITLE = /\[WATCH\]|news in pictures|^News@\d|top headlines/i;
const SKIP_CAT = /^(world|sports?|football|cricket|tennis|motorsport|golf|badminton)$/i;

// マレー語の見出し（同じ記事の英語版が別にある）は除く
const MALAY_WORDS = /\b(kata|pada|yang|dan|untuk|dengan|tidak|akan|dari|kepada|bagi|oleh|selepas|berbanding|meninggal|dunia|negara|ketua)\b/gi;
function isMalay(title) {
  return (title.match(MALAY_WORDS) || []).length >= 2;
}

function guessCategory(title, fallback) {
  if (/flight|airline|airport|airasia|malaysia airlines|\brail|\bets\b|ecrl|\bmrt\b|\blrt\b|ktm|ferry|highway|toll|visa|touris|travel|hotel|immigration|bus\b/i.test(title)) return "travel";
  if (/ringgit|\brm\s?\d|bank|econom|business|market|bursa|gdp|invest|trade|e-?wallet|price|tax|budget|company|firm|property|petrol|ron95|subsid/i.test(title)) return "economy";
  if (/food|restaurant|festival|concert|event|christmas|new year|celebrat|cuisine|cafe|durian|hawker|exhibition|deepavali|raya|lunar/i.test(title)) return "food";
  return fallback;
}

async function fetchFeed(feed) {
  try {
    const res = await fetch(feed.url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; MalaysiaTourSpot/1.0)" },
      cf: { cacheTtl: 300 },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const items = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || [];
    return items.slice(0, PER_FEED).map((it) => {
      const title = tag(it, "title");
      const link = tag(it, "link");
      const category = tag(it, "category");
      const date = Date.parse(tag(it, "pubDate")) || 0;
      if (!title || !/^https?:\/\//.test(link) || SKIP.test(link) || SKIP_CAT.test(category) || SKIP_TITLE.test(title) || isMalay(title)) return null;
      return { title_en: title, url: link, source: feed.source, published: date ? new Date(date).toISOString() : null, category: guessCategory(title, feed.cat) };
    }).filter(Boolean);
  } catch (e) {
    console.error("feed error", feed.url, e && e.message);
    return [];
  }
}

async function collect() {
  const lists = await Promise.all(FEEDS.map(fetchFeed));
  const seen = new Set();
  return lists.flat()
    .filter((x) => {
      // 同じ記事（URL違い・同じ見出し）は1件にまとめる
      const k = x.url.replace(/[?#].*$/, "");
      const t = x.title_en.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (seen.has(k) || seen.has(t)) return false;
      seen.add(k); seen.add(t); return true;
    })
    .sort((a, b) => (b.published || "").localeCompare(a.published || ""))
    .slice(0, MAX_ITEMS);
}

// ---------- AI: 日本語訳とカテゴリ分け ----------
// 配列のスキーマだと、モデルが空の配列 {"items":[]} を返すことがある。
// そのため「t0, t1, …」のキーを必須にしたオブジェクトで受け取る。
function translateSchema(n) {
  const properties = {};
  for (let i = 0; i < n; i++) {
    properties["t" + i] = {
      type: "object",
      properties: {
        ja: { type: "string" },
        category: { type: "string", enum: [...CATEGORIES, "other"] },
      },
      required: ["ja", "category"],
    };
  }
  return { type: "object", properties, required: Object.keys(properties) };
}

const TRANSLATE_PROMPT = `あなたはマレーシアのニュースを日本語に訳す編集者です。
英語（またはマレー語）のニュース見出しを、日本のニュースサイトの見出しらしい簡潔で自然な日本語に訳し、カテゴリーを1つ選びます。
- 人名・地名はカタカナ（例: Anwar → アンワル首相のように肩書きが明らかなら付ける）。金額の RM はそのまま残す。
- 見出しにない情報を足さない。誇張しない。
- 肩書きの訳語（必ず守る）: Menteri（単独）/ Minister → 大臣・閣僚（州首相ではない）、MB / Menteri Besar → 州首相（例: MB Saarani → ペラ州首相サアラニ）（「新しいMB」は「新しい州首相」。国の首相と混同しない）、Chief Minister / Ketua Menteri / Premier（サバ・サラワク・ペナン・マラッカ）→ 州首相、PM / Perdana Menteri → 首相、Agong / King / YDPA → 国王、Sultan → スルタン、Exco → 州政府の閣僚、Adun / state assemblyman → 州議会議員、MP → 国会議員、GE16 / PRU16 → 第16回総選挙。
- 地名の表記（必ず守る）: Terengganu → トレンガヌ、Kelantan → クランタン、Kedah → クダ、Perlis → プルリス、Selangor → セランゴール、Pahang → パハン、Johor → ジョホール、Negeri Sembilan → ヌグリ・スンビラン、Melaka → マラッカ、Penang / Pulau Pinang → ペナン、Perak → ペラ、Sabah → サバ、Sarawak → サラワク、Kuala Lumpur → クアラルンプール、Putrajaya → プトラジャヤ、Kota Bharu → コタバル、Kota Kinabalu → コタキナバル、Johor Bahru → ジョホールバル、Dungun → ドゥングン、Hulu → フル、Mersing → メルシン、Cherating → チェラティン、Kuantan → クアンタン、Ipoh → イポー、Shah Alam → シャー・アラム、Petaling Jaya → ペタリン・ジャヤ、Klang → クラン、Langkawi → ランカウイ。迷う地名は無理にカタカナにせずローマ字のまま残す。原文の地名を別の地名に置き換えない。
- category: economy（経済・ビジネス）, society（政治・社会・事件・天気）, travel（旅行・交通・観光・ビザ）, food（グルメ・イベント・暮らし・文化）, other（海外ニュースやスポーツなど、マレーシアの旅行者や在住者に関係が薄いもの）
- 入力の番号 n ごとに、キー tn（例: t0, t1）に ja と category を入れて、すべての番号について返す。`;

// 訳に出てくる州名が原文にないもの（地名の取り違え）を見つける
const PLACE_CHECK = [[/クランタン/, /Kelantan/i], [/クダ/, /Kedah/i], [/トレンガヌ/, /Terengganu/i], [/プルリス/, /Perlis/i], [/ペナン/, /Penang|Pinang/i], [/パハン/, /Pahang/i], [/ジョホール/, /Johor/i], [/セランゴール/, /Selangor/i], [/サラワク/, /Sarawak/i], [/マラッカ/, /Melaka|Malacca/i], [/ヌグリ/, /Negeri|Sembilan/i]];
export function placeMismatch(ja, en) { return PLACE_CHECK.some(([j, e]) => j.test(ja) && !e.test(en)); }

// 戻り値: 訳せたものは title_ja つき、"other" は null、訳せなかったものは undefined
async function translate(env, items) {
  if (!env.AI || !items.length) return items.map(() => undefined);
  const list = items.map((x, i) => `${i}: ${x.title_en}`).join("\n");
  try {
    const out = await env.AI.run(env.NEWS_MODEL || NEWS_MODEL, {
      messages: [
        { role: "system", content: TRANSLATE_PROMPT },
        { role: "user", content: `次の見出しを訳してJSONで答えてください。\n${list}` },
      ],
      response_format: { type: "json_schema", json_schema: translateSchema(items.length) },
      max_tokens: 4000,
      temperature: 0.2,
    });
    let data = out && out.response !== undefined ? out.response : out;
    if (typeof data === "string") data = JSON.parse(data.slice(data.indexOf("{"), data.lastIndexOf("}") + 1));
    const result = items.map((x, i) => {
      const r = data && data["t" + i];
      if (!r || typeof r.ja !== "string" || !r.ja.trim()) return undefined;
      if (placeMismatch(r.ja, x.title_en)) { console.error("place mismatch", x.title_en, r.ja); return undefined; } // 次回もう一度訳す
      if (r.category === "other") return null;
      return { ...x, title_ja: r.ja.trim(), category: CATEGORIES.includes(r.category) ? r.category : x.category };
    });
    const missing = result.filter((r) => r === undefined).length;
    if (missing) console.error("translate missing", missing, "of", items.length, JSON.stringify(data).slice(0, 300));
    return result;
  } catch (e) {
    console.error("translate error", e && e.message);
    return items.map(() => undefined);
  }
}

// ---------- 保存（KV） ----------
const KV_KEY = "news-v1";
// 訳し方（プロンプト）を変えたら上げる。古い版の訳は使い回さず、訳し直す
const PROMPT_VER = 3;
const CHUNK = 10;

// 定期実行（cron）で呼ぶ。前回訳した見出しは使い回し、新しい見出しだけ訳す。
export async function updateNews(env) {
  const raw = await collect();
  if (!raw.length) return null;
  const prev = (await env.NEWS.get(KV_KEY, "json")) || { items: [] };
  const known = new Map(prev.items.map((x) => [x.url, x]));
  const dropped = new Set(prev.dropped || []);

  const items = [];
  const todo = [];
  for (const x of raw) {
    if (dropped.has(x.url)) continue;
    const old = known.get(x.url);
    if (old && old.title_ja && prev.pv === PROMPT_VER) items.push({ ...x, title_ja: old.title_ja, category: old.category });
    else { items.push(x); todo.push(x); }
  }

  // 訳せなかったものは英語のまま残し、次回の更新でもう一度訳す
  const newlyDropped = [];
  for (let i = 0; i < todo.length; i += CHUNK) {
    const chunk = todo.slice(i, i + CHUNK);
    const done = await translate(env, chunk);
    chunk.forEach((c, j) => {
      const idx = items.indexOf(c);
      if (done[j] === null) { items.splice(idx, 1); newlyDropped.push(c.url); }
      else if (done[j]) items[idx] = done[j];
    });
  }

  const data = {
    updated: new Date().toISOString(),
    pv: PROMPT_VER,
    items,
    dropped: [...newlyDropped, ...dropped].filter((u) => raw.some((r) => r.url === u)).slice(0, 200),
  };
  await env.NEWS.put(KV_KEY, JSON.stringify(data));
  return data;
}

// 画面から呼ぶ。保存済みがなければ、訳なしの見出しをその場で返す。
export async function getNews(env) {
  const saved = env.NEWS ? await env.NEWS.get(KV_KEY, "json") : null;
  if (saved && saved.items && saved.items.length) return { updated: saved.updated, items: saved.items };
  const raw = await collect();
  return { updated: new Date().toISOString(), items: raw };
}
