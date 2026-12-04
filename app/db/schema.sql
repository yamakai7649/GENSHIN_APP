-- 初期化用: 既存のアプリ用テーブルとそのデータを削除する。
-- Neon の対象ブランチを確認してから実行すること。
BEGIN;

DROP TABLE IF EXISTS account_weapons;
DROP TABLE IF EXISTS account_characters;
DROP TABLE IF EXISTS artifact_set_masters;
DROP TABLE IF EXISTS weapon_masters;
DROP TABLE IF EXISTS character_masters;
DROP TABLE IF EXISTS genshin_accounts;
DROP TABLE IF EXISTS sessions;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id serial PRIMARY KEY,
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE sessions (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash text NOT NULL UNIQUE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX sessions_user_id_idx ON sessions (user_id);

CREATE TABLE genshin_accounts (
  id serial PRIMARY KEY,
  user_id integer NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_uid varchar(20) NOT NULL,
  region varchar(50) NOT NULL,
  region_name varchar(100) NOT NULL,
  nickname varchar(100) NOT NULL,
  adventure_rank smallint NOT NULL,
  game_head_icon text NOT NULL,

  stats jsonb NOT NULL DEFAULT '{}',
  world_explorations jsonb NOT NULL DEFAULT '[]',
  world_exploration_display jsonb NOT NULL DEFAULT '[]',
  homes jsonb NOT NULL DEFAULT '[]',

  is_default_account boolean NOT NULL DEFAULT false,
  last_synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  UNIQUE (user_id, game_uid)
);

CREATE UNIQUE INDEX genshin_accounts_one_default_per_user
  ON genshin_accounts (user_id) WHERE is_default_account = true;

CREATE TABLE character_masters (
  id serial PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text,
  element text NOT NULL,
  rarity smallint NOT NULL,
  weapon_type text NOT NULL,
  region text,
  ascension_stat text,
  icon text,
  image text,
  talent_data jsonb NOT NULL DEFAULT '[]',
  constellation_data jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE weapon_masters (
  id serial PRIMARY KEY,
  name text NOT NULL UNIQUE,
  description text NOT NULL,
  icon text NOT NULL,
  weapon_type text NOT NULL,
  rarity smallint NOT NULL,
  sub_stat_type text,
  acquisition_method text,
  passive_name text,
  passive_effect text,
  release_version text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE artifact_set_masters (
  id serial PRIMARY KEY,
  name text NOT NULL UNIQUE,
  icon text NOT NULL,
  single_set_effect text,
  two_set_effect text,
  four_set_effect text,
  flower_icon text,
  plume_icon text,
  sands_icon text,
  goblet_icon text,
  circlet_icon text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE account_characters (
  id serial PRIMARY KEY,
  account_id integer NOT NULL REFERENCES genshin_accounts(id) ON DELETE CASCADE,
  character_master_id integer NOT NULL REFERENCES character_masters(id),

  level smallint NOT NULL,
  friendship_level smallint NOT NULL,
  constellation_level smallint NOT NULL,

  selected_properties jsonb NOT NULL DEFAULT '[]',
  base_properties jsonb NOT NULL DEFAULT '[]',
  extra_properties jsonb NOT NULL DEFAULT '[]',
  element_properties jsonb NOT NULL DEFAULT '[]',

  skills jsonb NOT NULL DEFAULT '[]',
  constellations jsonb NOT NULL DEFAULT '[]',
  artifacts jsonb NOT NULL DEFAULT '[]',

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  UNIQUE (account_id, character_master_id),
  UNIQUE (account_id, id)
);

-- 同期で取得できるのは、キャラクターに装備中の武器のみ。
CREATE TABLE account_weapons (
  id serial PRIMARY KEY,
  account_id integer NOT NULL,
  weapon_master_id integer NOT NULL REFERENCES weapon_masters(id),
  equipped_character_id integer NOT NULL UNIQUE,

  level smallint NOT NULL,
  promote_level smallint NOT NULL,
  refinement smallint NOT NULL,
  base_attack integer NOT NULL,
  sub_stat_value double precision,
  sub_stat_unit text CHECK (sub_stat_unit = '%'),

  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),

  CHECK (sub_stat_value IS NOT NULL OR sub_stat_unit IS NULL),
  FOREIGN KEY (account_id, equipped_character_id)
    REFERENCES account_characters(account_id, id) ON DELETE CASCADE
);

CREATE INDEX account_weapons_account_id_idx ON account_weapons (account_id);

COMMIT;
