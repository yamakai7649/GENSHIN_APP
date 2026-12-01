import { ELEMENT_NAMES } from "@/lib/genshin/constants/elements";

export function normalizeElement(element: string) {
  if (!Object.hasOwn(ELEMENT_NAMES, element)) {
    throw new Error(`未定義の元素: ${element}`);
  }

  return ELEMENT_NAMES[element as keyof typeof ELEMENT_NAMES];
}
