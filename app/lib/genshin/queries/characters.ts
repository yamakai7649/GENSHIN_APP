import { pool } from "@/lib/db";
import type { NormalizedCharacter } from "@/lib/genshin/normalize/character";
import type { PropertyUnit } from "@/lib/genshin/constants/properties";

export type CharacterListItem = {
  name: string;
  element: string;
  rarity: number;
  weaponType: string;
  level: number;
  friendshipLevel: number;
  constellationLevel: number;

  weapon: {
    name: string;
    level: number;
    promoteLevel: number;
    refinement: number;
  };
};

export type CharacterDetail = {
  character: Omit<CharacterListItem, "weapon">;

  stats: {
    displayed: NormalizedCharacter["selected_properties"];
    base: NormalizedCharacter["base_properties"];
    extra: NormalizedCharacter["extra_properties"];
    elemental: NormalizedCharacter["element_properties"];
  };

  skills: NormalizedCharacter["skills"];
  constellations: NormalizedCharacter["constellations"];
  artifacts: NormalizedCharacter["relics"];

  weapon: CharacterListItem["weapon"] & {
    weaponType: string;
    rarity: number;
    baseAttack: number;
    subStatType: string | null;
    subStatValue: number | null;
    subStatUnit: PropertyUnit;
  };
};

export async function listCharacters(
  accountId: number,
): Promise<CharacterListItem[]> {
  const result = await pool.query<CharacterListItem>(
    `
      SELECT
        cm.name,
        cm.element,
        cm.rarity,
        cm.weapon_type AS "weaponType",
        ac.level,
        ac.friendship_level AS "friendshipLevel",
        ac.constellation_level AS "constellationLevel",

        jsonb_build_object(
          'name', wm.name,
          'level', aw.level,
          'promoteLevel', aw.promote_level,
          'refinement', aw.refinement
        ) AS weapon

      FROM account_characters ac

      INNER JOIN character_masters cm
        ON cm.id = ac.character_master_id

      INNER JOIN account_weapons aw
        ON aw.account_id = ac.account_id
        AND aw.equipped_character_id = ac.id

      INNER JOIN weapon_masters wm
        ON wm.id = aw.weapon_master_id

      WHERE ac.account_id = $1

      ORDER BY
        ac.level DESC,
        cm.rarity DESC,
        cm.name ASC
    `,
    [accountId],
  );

  return result.rows;
}

export async function getCharacter(
  accountId: number,
  characterName: string,
): Promise<CharacterDetail | null> {
  const result = await pool.query<CharacterDetail>(
    `
      SELECT
        jsonb_build_object(
          'name', cm.name,
          'element', cm.element,
          'rarity', cm.rarity,
          'weaponType', cm.weapon_type,
          'level', ac.level,
          'friendshipLevel', ac.friendship_level,
          'constellationLevel', ac.constellation_level
        ) AS character,

        jsonb_build_object(
          'displayed', ac.selected_properties,
          'base', ac.base_properties,
          'extra', ac.extra_properties,
          'elemental', ac.element_properties
        ) AS stats,

        ac.skills,
        ac.constellations,
        ac.artifacts,

        jsonb_build_object(
          'name', wm.name,
          'weaponType', wm.weapon_type,
          'rarity', wm.rarity,
          'level', aw.level,
          'promoteLevel', aw.promote_level,
          'refinement', aw.refinement,
          'baseAttack', aw.base_attack,
          'subStatType', wm.sub_stat_type,
          'subStatValue', aw.sub_stat_value,
          'subStatUnit', aw.sub_stat_unit
        ) AS weapon

      FROM account_characters ac

      INNER JOIN character_masters cm
        ON cm.id = ac.character_master_id

      INNER JOIN account_weapons aw
        ON aw.account_id = ac.account_id
        AND aw.equipped_character_id = ac.id

      INNER JOIN weapon_masters wm
        ON wm.id = aw.weapon_master_id

      WHERE
        ac.account_id = $1
        AND cm.name = $2

      LIMIT 1
    `,
    [accountId, characterName],
  );

  return result.rows[0] ?? null;
}
