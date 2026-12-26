-- 掲示板のテーブル
CREATE TABLE IF NOT EXISTS threads (
  id       INTEGER PRIMARY KEY AUTOINCREMENT,
  cat      TEXT    NOT NULL,
  title    TEXT    NOT NULL,
  created  INTEGER NOT NULL,          -- ミリ秒
  bumped   INTEGER NOT NULL,          -- 最後に書き込みがあった時刻
  replies  INTEGER NOT NULL DEFAULT 0,
  hidden   INTEGER NOT NULL DEFAULT 0 -- 1: 管理者が非表示
);
CREATE INDEX IF NOT EXISTS idx_threads_bumped ON threads (hidden, bumped DESC);
CREATE INDEX IF NOT EXISTS idx_threads_cat    ON threads (cat, hidden, bumped DESC);

CREATE TABLE IF NOT EXISTS posts (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  thread_id INTEGER NOT NULL,
  no        INTEGER NOT NULL,          -- スレッド内の番号（1 が最初の投稿）
  name      TEXT    NOT NULL,
  body      TEXT    NOT NULL,
  created   INTEGER NOT NULL,
  uid       TEXT    NOT NULL,          -- 日替わりの投稿者ID（IPを元にしたハッシュ）
  del_hash  TEXT,                      -- 削除キーのハッシュ
  state     INTEGER NOT NULL DEFAULT 0, -- 0: 表示 / 1: 投稿者が削除 / 2: 管理者が削除
  reports   INTEGER NOT NULL DEFAULT 0,
  UNIQUE (thread_id, no)
);
CREATE INDEX IF NOT EXISTS idx_posts_reports ON posts (reports DESC);
