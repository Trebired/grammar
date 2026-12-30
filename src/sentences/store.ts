import type { SentenceConfig } from "./../types.js";

type SentenceStore = { config: SentenceConfig | null };

type ConfigDocument = { querySelector(selector: string): { textContent: string | null } | null };

const GRAMMAR_CONFIG_ATTR = "data-trebired-grammar";
const STORE_KEY = Symbol.for ("trebired.grammar.sentences");
const EMPTY_CONFIG: SentenceConfig = {};

function sentenceStore(): SentenceStore {
  const holder = globalThis as unknown as Record<symbol, SentenceStore|undefined>;
  if (!holder[STORE_KEY]) holder[STORE_KEY] = { config: null };
  return holder[STORE_KEY] as SentenceStore;
}

function hasSentenceSections(config: SentenceConfig): boolean {
  return Boolean(config.listLocales || config.notes || config.sentences || config.words);
}

function registerSentences(config: SentenceConfig = {}): void {
  if (!config || !hasSentenceSections(config)) return;
  const store = sentenceStore();
  const current = store.config || EMPTY_CONFIG;
  store.config = {
    listLocales: { ...current.listLocales, ...config.listLocales },
    notes: { ...current.notes, ...config.notes },
    sentences: { ...current.sentences, ...config.sentences },
    words: { ...current.words, ...config.words },
  };
}

function readDocumentConfig(): SentenceConfig | null {
  const doc = (globalThis as { document?: ConfigDocument }).document;
  if (!doc) return null;
  const script = doc.querySelector(`script[type="application/json"][${GRAMMAR_CONFIG_ATTR}]`);
  if (!script) return null;
  try {
    return JSON.parse(script.textContent || "{}") as SentenceConfig;
  } catch {
    return null;
  }
}

function sentenceConfig(): SentenceConfig {
  const store = sentenceStore();
  if (!store.config) store.config = readDocumentConfig();
  return store.config || EMPTY_CONFIG;
}

function grammarConfigJson(): string {
  return JSON.stringify(sentenceStore().config || EMPTY_CONFIG).replace(/</gu, "\\u003c");
}

export { GRAMMAR_CONFIG_ATTR, grammarConfigJson, registerSentences, sentenceConfig };
