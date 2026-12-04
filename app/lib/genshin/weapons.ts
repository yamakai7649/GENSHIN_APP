import type { PoolClient } from "pg";
import type { NormalizedCharacter } from "@/lib/genshin/normalize/character";
import { getCharacterMasterName } from "@/lib/genshin/characters";

export async function saveWeapons(
  client: PoolClient,
  accountId: number,
  characters: NormalizedCharacter[],
  characterMasterMap: Map<string, number>,
  weaponMasterMap: Map<string, number>,
  accountCharacterIdMap: Map<number, number>,
) {
  if (characters.length === 0) {
    return;
  }

  const values: (string | number | null)[] = [];

  const placeholders = characters.map((character, index) => {
    const masterName = getCharacterMasterName(character);
    const characterMasterId = characterMasterMap.get(masterName);

    if (!characterMasterId) {
      throw new Error(`character_master未登録: ${masterName}`);
    }

    const accountCharacterId = accountCharacterIdMap.get(characterMasterId);

    if (!accountCharacterId) {
      throw new Error(`account_character取得失敗: ${masterName}`);
    }

    const weapon = character.weapon;
    const weaponMasterId = weaponMasterMap.get(weapon.name);

    if (!weaponMasterId) {
      throw new Error(`weapon_master未登録: ${weapon.name}`);
    }

    const offset = index * 9;

    values.push(
      accountId,
      weaponMasterId,
      accountCharacterId,
      weapon.level,
      weapon.promote_level,
      weapon.affix_level,
      weapon.main_property,
      weapon.sub_property?.value ?? null,
      weapon.sub_property?.unit ?? null,
    );

    return `(
      $${offset + 1}, $${offset + 2}, $${offset + 3},
      $${offset + 4}, $${offset + 5}, $${offset + 6},
      $${offset + 7}, $${offset + 8}, $${offset + 9}
    )`;
  });

  await client.query(
    `
      INSERT INTO account_weapons (
        account_id, weapon_master_id, equipped_character_id,
        level, promote_level, refinement,
        base_attack, sub_stat_value, sub_stat_unit
      )
      VALUES ${placeholders.join(",")}
      ON CONFLICT (equipped_character_id)
      DO UPDATE SET
        weapon_master_id = EXCLUDED.weapon_master_id,
        level = EXCLUDED.level,
        promote_level = EXCLUDED.promote_level,
        refinement = EXCLUDED.refinement,
        base_attack = EXCLUDED.base_attack,
        sub_stat_value = EXCLUDED.sub_stat_value,
        sub_stat_unit = EXCLUDED.sub_stat_unit,
        updated_at = NOW()
    `,
    values,
  );
}
