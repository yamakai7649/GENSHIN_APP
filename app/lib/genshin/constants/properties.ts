export type PropertyUnit = "%" | null;

export type PropertyDefinition = {
  name: string;
  unit: PropertyUnit;
};

export const PROPERTY_TYPES: Partial<Record<number, PropertyDefinition>> = {
  // 基本ステータス
  1: { name: "HP", unit: null },
  2: { name: "HP", unit: null },
  3: { name: "HP", unit: "%" },
  4: { name: "基礎攻撃力", unit: null },
  5: { name: "攻撃力", unit: null },
  6: { name: "攻撃力", unit: "%" },
  7: { name: "防御力", unit: null },
  8: { name: "防御力", unit: null },
  9: { name: "防御力", unit: "%" },

  // 追加ステータス
  20: { name: "会心率", unit: "%" },
  22: { name: "会心ダメージ", unit: "%" },
  23: { name: "元素チャージ効率", unit: "%" },
  26: { name: "与える治療効果", unit: "%" },
  27: { name: "受ける治療効果", unit: "%" },
  28: { name: "元素熟知", unit: null },

  // 物理
  29: { name: "物理耐性", unit: "%" },
  30: { name: "物理ダメージバフ", unit: "%" },

  // 元素ダメージ
  40: { name: "炎元素ダメージバフ", unit: "%" },
  41: { name: "雷元素ダメージバフ", unit: "%" },
  42: { name: "水元素ダメージバフ", unit: "%" },
  43: { name: "草元素ダメージバフ", unit: "%" },
  44: { name: "風元素ダメージバフ", unit: "%" },
  45: { name: "岩元素ダメージバフ", unit: "%" },
  46: { name: "氷元素ダメージバフ", unit: "%" },

  // 元素耐性
  50: { name: "炎元素耐性", unit: "%" },
  51: { name: "雷元素耐性", unit: "%" },
  52: { name: "水元素耐性", unit: "%" },
  53: { name: "草元素耐性", unit: "%" },
  54: { name: "風元素耐性", unit: "%" },
  55: { name: "岩元素耐性", unit: "%" },
  56: { name: "氷元素耐性", unit: "%" },

  // その他
  80: { name: "クールタイム短縮", unit: "%" },
  81: { name: "シールド強化", unit: "%" },

  // キャラクターの合計ステータス
  2000: { name: "HP上限", unit: null },
  2001: { name: "攻撃力", unit: null },
  2002: { name: "防御力", unit: null },

  999999: { name: "スタミナ上限", unit: null },
};
