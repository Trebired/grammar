import { isGrammarCase } from "./../names/cases.js";
import { formatList } from "./../text/list.js";
import { vocalizePreposition } from "./../text/preposition.js";
import { determinerText, isSentenceDeterminer } from "./determiners.js";
import { noteText, resolveItem, type ItemOptions } from "./lookup.js";
import { sentenceConfig } from "./store.js";
import type { GrammarLanguage, SentenceItem, SentenceSlot, SentenceSlots, VerbForm } from "./../types.js";

type TokenOptions = ItemOptions& {
  or: boolean;
  prep: string;
};

type RenderContext = {
  language: GrammarLanguage;
  slots: SentenceSlots;
};

const VERB_FORMS: readonly VerbForm[] = ["base", "imperative", "infinitive", "third"];

function isVerbForm(value: string): value is VerbForm {
  return (VERB_FORMS as readonly string[]).includes(value);
}

function parseOptions(words: string[]): TokenOptions {
  const options: TokenOptions = { grammaticalCase: "nominative", or: false, plural: false, prep: "" };
  for (const word of words) {
    if (isGrammarCase(word)) options.grammaticalCase = word;
    else if (isSentenceDeterminer(word)) options.det = word;
    else if (isVerbForm(word)) options.form = word;
    else if (word === "plural") options.plural = true;
    else if (word === "or") options.or = true;
    else if (word.startsWith("prep=")) options.prep = word.slice("prep=".length);
  }
  return options;
}

function slotItems(slot: SentenceSlot): SentenceItem[] {
  if (slot === null || slot === undefined || typeof slot === "boolean") return [];
  const items = Array.isArray(slot) ? slot : [slot];
  return items.filter((item) => item !== null && item !== undefined && item !== "");
}

function slotPresent(slot: SentenceSlot): boolean {
  return slot === true || slotItems(slot).length > 0;
}

function renderSlot(slot: SentenceSlot, options: TokenOptions, language: GrammarLanguage): string {
  const resolved = slotItems(slot).map((item) => resolveItem(item, options, language));
  if (!resolved.length) return "";
  const locale = sentenceConfig().listLocales?.[language];
  const joined = formatList(resolved.map((item) => item.text), language, { locale, type: options.or ? "disjunction" : "conjunction" });
  const [first] = resolved;
  const det = first.det && !first.literal
  ? determinerText({ det: first.det, gender: first.gender, grammaticalCase: options.grammaticalCase, language, plural: first.plural })
  : "";
  const phrase = det ? `${det} ${joined}` : joined;
  return options.prep ? `${vocalizePreposition(options.prep, phrase)} ${phrase}` : phrase;
}

function matchingBrace(pattern: string, open: number): number {
  let depth = 0;
  for (let position = open; position < pattern.length; position += 1) {
    if (pattern[position] === "{") depth += 1;
    if (pattern[position] === "}") depth -= 1;
    if (depth === 0) return position;
  }
  return -1;
}

function renderToken(body: string, context: RenderContext): string {
  if (body.startsWith("?")) {
    const bar = body.indexOf("|");
    const name = body.slice(1, bar).trim();
    return bar > 0 && slotPresent(context.slots[name]) ? renderPattern(body.slice(bar + 1), context) : "";
  }
  if (body.startsWith("#")) return noteText(body.slice(1).trim(), context.language);
  const [name = "", ...options] = body.trim().split(/\s+/u);
  return renderSlot(context.slots[name], parseOptions(options), context.language);
}

function renderPattern(pattern: string, context: RenderContext): string {
  let output = "";
  let index = 0;
  while (index < pattern.length) {
    const open = pattern.indexOf("{", index);
    const close = open < 0 ? -1 : matchingBrace(pattern, open);
    if (close < 0) return output + pattern.slice(index);
    output += pattern.slice(index, open) + renderToken(pattern.slice(open + 1, close), context);
    index = close + 1;
  }
  return output;
}

export { renderPattern };
