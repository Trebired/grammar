import type { NounGender, SentenceWord } from "./../types.js";

type NounAffixes = {
  prefix?: string;
  suffix?: string;
};

function noun(gender: NounGender, en: string[], cs: string[], affixes: NounAffixes = {}): SentenceWord {
  const [one, other] = cs;
  return {
    cs: { gender, one, ...(other ? { other } : {}), ...affixes },
    en: { one: en[0], ...(en[1] ? { other: en[1] } : {}) },
  };
}

function phrase(...parts: string[]): string {
  const lists = parts.map((part) => part.split("|"));
  const size = Math.max(0, ...lists.map((list) => list.length));
  return Array.from({ length: size }, (_, index) => lists.map((list) => list[index] ?? list[0]).join(" ")).join("|");
}

function verb(en: string[], cs: string[]): SentenceWord {
  return { cs: { imperative: cs[0], infinitive: cs[1], third: cs[2] }, en: { base: en[0], third: en[1] } };
}

export { noun, phrase, verb };
