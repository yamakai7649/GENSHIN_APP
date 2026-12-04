import { pool } from "@/lib/db";
import type { GenshinSyncData } from "@/lib/genshin/schemas/sync";
import { normalizeCharacter } from "@/lib/genshin/normalize/character";
import { normalizeOverview } from "@/lib/genshin/normalize/overview";
import { saveGenshinAccount } from "@/lib/genshin/account";
import { saveCharacters } from "@/lib/genshin/characters";
import { saveWeapons } from "@/lib/genshin/weapons";

export async function saveGenshinData(userId: number, data: GenshinSyncData) {
  // DB接続前に正規化する。
  const overview = normalizeOverview(data.overview);
  const characters = data.characters.map(normalizeCharacter);

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const accountId = await saveGenshinAccount(
      client,
      userId,
      data.account,
      overview,
    );

    const characterMasters = await client.query<{ id: number; name: string }>(
      "SELECT id, name FROM character_masters",
    );

    const weaponMasters = await client.query<{ id: number; name: string }>(
      "SELECT id, name FROM weapon_masters",
    );

    const characterMasterMap = new Map(
      characterMasters.rows.map((master) => [master.name, master.id] as const),
    );

    const weaponMasterMap = new Map(
      weaponMasters.rows.map((master) => [master.name, master.id] as const),
    );

    const accountCharacterIdMap = await saveCharacters(
      client,
      accountId,
      characters,
      characterMasterMap,
    );

    await saveWeapons(
      client,
      accountId,
      characters,
      characterMasterMap,
      weaponMasterMap,
      accountCharacterIdMap,
    );

    await client.query("COMMIT");

    console.log(`原神データ保存完了: ${characters.length}キャラ`);
  } catch (error) {
    await client.query("ROLLBACK");

    console.error("原神データ保存失敗。ROLLBACKしました。", error);

    throw error;
  } finally {
    client.release();
  }
}
