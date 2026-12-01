import {
  PROPERTY_TYPES,
  type PropertyUnit,
} from "@/lib/genshin/constants/properties";

// ステータスの定義を取得
export function getPropertyDefinition(propertyType: number) {
  const definition = PROPERTY_TYPES[propertyType];

  if (!definition) {
    throw new Error(`未定義のステータス: ${propertyType}`);
  }

  return definition;
}

export function parsePropertyValue(value: string, unit: PropertyUnit): number {
  const text = value.trim();

  // 単位が一致しているか確認
  if (text.endsWith("%") !== (unit === "%")) {
    throw new Error(`ステータスの単位が不正: ${value}`);
  }

  // %を取り除く
  const normalized = unit === "%" ? text.slice(0, -1) : text;

  // 数値に変換
  const number = Number(normalized);

  // 空文字・不正な数値を検証
  if (normalized.trim() === "" || !Number.isFinite(number)) {
    throw new Error(`ステータスの数値が不正: ${value}`);
  }

  return number;
}

// ステータスの整形
export function normalizeProperty(property: {
  property_type: number;
  value: string;
}) {
  const definition = getPropertyDefinition(property.property_type);

  return {
    name: definition.name,
    value: parsePropertyValue(property.value, definition.unit),
    unit: definition.unit,
  };
}

export function normalizeCharacterProperty(property: {
  property_type: number;
  base: string;
  add: string;
  final: string;
}) {
  const { name, unit } = getPropertyDefinition(property.property_type);

  return {
    name,
    unit,
    base: parsePropertyValue(property.base, unit),
    add: property.add === "" ? null : parsePropertyValue(property.add, unit),
    final: parsePropertyValue(property.final, unit),
  };
}
