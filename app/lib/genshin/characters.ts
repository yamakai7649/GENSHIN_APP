import type { PoolClient } from "pg";
import type { NormalizedCharacter } from "@/lib/genshin/normalize/character";

export function getCharacterMasterName(character: NormalizedCharacter): string {
  if (character.base.name !== "旅人") {
    return character.base.name;
  }

  return `旅人(${character.base.element})`;
}

export async function saveCharacters(
  client: PoolClient,
  accountId: number,
  characters: NormalizedCharacter[],
  characterMasterMap: Map<string, number>,
): Promise<Map<number, number>> {
  if (characters.length === 0) {
    return new Map();
  }

  const values: (string | number)[] = [];

  const placeholders = characters.map((character, index) => {
    const masterName = getCharacterMasterName(character);
    const characterMasterId = characterMasterMap.get(masterName);

    if (!characterMasterId) {
      throw new Error(`character_master未登録: ${masterName}`);
    }

    const offset = index * 12;

    values.push(
      accountId,
      characterMasterId,
      character.base.level,
      character.base.fetter,
      character.base.actived_constellation_num,
      JSON.stringify(character.selected_properties),
      JSON.stringify(character.base_properties),
      JSON.stringify(character.extra_properties),
      JSON.stringify(character.element_properties),
      JSON.stringify(character.skills),
      JSON.stringify(character.constellations),
      JSON.stringify(character.relics),
    );

    return `(
      $${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4},
      $${offset + 5}, $${offset + 6}, $${offset + 7}, $${offset + 8},
      $${offset + 9}, $${offset + 10}, $${offset + 11}, $${offset + 12}
    )`;
  });

  const result = await client.query<{
    id: number;
    character_master_id: number;
  }>(
    `
      INSERT INTO account_characters (
        account_id, character_master_id, level,
        friendship_level, constellation_level,
        selected_properties, base_properties, extra_properties, element_properties,
        skills, constellations, artifacts
      )
      VALUES ${placeholders.join(",")}
      ON CONFLICT (account_id, character_master_id)
      DO UPDATE SET
        level = EXCLUDED.level,
        friendship_level = EXCLUDED.friendship_level,
        constellation_level = EXCLUDED.constellation_level,
        selected_properties = EXCLUDED.selected_properties,
        base_properties = EXCLUDED.base_properties,
        extra_properties = EXCLUDED.extra_properties,
        element_properties = EXCLUDED.element_properties,
        skills = EXCLUDED.skills,
        constellations = EXCLUDED.constellations,
        artifacts = EXCLUDED.artifacts,
        updated_at = NOW()
      RETURNING id, character_master_id
    `,
    values,
  );

  return new Map(
    result.rows.map((row) => [row.character_master_id, row.id] as const),
  );
}
