import { SKILL_TYPES } from "@/lib/genshin/constants/skill";

export function normalizeSkillType(skillType: number) {
  const name = SKILL_TYPES[skillType];

  if (!name) {
    throw new Error(`未定義の天賦タイプ: ${skillType}`);
  }

  return name;
}
