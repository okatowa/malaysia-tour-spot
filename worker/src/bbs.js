// 掲示板API（Cloudflare D1）
// GET  /bbs/threads?cat=&q=&page=   スレッド一覧
// GET  /bbs/threads/:id             スレッドと書き込み
// POST /bbs/threads                 スレッドを立てる
// POST /bbs/threads/:id/posts       返信する
// POST /bbs/delete                  削除キーで自分の書き込みを消す
// POST /bbs/report                  書き込みを通報する
// POST /bbs/admin                   管理者の操作（ADMIN_KEY が必要）

export const BBS_CATS = { travel: "旅行の相談", food: "グルメ", life: "生活・留学", chat: "雑談" };
const PER_PAGE = 20;
const MAX_POSTS = 1000;        // 1スレッドの書き込み上限
const HIDE_REPORTS = 5;        // この数の通報で自動的に隠す（管理者が戻せる）
const MIN_FORM_MS = 3000;      // フォームを開いてから送信までの最短時間（機械的な投稿を防ぐ）

// ---------- 入力の整え ----------
function clean(s, max) {
  return String(s == null ? "" : s)
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim()
    .slice(0, max + 1); // 1文字多く残して、長すぎる入力を検出できるようにする
}

// 書き込めない内容（個人情報・脅迫など）。見つかったら理由を返す
function rejectReason(text) {
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(text)) return "メールアドレスは書き込めません。";
  if (/(^|[^\d])(\+?\d{2}[\s-]?)?0\d{1,3}[\s-]?\d{3,4}[\s-]?\d{4}(?!\d)/.test(text)) return "電話番号は書き込めません。";
  if ((text.match(/https?:\/\//gi) || []).length > 3) return "リンクは1つの書き込みに3つまでです。";
  if (/死ね|殺すぞ|殺してやる|爆破予告/.test(text)) return "攻撃的な表現は書き込めません。";
  return null;
}

async function sha(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function safeEqual(a, b) {
  const x = new TextEncoder().encode(String(a));
  const y = new TextEncoder().encode(String(b));
  if (x.length !== y.length) return false;
  return crypto.subtle.timingSafeEqual(x, y);
}

const salt = (env) => env.BBS_SALT || "malaysia-bbs";
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10); // マレーシア時間の日付
const ipOf = (request) => request.headers.get("CF-Connecting-IP") || "unknown";

async function verifyTurnstile(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true; // 未設定なら使わない
  if (!token) return false;
  const form = new FormData();
  form.append("secret", env.TURNSTILE_SECRET);
  form.append("response", token);
  form.append("remoteip", ip);
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  return !!data.success;
}

// 新規投稿・返信に共通のチェック。問題があればエラーメッセージを返す
async function checkPost(env, request, body, needTitle) {
  if (body.website) return "送信できませんでした。"; // 人には見えない入力欄（ボット対策）
  if (!(Number(body.elapsed) >= MIN_FORM_MS)) return "送信が早すぎます。少し待ってからもう一度お試しください。";
  if (!(await verifyTurnstile(env, body.token, ipOf(request)))) return "確認に失敗しました。ページを再読み込みしてください。";

  const name = clean(body.name, 20) || "名無しの旅人";
  const text = clean(body.body, 2000);
  const title = needTitle ? clean(body.title, 60) : "";
  const delkey = clean(body.delkey, 32);
  if (name.length > 20) return "名前は20文字までです。";
  if (!text) return "本文を入力してください。";
  if (text.length > 2000) return "本文は2000文字までです。";
  if (needTitle && !title) return "タイトルを入力してください。";
  if (title.length > 60) return "タイトルは60文字までです。";
  if (delkey && (delkey.length < 4 || delkey.length > 32)) return "削除キーは4〜32文字にしてください。";
  const reason = rejectReason(`${title}\n${name}\n${text}`);
  if (reason) return reason;
  return { name, text, title, delkey };
}

async function newPostFields(env, request, v) {
  return {
    uid: (await sha(`${salt(env)}|uid|${ipOf(request)}|${today()}`)).slice(0, 8),
    del_hash: v.delkey ? await sha(`${salt(env)}|del|${v.delkey}`) : null,
  };
}

// 表示用に書き込みを整える（削除済み・通報で非表示のものは本文を出さない）
function viewPost(p) {
  let state = p.state;
  if (state === 0 && p.reports >= HIDE_REPORTS) state = 3;
  const base = { no: p.no, created: p.created, uid: p.uid, state, deletable: !!p.del_hash };
  if (state !== 0) return base;
  return { ...base, name: p.name, body: p.body };
}

// ---------- ルーティング ----------
export async function handleBbs(request, env, url, cors, json) {
  const path = url.pathname;
  if (!path.startsWith("/bbs/")) return null;
  if (!env.BBS) return json({ error: "掲示板は準備中です" }, 503, cors);
  const noStore = { ...cors, "Cache-Control": "no-store" };

  try {
    // ----- 読み取り -----
    if (request.method === "GET") {
      if (path === "/bbs/threads") return json(await listThreads(env, url), 200, noStore);
      const m = path.match(/^\/bbs\/threads\/(\d+)$/);
      if (m) {
        const data = await getThread(env, Number(m[1]));
        return data ? json(data, 200, noStore) : json({ error: "スレッドが見つかりません" }, 404, noStore);
      }
      return json({ error: "Not found" }, 404, cors);
    }

    if (request.method !== "POST") return json({ error: "Not found" }, 404, cors);

    // ----- 書き込み（許可したサイトからのみ・連投制限つき） -----
    const origin = request.headers.get("Origin") || "";
    if (cors["Access-Control-Allow-Origin"] !== origin) return json({ error: "Forbidden" }, 403, cors);
    if (env.BBS_LIMITER && path !== "/bbs/admin") {
      const { success } = await env.BBS_LIMITER.limit({ key: ipOf(request) });
      if (!success) return json({ error: "連続での書き込みはできません。1分ほど待ってからお試しください。" }, 429, cors);
    }
    let body;
    try { body = await request.json(); } catch { return json({ error: "送信内容が正しくありません" }, 400, cors); }
    if (!body || typeof body !== "object") return json({ error: "送信内容が正しくありません" }, 400, cors);

    if (path === "/bbs/threads") return await createThread(env, request, body, cors, json);
    const m = path.match(/^\/bbs\/threads\/(\d+)\/posts$/);
    if (m) return await reply(env, request, Number(m[1]), body, cors, json);
    if (path === "/bbs/delete") return await deleteOwn(env, body, cors, json);
    if (path === "/bbs/report") return await report(env, body, cors, json);
    if (path === "/bbs/admin") return await admin(env, body, cors, json);
    return json({ error: "Not found" }, 404, cors);
  } catch (err) {
    console.error("bbs error", err && err.message);
    return json({ error: "掲示板でエラーが起きました。時間をおいてお試しください。" }, 500, cors);
  }
}

// ---------- 一覧 ----------
async function listThreads(env, url) {
  const cat = url.searchParams.get("cat");
  const q = clean(url.searchParams.get("q"), 50).slice(0, 50);
  const page = Math.max(1, Math.min(500, parseInt(url.searchParams.get("page"), 10) || 1));

  const where = ["t.hidden = 0"];
  const args = [];
  if (cat && BBS_CATS[cat]) { where.push("t.cat = ?"); args.push(cat); }
  if (q) {
    const like = `%${q.replace(/[\\%_]/g, (c) => "\\" + c)}%`;
    where.push(`(t.title LIKE ? ESCAPE '\\' OR EXISTS (SELECT 1 FROM posts s WHERE s.thread_id = t.id AND s.state = 0 AND s.body LIKE ? ESCAPE '\\'))`);
    args.push(like, like);
  }
  const w = where.join(" AND ");
  const [count, rows] = await env.BBS.batch([
    env.BBS.prepare(`SELECT COUNT(*) AS n FROM threads t WHERE ${w}`).bind(...args),
    env.BBS.prepare(
      `SELECT t.id, t.cat, t.title, t.created, t.bumped, t.replies,
              (SELECT CASE WHEN p.state = 0 AND p.reports < ${HIDE_REPORTS} THEN substr(p.body, 1, 90) END
                 FROM posts p WHERE p.thread_id = t.id AND p.no = 1) AS excerpt,
              (SELECT p.name FROM posts p WHERE p.thread_id = t.id AND p.no = 1) AS name
         FROM threads t WHERE ${w}
        ORDER BY t.bumped DESC LIMIT ? OFFSET ?`
    ).bind(...args, PER_PAGE, (page - 1) * PER_PAGE),
  ]);
  return { threads: rows.results, total: count.results[0].n, page, per: PER_PAGE, cats: BBS_CATS };
}

async function getThread(env, id) {
  const t = await env.BBS.prepare("SELECT id, cat, title, created, bumped, replies FROM threads WHERE id = ? AND hidden = 0").bind(id).first();
  if (!t) return null;
  const { results } = await env.BBS.prepare(
    "SELECT no, name, body, created, uid, del_hash, state, reports FROM posts WHERE thread_id = ? ORDER BY no"
  ).bind(id).all();
  return { thread: t, posts: results.map(viewPost), max: MAX_POSTS, cats: BBS_CATS };
}

// ---------- 書き込み ----------
async function createThread(env, request, body, cors, json) {
  if (!BBS_CATS[body.cat]) return json({ error: "カテゴリーを選んでください。" }, 400, cors);
  const v = await checkPost(env, request, body, true);
  if (typeof v === "string") return json({ error: v }, 400, cors);
  const f = await newPostFields(env, request, v);
  const now = Date.now();
  const t = await env.BBS.prepare("INSERT INTO threads (cat, title, created, bumped) VALUES (?, ?, ?, ?) RETURNING id")
    .bind(body.cat, v.title, now, now).first();
  await env.BBS.prepare("INSERT INTO posts (thread_id, no, name, body, created, uid, del_hash) VALUES (?, 1, ?, ?, ?, ?, ?)")
    .bind(t.id, v.name, v.text, now, f.uid, f.del_hash).run();
  return json({ id: t.id }, 201, cors);
}

async function reply(env, request, id, body, cors, json) {
  const t = await env.BBS.prepare("SELECT id, replies FROM threads WHERE id = ? AND hidden = 0").bind(id).first();
  if (!t) return json({ error: "スレッドが見つかりません。" }, 404, cors);
  if (t.replies + 1 >= MAX_POSTS) return json({ error: `このスレッドは${MAX_POSTS}件に達したため、書き込めません。新しいスレッドを立ててください。` }, 400, cors);
  const v = await checkPost(env, request, body, false);
  if (typeof v === "string") return json({ error: v }, 400, cors);
  const f = await newPostFields(env, request, v);
  const now = Date.now();
  // 番号は (thread_id, no) の一意制約で重複を防ぐ。同時に書き込まれたら1回だけやり直す
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const [ins] = await env.BBS.batch([
        env.BBS.prepare(
          "INSERT INTO posts (thread_id, no, name, body, created, uid, del_hash) SELECT ?, COALESCE(MAX(no), 0) + 1, ?, ?, ?, ?, ? FROM posts WHERE thread_id = ? RETURNING no"
        ).bind(id, v.name, v.text, now, f.uid, f.del_hash, id),
        env.BBS.prepare("UPDATE threads SET replies = (SELECT COUNT(*) - 1 FROM posts WHERE thread_id = ?), bumped = ? WHERE id = ?").bind(id, now, id),
      ]);
      return json({ no: ins.results[0].no }, 201, cors);
    } catch (err) {
      if (attempt === 1 || !/UNIQUE/i.test(String(err && err.message))) throw err;
    }
  }
}

async function deleteOwn(env, body, cors, json) {
  const id = Number(body.thread), no = Number(body.no);
  const key = clean(body.delkey, 32);
  if (!Number.isInteger(id) || !Number.isInteger(no) || !key) return json({ error: "削除キーを入力してください。" }, 400, cors);
  const p = await env.BBS.prepare("SELECT del_hash, state FROM posts WHERE thread_id = ? AND no = ?").bind(id, no).first();
  if (!p || p.state !== 0) return json({ error: "書き込みが見つかりません。" }, 404, cors);
  if (!p.del_hash || !safeEqual(p.del_hash, await sha(`${salt(env)}|del|${key}`))) return json({ error: "削除キーが違います。" }, 403, cors);
  await env.BBS.prepare("UPDATE posts SET state = 1 WHERE thread_id = ? AND no = ?").bind(id, no).run();
  return json({ ok: true }, 200, cors);
}

async function report(env, body, cors, json) {
  const id = Number(body.thread), no = Number(body.no);
  if (!Number.isInteger(id) || !Number.isInteger(no)) return json({ error: "送信内容が正しくありません" }, 400, cors);
  const r = await env.BBS.prepare("UPDATE posts SET reports = reports + 1 WHERE thread_id = ? AND no = ? AND state = 0").bind(id, no).run();
  if (!r.meta.changes) return json({ error: "書き込みが見つかりません。" }, 404, cors);
  return json({ ok: true }, 200, cors);
}

// ---------- 管理者 ----------
async function admin(env, body, cors, json) {
  if (!env.ADMIN_KEY || !safeEqual(clean(body.key, 200), env.ADMIN_KEY)) return json({ error: "管理者キーが違います。" }, 403, cors);
  const id = Number(body.thread), no = Number(body.no);
  switch (body.action) {
    case "recent": {
      // 通報のある書き込みを先に、続けて新しい書き込み
      const { results } = await env.BBS.prepare(
        `SELECT p.thread_id, p.no, p.name, substr(p.body, 1, 200) AS body, p.created, p.uid, p.state, p.reports, t.title, t.hidden
           FROM posts p JOIN threads t ON t.id = p.thread_id
          ORDER BY (p.reports > 0 AND p.state = 0) DESC, p.created DESC LIMIT 60`
      ).all();
      return json({ posts: results }, 200, cors);
    }
    case "remove":
    case "restore": {
      const sql = body.action === "remove"
        ? "UPDATE posts SET state = 2 WHERE thread_id = ? AND no = ?"
        : "UPDATE posts SET state = 0, reports = 0 WHERE thread_id = ? AND no = ?";
      await env.BBS.prepare(sql).bind(id, no).run();
      return json({ ok: true }, 200, cors);
    }
    case "hide-thread":
    case "show-thread":
      await env.BBS.prepare("UPDATE threads SET hidden = ? WHERE id = ?").bind(body.action === "hide-thread" ? 1 : 0, id).run();
      return json({ ok: true }, 200, cors);
    case "check":
      return json({ ok: true }, 200, cors);
    default:
      return json({ error: "不明な操作です" }, 400, cors);
  }
}
