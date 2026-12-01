import type { GenshinCharacter } from "@/lib/genshin/schemas/character";
import { normalizeElement } from "./element";
import { normalizeSkillType } from "./skill";
import {
  normalizeCharacterProperty,
  normalizeProperty,
  parsePropertyValue,
} from "./property";

// 武器の整形
function normalizeWeapon(weapon: GenshinCharacter["weapon"]) {
  const subProperty = weapon.sub_property;

  const subPropertyUnit = subProperty?.final.trim().endsWith("%") ? "%" : null;

  return {
    ...weapon,

    main_property: parsePropertyValue(weapon.main_property.final, null),

    sub_property: subProperty
      ? {
          value: parsePropertyValue(subProperty.final, subPropertyUnit),
          unit: subPropertyUnit,
        }
      : null,
  };
}

// 聖遺物の整形
function normalizeArtifact(artifact: GenshinCharacter["relics"][number]) {
  return {
    ...artifact,

    main_property: normalizeProperty(artifact.main_property),

    sub_property_list: artifact.sub_property_list.map((property) => ({
      ...normalizeProperty(property),
      times: property.times,
    })),
  };
}

// キャラクター全体の整形
export function normalizeCharacter(character: GenshinCharacter) {
  return {
    ...character,

    base: {
      ...character.base,
      element: normalizeElement(character.base.element),
    },

    weapon: normalizeWeapon(character.weapon),

    selected_properties: character.selected_properties.map(
      normalizeCharacterProperty,
    ),

    base_properties: character.base_properties.map(normalizeCharacterProperty),

    extra_properties: character.extra_properties.map(
      normalizeCharacterProperty,
    ),

    element_properties: character.element_properties.map(
      normalizeCharacterProperty,
    ),

    relics: character.relics.map(normalizeArtifact),

    skills: character.skills.map((skill) => ({
      ...skill,
      skill_type: normalizeSkillType(skill.skill_type),
    })),
  };
}

export type NormalizedCharacter = ReturnType<typeof normalizeCharacter>;
