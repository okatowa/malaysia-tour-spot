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
const SKIP_CAT = /^(world|sports?|football|cricket|tennis|motorsport|golf|badminton)$/i;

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
      if (!title || !/^https?:\/\//.test(link) || SKIP.test(link) || SKIP_CAT.test(category)) return null;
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
    .filter((x) => { const k = x.url.replace(/[?#].*$/, ""); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (b.published || "").localeCompare(a.published || ""))
    .slice(0, MAX_ITEMS);
}

// ---------- AI: 日本語訳とカテゴリ分け ----------
const TRANSLATE_SCHEMA = {
  type: "object",
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        properties: {
          i: { type: "integer" },
          ja: { type: "string" },
          category: { type: "string", enum: [...CATEGORIES, "other"] },
        },
        required: ["i", "ja", "category"],
      },
    },
  },
  required: ["items"],
};

const TRANSLATE_PROMPT = `あなたはマレーシアのニュースを日本語に訳す編集者です。
英語のニュース見出しを、日本のニュースサイトの見出しらしい簡潔で自然な日本語に訳し、カテゴリーを1つ選びます。
- 人名・地名はカタカナ（例: Anwar → アンワル首相のように肩書きが明らかなら付ける）。金額の RM はそのまま残す。
- 見出しにない情報を足さない。誇張しない。
- category: economy（経済・ビジネス）, society（政治・社会・事件・天気）, travel（旅行・交通・観光・ビザ）, food（グルメ・イベント・暮らし・文化）, other（海外ニュースやスポーツなど、マレーシアの旅行者や在住者に関係が薄いもの）
- 入力のすべての i について1件ずつ返す。`;

async function translate(env, items) {
  if (!env.AI || !items.length) return items;
  const list = items.map((x, i) => `${i}: ${x.title_en}`).join("\n");
  try {
    const out = await env.AI.run(env.NEWS_MODEL || NEWS_MODEL, {
      messages: [
        { role: "system", content: TRANSLATE_PROMPT },
        { role: "user", content: `次の見出しを訳してJSONで答えてください。\n${list}` },
      ],
      response_format: { type: "json_schema", json_schema: TRANSLATE_SCHEMA },
      max_tokens: 6000,
      temperature: 0.2,
    });
    let data = out && out.response !== undefined ? out.response : out;
    if (typeof data === "string") data = JSON.parse(data.slice(data.indexOf("{"), data.lastIndexOf("}") + 1));
    const byIndex = new Map();
    for (const r of (data && data.items) || []) {
      if (Number.isInteger(r.i) && typeof r.ja === "string" && r.ja.trim()) byIndex.set(r.i, r);
    }
    return items
      .map((x, i) => {
        const r = byIndex.get(i);
        if (!r) return x;
        if (r.category === "other") return null;
        return { ...x, title_ja: r.ja.trim(), category: CATEGORIES.includes(r.category) ? r.category : x.category };
      })
      .filter(Boolean);
  } catch (e) {
    console.error("translate error", e && e.message);
    return items;
  }
}

// ---------- 保存（KV） ----------
const KV_KEY = "news-v1";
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
    if (old && old.title_ja) items.push({ ...x, title_ja: old.title_ja, category: old.category });
    else { items.push(x); todo.push(x); }
  }

  const newlyDropped = [];
  for (let i = 0; i < todo.length; i += CHUNK) {
    const chunk = todo.slice(i, i + CHUNK);
    const done = await translate(env, chunk);
    const byUrl = new Map(done.map((d) => [d.url, d]));
    for (const c of chunk) {
      const d = byUrl.get(c.url);
      const idx = items.indexOf(c);
      if (!d) { items.splice(idx, 1); newlyDropped.push(c.url); }
      else items[idx] = d;
    }
  }

  const data = {
    updated: new Date().toISOString(),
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
