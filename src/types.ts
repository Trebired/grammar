import type { LoggerAdapterLogger, LoggerAdapterWriter } from "@package/logger-adapter/browser";

type GrammarLanguage = "cs" | "en";

type GrammarCase =
|"nominative"
|"genitive"
|"dative"
|"accusative"
|"vocative"
|"locative"
|"instrumental";

type Gender = "m" | "f" | "unknown";

type NameParts = {
  full?: string;
  gender?: Gender;
  given?: string;
  surname?: string;
};

type NameInput = string | NameParts;

type ParsedName = {
  gender: Gender;
  given: string[];
  surname: string;
  titlesAfter: string[];
  titlesAfterSeparator: string;
  titlesBefore: string[];
};

type CaseForms = Record<GrammarCase, string>;

type NameOverrides = Record<string, Partial<Record<GrammarCase, string>>>;

type GrammarNames = {
  feminine?: string[];
  masculine?: string[];
};

type NounGender = "ma" | "mi" | "f" | "n";

type SentenceDeterminer = "bare" | "its" | "none" | "this" | "your";

type VerbForm = "base" | "imperative" | "infinitive" | "third";

type LanguageText = Partial<Record<GrammarLanguage, string>>;

type EnglishWord = {
  base?: string;
  one?: string;
  other?: string;
  third?: string;
};

type CzechWord = {
  gender?: NounGender;
  imperative?: string;
  infinitive?: string;
  one?: string;
  other?: string;
  prefix?: string;
  suffix?: string;
  third?: string;
};

type SentenceWord = {
  cs?: CzechWord;
  en?: EnglishWord;
};

type SentenceConfig = {
  listLocales?: LanguageText;
  notes?: Record<string, LanguageText>;
  sentences?: Record<string, LanguageText>;
  words?: Record<string, SentenceWord>;
};

type SentenceText = { text: string };

type SentenceWordRef = {
  det?: SentenceDeterminer;
  plural?: boolean;
  word: string;
};

type SentenceItem = string | SentenceText | SentenceWordRef;

type SentenceSlot = SentenceItem | SentenceItem[] | boolean | null | undefined;

type SentenceSlots = Record<string, SentenceSlot>;

type GrammarConfig = SentenceConfig& {
  logger?: LoggerAdapterLogger | null;
  loggerAdapter?: LoggerAdapterWriter | null;
  names?: GrammarNames;
  overrides?: NameOverrides;
};

type DeclineOptions = {
  gender?: Gender;
  overrides?: NameOverrides;
};

type PossessedGender = "m" | "f" | "n";

type PossessiveOptions = {
  gender?: Gender;
  plural?: boolean;
  possessed?: PossessedGender;
  style?: "apostrophe" | "s";
};

type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

type PluralForms = Partial<Record<Exclude<PluralCategory, "other">, string>>& {
  other: string;
};

type CountOptions = {
  number?: Intl.NumberFormatOptions;
  separator?: string;
};

type ListOptions = {
  locale?: string;
  style?: "long" | "short" | "narrow";
  type?: "conjunction" | "disjunction" | "unit";
};

export type {
  CaseForms,
  CountOptions,
  CzechWord,
  DeclineOptions,
  EnglishWord,
  Gender,
  GrammarCase,
  GrammarConfig,
  GrammarLanguage,
  GrammarNames,
  LanguageText,
  ListOptions,
  NameInput,
  NameOverrides,
  NameParts,
  NounGender,
  ParsedName,
  PluralCategory,
  PluralForms,
  PossessedGender,
  PossessiveOptions,
  SentenceConfig,
  SentenceDeterminer,
  SentenceItem,
  SentenceSlot,
  SentenceSlots,
  SentenceText,
  SentenceWord,
  SentenceWordRef,
  VerbForm,
};
