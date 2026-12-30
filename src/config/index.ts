import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { applyPresets, assertCompatibleForVersion, isRecord } from "@trebired/utils";
import { GRAMMAR_LANGUAGES } from "./../language.js";
import { grammarLog, setGrammarLogger } from "./../logging.js";
import { registerSentences } from "./../sentences/store.js";
import type { LoggerAdapterLogger, LoggerAdapterWriter } from "@package/logger-adapter/browser";
import type { SentenceConfig } from "./../types.js";

type GrammarFileConfig = SentenceConfig& {
  forVersion?: string;
  presets?: { use?: string | string[] };
};

type InstallGrammarOptions = {
  logger?: LoggerAdapterLogger | null;
  loggerAdapter?: LoggerAdapterWriter | null;
};

const GRAMMAR_CONFIG_PATH = path.join(".trebired", "grammar", "config.ts");

function defineConfig<TConfig extends GrammarFileConfig>(config: TConfig): TConfig {
  return config;
}

async function packageVersion(): Promise<string> {
  const file = new URL("./../../package.json", import.meta.url);
  return JSON.parse(await fs.readFile(file, "utf8")).version;
}

async function importConfig(file: string): Promise<unknown> {
  return import(pathToFileURL(file).href);
}

function moduleDefault(imported: unknown): Record<string, unknown> {
  const exported = isRecord(imported) && isRecord(imported.default) ? imported.default : imported;
  return isRecord(exported) ? exported : {};
}

function sentenceSections(config: GrammarFileConfig): SentenceConfig {
  const { listLocales, notes, sentences, words } = config;
  return { listLocales, notes, sentences, words };
}

function missingLanguages(section: string, entries: Record<string, unknown>|undefined): string[] {
  return Object.entries(entries || {}).flatMap(([key, value]) => GRAMMAR_LANGUAGES
    .filter((language) => !isRecord(value) || !value[language])
    .map((language) => `${section}.${key}.${language}`));
}

function reportMissingLanguages(config: SentenceConfig): void {
  const missing = [
    ...missingLanguages("sentences", config.sentences),
    ...missingLanguages("notes", config.notes),
    ...missingLanguages("words", config.words),
  ];
  if (missing.length) grammarLog().error("config", "grammar config is missing languages", { missing });
}

async function loadGrammarConfig(projectRoot = process.cwd()): Promise<SentenceConfig> {
  const root = path.resolve(projectRoot);
  const file = path.join(root, GRAMMAR_CONFIG_PATH);
  if (!await fs.access(file).then(() => true, () => false)) return {};
  const version = await packageVersion();
  const own = moduleDefault(await importConfig(file));
  assertCompatibleForVersion({ config: own, configPath: file, forVersion: own.forVersion, label: "grammar", packageVersion: version });
  const applied = await applyPresets(own, {
      importModule: importConfig,
      label: "grammar",
      packageName: "grammar",
      packageVersion: version,
      projectRoot: root,
  });
  const config = sentenceSections(applied.config as GrammarFileConfig);
  reportMissingLanguages(config);
  return config;
}

async function installGrammarConfig(projectRoot = process.cwd(), options: InstallGrammarOptions = {}): Promise<SentenceConfig> {
  if (options.logger || options.loggerAdapter) setGrammarLogger(options.logger, options.loggerAdapter);
  const config = await loadGrammarConfig(projectRoot);
  registerSentences(config);
  grammarLog().info("config", "grammar config installed", {
      sentences: Object.keys(config.sentences || {}).length,
      words: Object.keys(config.words || {}).length,
  });
  return config;
}

export { GRAMMAR_CONFIG_PATH, defineConfig, installGrammarConfig, loadGrammarConfig };
export { noun, phrase, verb } from "./words.js";
export type { GrammarFileConfig, InstallGrammarOptions };
