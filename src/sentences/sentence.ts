import { normalizeGrammarLanguage } from "./../language.js";
import { grammarLog } from "./../logging.js";
import { capitalize } from "./../text/casing.js";
import { noteText } from "./lookup.js";
import { renderPattern } from "./pattern.js";
import { sentenceConfig } from "./store.js";
import type { GrammarLanguage, SentenceSlot, SentenceSlots } from "./../types.js";

function tidy(text: string): string {
  return text.replace(/\s{2,}/gu, " ").replace(/\s+([.,:;?!])/gu, "$1").trim();
}

function slotNote(value: SentenceSlot, language: GrammarLanguage): string {
  if (typeof value === "string") return value ? noteText(value, language) : "";
  if (value && typeof value === "object" && !Array.isArray(value) && "text"in value) return value.text;
  return "";
}

function sentence(kind: string, slots: SentenceSlots = {}, language?: unknown): string {
  const lang = normalizeGrammarLanguage(language);
  const pattern = sentenceConfig().sentences?.[kind]?.[lang];
  if (!pattern) {
    grammarLog().warn("sentences", "unknown sentence", { kind, language: lang });
    return "";
  }
  const main = capitalize(tidy(renderPattern(pattern, { language: lang, slots })), lang);
  const extra = slotNote(slots.note, lang);
  return extra ? `${main} ${extra}` : main;
}

function note(key: string, language?: unknown): string {
  return noteText(key, normalizeGrammarLanguage(language));
}

export { note, sentence };
