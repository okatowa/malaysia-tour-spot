// チャットの資料さがし
// 日本語は単語の区切りがないので、2文字ずつ（「朝ご」「ごは」「泊ま」など）に分けて、
// 質問と資料の重なりを BM25 という点数のつけ方で比べる。
// 店名・地名などのまとまった言葉（カタカナ・英字）が重なると、さらに点を足す。
// 索引は Worker が起動したときに一度だけ作る。

// よく使う言いかえ（質問にこの言葉があれば、右の言葉でも探す）
const SYNONYMS = [
  [/朝ごはん|朝ご飯|モーニング/, "朝食 朝ごはん トースト"],
  [/朝食/, "朝ごはん"],
  [/昼ごはん|昼ご飯|ランチ/, "昼食 食事"],
  [/晩ごはん|晩ご飯|夕食|ディナー/, "夜 食事 屋台"],
  [/泊ま|宿|ホテル|宿泊/, "泊まる 宿 ホテル 泊"],
  [/何泊|何日|日数/, "日数 泊 目安"],
  [/行き方|アクセス|どうやって行/, "行き方 バス 電車 飛行機 移動"],
  [/移動|交通/, "移動 バス 電車 Grab"],
  [/おみやげ|お土産|土産/, "お土産 おみやげ"],
  [/安い|節約|値段|いくら/, "手頃 値段 料金 RM"],
  [/食べ物|グルメ|ご飯|ごはん/, "料理 名物 食べ"],
  [/飲み物|ドリンク/, "ドリンク 飲み物 ティー コーヒー"],
  [/天気|気候|雨|暑/, "気候 雨季 乾季 暑さ"],
  [/お金|両替|現金|カード/, "両替 現金 カード RM"],
  [/スマホ|SIM|ネット|wifi|Wi-Fi/i, "SIM eSIM ネット スマホ"],
  [/大学|留学/, "大学 留学"],
  [/自然|ジャングル|森/, "自然 熱帯雨林 国立公園"],
  [/海|ビーチ|島/, "海 ビーチ 島"],
  [/KL|クアラルンプール/i, "クアラルンプール KL"],
  [/ありがとう/, "テリマカシ terima kasih"],
  [/あいさつ|挨拶|こんにちは/, "あいさつ"],
  [/危な|安全|治安/, "安全 治安 注意"],
  [/世界遺産/, "世界遺産"],
];

const JA = /[ぁ-ゖァ-ヺー一-龯々〆]/;
const HIRA = /^[ぁ-ゖー]+$/;

function norm(s) {
  return String(s || "").normalize("NFKC").toLowerCase();
}

// 2文字ずつのかけら（ひらがなだけのかけらは「です」「ます」のように意味が薄いので使わない）
function grams(s) {
  const out = [];
  for (const run of s.match(/[ぁ-ゖァ-ヺー一-龯々〆]+/g) || []) {
    if (run.length === 1) { out.push(run); continue; }
    for (let i = 0; i < run.length - 1; i++) {
      const g = run.slice(i, i + 2);
      if (!HIRA.test(g)) out.push(g);
    }
  }
  for (const w of s.match(/[a-z0-9][a-z0-9'’&-]+/g) || []) out.push("w:" + w);
  return out;
}

// まとまった言葉（カタカナ3文字以上・漢字2文字以上・英字3文字以上）
function words(s) {
  const out = new Set();
  for (const w of s.match(/[ァ-ヺー]{3,}|[一-龯々]{2,}|[a-z][a-z0-9'’-]{2,}/g) || []) out.add(w);
  for (const w of s.match(/[ァ-ヺー]{2,}(?:・[ァ-ヺー]{2,})+/g) || []) out.add(w);
  return out;
}

export function makeSearch(PAGES, CHUNKS) {
  const N = CHUNKS.length;
  const docs = CHUNKS.map((c) => {
    const title = norm(PAGES[c.p].title.split("：")[0]);
    const head = norm(c.h);
    // 見出しは本文より大事なので2回数える
    const g = grams(title + " " + head + " " + head + " " + norm(c.t));
    const tf = new Map();
    for (const x of g) tf.set(x, (tf.get(x) || 0) + 1);
    return { tf, len: g.length, text: title + " " + head + " " + norm(c.t) };
  });
  const avg = docs.reduce((a, d) => a + d.len, 0) / N;
  const df = new Map();
  for (const d of docs) for (const x of d.tf.keys()) df.set(x, (df.get(x) || 0) + 1);
  const idf = (x) => Math.log(1 + (N - (df.get(x) || 0) + 0.5) / ((df.get(x) || 0) + 0.5));

  const PAGE_IDS = PAGES.map((p) => p.id);
  const K1 = 1.2, B = 0.75;

  return function search(query, page, { limit = 6, perPage = 3 } = {}) {
    const q0 = norm(query);
    let q = q0;
    // 質問の「話題」：まとまった言葉（地名・店名など）と、言いかえのグループ（泊まる・行き方など）
    const topics = [...words(q0)].map((w) => [w]);
    for (const [re, add] of SYNONYMS) {
      if (!re.test(q0)) continue;
      q += " " + norm(add);
      topics.push(norm(add).split(" ").concat((q0.match(re) || [])[0] || []));
    }
    const qg = [...new Set(grams(q))].filter((x) => df.has(x));
    const qw = [...words(q)].filter((w) => w.length >= 2);
    if (!qg.length) return [];
    const pi = PAGE_IDS.indexOf(page);
    const scored = [];
    for (let i = 0; i < N; i++) {
      const d = docs[i];
      let s = 0;
      for (const x of qg) {
        const f = d.tf.get(x);
        if (!f) continue;
        s += idf(x) * (f * (K1 + 1)) / (f + K1 * (1 - B + B * d.len / avg));
      }
      if (!s) continue;
      // まとまった言葉がそのまま出てくれば足す（店名・地名を逃さない）
      for (const w of qw) if (d.text.includes(w)) s += 1.5 + Math.min(w.length, 6) * 0.3;
      // 話題を多くふくむ部分ほど上に（「キャメロンハイランド」と「泊まる」の両方がある部分など）
      if (topics.length > 1) s *= 1 + 0.6 * topics.filter((t) => t.some((w) => d.text.includes(w))).length / topics.length;
      if (CHUNKS[i].p === pi) s *= 1.2;
      scored.push([i, s]);
    }
    scored.sort((a, b) => b[1] - a[1]);
    const top = scored.length ? scored[0][1] : 0;
    const out = [];
    const count = {};
    for (const [i, s] of scored) {
      if (s < top * 0.35) break; // 関係の薄いものは入れない
      const c = CHUNKS[i];
      if ((count[c.p] || 0) >= perPage) continue;
      count[c.p] = (count[c.p] || 0) + 1;
      out.push(c);
      if (out.length >= limit) break;
    }
    return out;
  };
}
