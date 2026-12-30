import { grammarLog } from "./../logging.js";
import { caseForm } from "./determiners.js";
import { sentenceConfig } from "./store.js";
import type {
  GrammarCase,
  GrammarLanguage,
  NounGender,
  SentenceDeterminer,
  SentenceItem,
  SentenceWord,
  VerbForm,
} from "./../types.js";

type ItemOptions = {
  det?: SentenceDeterminer;
  form?: VerbForm;
  grammaticalCase: GrammarCase;
  plural: boolean;
};

type ResolvedItem = {
  det?: SentenceDeterminer;
  gender: NounGender;
  literal: boolean;
  plural: boolean;
  text: string;
};

function wordEntry(key: string): SentenceWord | null {
  const entry = sentenceConfig().words?.[key];
  if (entry) return entry;
  grammarLog().warn("sentences", "unknown word", { word: key });
  return null;
}

function noteText(key: string, language: GrammarLanguage): string {
  const text = sentenceConfig().notes?.[key]?.[language];
  if (text) return text;
  grammarLog().warn("sentences", "unknown note", { language, note: key });
  return "";
}

function verbText(entry: SentenceWord, form: VerbForm, language: GrammarLanguage): string {
  if (language === "en") return (form === "third" ? entry.en?.third : "") || entry.en?.base || "";
  return entry.cs?.[form === "base" ? "infinitive" : form] || "";
}

function usesPlural(forms: { one?: string; other?: string } | undefined, plural: boolean): boolean {
  return plural ? Boolean(forms?.other) : !forms?.one && Boolean(forms?.other);
}

function nounText(entry: SentenceWord, plural: boolean, options: ItemOptions, language: GrammarLanguage): string {
  const forms = language === "en" ? entry.en : entry.cs;
  const chosen = (plural ? forms?.other : forms?.one) || "";
  if (language === "en") return chosen;
  const form = caseForm(chosen, options.grammaticalCase);
  return form ? `${entry.cs?.prefix || ""}${form}${entry.cs?.suffix || ""}` : "";
}

function resolveItem(item: SentenceItem, options: ItemOptions, language: GrammarLanguage): ResolvedItem {
  if (typeof item === "object" && "text"in item) return { gender: "mi", literal: true, plural: options.plural, text: item.text };
  const ref = typeof item === "string" ? { word: item } : item;
  const det = ref.det || options.det;
  const entry = wordEntry(ref.word);
  if (!entry) return { det, gender: "mi", literal: false, plural: options.plural, text: ref.word };
  const plural = usesPlural(language === "en" ? entry.en : entry.cs, ref.plural ?? options.plural);
  const text = options.form ? verbText(entry, options.form, language) : nounText(entry, plural, options, language);
  return { det, gender: entry.cs?.gender || "mi", literal: false, plural, text: text || ref.word };
}

export { noteText, resolveItem };
export type { ItemOptions, ResolvedItem };
