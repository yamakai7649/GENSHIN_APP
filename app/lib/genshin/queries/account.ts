import { pool } from "@/lib/db";
import type { NormalizedOverview } from "@/lib/genshin/normalize/overview";

export type GenshinAccount = {
  region: string;
  regionName: string;
  nickname: string;
  adventureRank: number;
  gameHeadIcon: string;
  stats: NormalizedOverview["stats"];
  worldExplorations: NormalizedOverview["world_explorations"];
  worldExplorationDisplay: NormalizedOverview["world_exploration_display"];
  homes: NormalizedOverview["homes"];
  lastSyncedAt: Date;
};

export async function getGenshinAccountId(
  userId: number,
): Promise<number | null> {
  const result = await pool.query<{ id: number }>(
    `
      SELECT id
      FROM genshin_accounts
      WHERE user_id = $1
      ORDER BY last_synced_at DESC, id DESC
      LIMIT 1
    `,
    [userId],
  );

  return result.rows[0]?.id ?? null;
}

export async function getGenshinAccount(
  userId: number,
): Promise<GenshinAccount | null> {
  const result = await pool.query<GenshinAccount>(
    `
      SELECT
        region,
        region_name AS "regionName",
        nickname,
        adventure_rank AS "adventureRank",
        game_head_icon AS "gameHeadIcon",
        stats,
        world_explorations AS "worldExplorations",
        world_exploration_display AS "worldExplorationDisplay",
        homes,
        last_synced_at AS "lastSyncedAt"
      FROM genshin_accounts
      WHERE user_id = $1
      ORDER BY last_synced_at DESC, id DESC
      LIMIT 1
    `,
    [userId],
  );

  return result.rows[0] ?? null;
}
