import { GRAMMAR_CASES } from "./../names/cases.js";
import type { GrammarCase, GrammarLanguage, NounGender, SentenceDeterminer } from "./../types.js";

type CzechDeterminerTable = Record<"one"|"other", Record<NounGender, string>>;

const SENTENCE_DETERMINERS: readonly SentenceDeterminer[] = ["bare", "its", "none", "this", "your"];

const CZECH_DETERMINERS: Record<Exclude<SentenceDeterminer, "bare"|"its">, CzechDeterminerTable> = {
  none: {
    one: {
      f: "žádná|žádné|žádné|žádnou|žádná|žádné|žádnou",
      ma: "žádný|žádného|žádnému|žádného|žádný|žádném|žádným",
      mi: "žádný|žádného|žádnému|žádný|žádný|žádném|žádným",
      n: "žádné|žádného|žádnému|žádné|žádné|žádném|žádným",
    },
    other: {
      f: "žádné|žádných|žádným|žádné|žádné|žádných|žádnými",
      ma: "žádní|žádných|žádným|žádné|žádní|žádných|žádnými",
      mi: "žádné|žádných|žádným|žádné|žádné|žádných|žádnými",
      n: "žádná|žádných|žádným|žádná|žádná|žádných|žádnými",
    },
  },
  this: {
    one: {
      f: "tato|této|této|tuto|tato|této|touto",
      ma: "tento|tohoto|tomuto|tohoto|tento|tomto|tímto",
      mi: "tento|tohoto|tomuto|tento|tento|tomto|tímto",
      n: "toto|tohoto|tomuto|toto|toto|tomto|tímto",
    },
    other: {
      f: "tyto|těchto|těmto|tyto|tyto|těchto|těmito",
      ma: "tito|těchto|těmto|tyto|tito|těchto|těmito",
      mi: "tyto|těchto|těmto|tyto|tyto|těchto|těmito",
      n: "tato|těchto|těmto|tato|tato|těchto|těmito",
    },
  },
  your: {
    one: {
      f: "vaše|vaší|vaší|vaši|vaše|vaší|vaší",
      ma: "váš|vašeho|vašemu|vašeho|váš|vašem|vaším",
      mi: "váš|vašeho|vašemu|váš|váš|vašem|vaším",
      n: "vaše|vašeho|vašemu|vaše|vaše|vašem|vaším",
    },
    other: {
      f: "vaše|vašich|vašim|vaše|vaše|vašich|vašimi",
      ma: "vaši|vašich|vašim|vaše|vaši|vašich|vašimi",
      mi: "vaše|vašich|vašim|vaše|vaše|vašich|vašimi",
      n: "vaše|vašich|vašim|vaše|vaše|vašich|vašimi",
    },
  },
};

const ENGLISH_DETERMINERS: Record<SentenceDeterminer, [string, string]> = {
  bare: ["", ""],
  its: ["its", "its"],
  none: ["no", "no"],
  this: ["this", "these"],
  your: ["your", "your"],
};

type DeterminerInput = {
  det: SentenceDeterminer;
  gender: NounGender;
  grammaticalCase: GrammarCase;
  language: GrammarLanguage;
  plural: boolean;
};

function caseForm(forms: string, grammaticalCase: GrammarCase): string {
  const parts = forms.split("|");
  return parts[GRAMMAR_CASES.indexOf(grammaticalCase)] || parts[0] || "";
}

function determinerText(input: DeterminerInput): string {
  if (input.language === "en") return ENGLISH_DETERMINERS[input.det][input.plural ? 1 : 0];
  if (input.det === "bare" || input.det === "its") return "";
  const table = CZECH_DETERMINERS[input.det][input.plural ? "other" : "one"];
  return caseForm(table[input.gender] || table.mi, input.grammaticalCase);
}

function isSentenceDeterminer(value: unknown): value is SentenceDeterminer {
  return typeof value === "string" && (SENTENCE_DETERMINERS as readonly string[]).includes(value);
}

export { SENTENCE_DETERMINERS, caseForm, determinerText, isSentenceDeterminer };
