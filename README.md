# @trebired/grammar

Rule-based Czech and English grammar for interface text: personal names in every grammatical case, plural-aware counts, ordinals, lists, articles, and sentences built from configured patterns.

`@trebired/grammar` owns the grammar: declension rules, gender detection from names, plural selection, and number formatting per language. Callers own the words: noun forms for counts, the sentence patterns and words a sentence fills in (usually from a preset such as `@trebired/configs/grammar/preset_01`), message text, and any name they want spelled differently through overrides. It does not own translations, message storage, or language negotiation; `@trebired/i18n` uses it for message pipes and plural messages.

## Install

Runtime support: Bun 1+.

```sh
bun i @trebired/grammar
```

## Quick Start

```ts
import { declineName, formatCount, vocative } from "@trebired/grammar";

vocative("Miroslav Machynka", "cs");               // "Miroslave Machynko"
declineName("Jana Machynková", "dative", "cs");    // "Janě Machynkové"
formatCount(2, { one: "soubor", few: "soubory", many: "souboru", other: "souborů" }, "cs"); // "2 soubory"
formatCount(1, { one: "file", other: "files" }, "en"); // "1 file"
```

## Concepts

### Languages

Every function takes a language. `cs` and `en` are supported; regional tags such as `cs-CZ` normalise to their base, and anything else is treated as `en`.

### Names and gender

A name is a string (`"Ing. Jan Novák, Ph.D."`) or parts (`{ given, surname, gender }`). Degrees before and after the name are kept as written, particles such as `van` and `de` are not declined, initials stay, and hyphenated surnames decline part by part. Gender comes from an explicit `gender`, then the surname (`-ová`, `-á`), then the given name, and decides the paradigm: `Saša Novák` is masculine, `Saša Nováková` feminine.

### Czech cases

`declineName` returns all seven cases: nominative, genitive, dative, accusative, vocative, locative, instrumental. Masculine names follow the *pán*, *muž*, *předseda*, *soudce* and adjectival patterns, including mobile *e* (Pavel → Pavla, Marek → Marku, Němec → Němče); feminine names follow *žena*, *růže* and the adjectival `-ová/-á` pattern. In a full name only the last word takes `-ovi` (Miroslavu Machynkovi). English names are returned unchanged in every case.

### Unknown names stay unchanged

A word the rules cannot classify, such as a foreign name ending in `-i` or a female surname without `-á`, is returned as written. The package never garbles a name; pass `overrides` per call, or register them once with `configureGrammar()`, for anything it gets wrong.

### Counts and plural forms

Plural forms are objects keyed by CLDR category (`zero`, `one`, `two`, `few`, `many`, `other`; `other` is required). Czech uses `one` (1), `few` (2–4), `many` (decimals, 1,5 souboru) and `other` (0, 5+); English uses `one` and `other`. Numbers are formatted for the language (1 000 and 1,5 in Czech).

### Sentences

A sentence is a named pattern per language that the caller fills with words. `sentence("facts", { facts: ["name", "address"], subject: "server" }, lang)` renders the `facts` pattern, for example "The name and address of this server." or "Název a adresa tohoto serveru.".

A pattern slot is `{name option option}`:

- a case name (`genitive`, `locative`, …) picks the Czech form; English ignores it
- `this`, `your`, `none` or `its` puts a determiner in front, declined to the noun's gender, number and case ("tohoto serveru", "vaše klíče", "žádná nasazení"); `bare` leaves it out
- `plural` uses the plural forms. A noun that has only one number in a language, such as English "software" or Czech "data", uses that number and its determiner agrees with it
- `base`, `third`, `imperative` or `infinitive` picks a verb form
- `or` joins a list with "or" instead of "and"
- `prep=v` prints a vocalized Czech preposition in front ("ve vašem účtu")

`{?name|text}` prints its text only when the slot has a value, and `{#key}` prints a shared note. The first letter of a sentence is capitalized. A `note` slot adds one more sentence: a note key or `{ text }`.

A slot value is a word key (`"server"`), `{ word, det, plural }`, `{ text }` for text the caller already put in the case the slot needs, or a list of these. Words carry their English forms and their Czech gender and seven case forms, so the caller never writes a declined word.

## Configuration

### configureGrammar

Call `configureGrammar()` once where the application starts, on the server and in the browser. Every option is optional, and calling it again adds to what was registered before.

```ts
import { configureGrammar } from "@trebired/grammar";

configureGrammar({
  logger,
  names: { feminine: ["Nikita"], masculine: ["Saša"] },
  overrides: { "Jan Křtitel": { vocative: "Jane Křtiteli" } },
});
```

- `logger` / `loggerAdapter`: any logger `@trebired/logger-adapter` accepts. Without one the package is silent.
- `names`: given names whose gender the tables get wrong or do not know; they win over the built-in tables.
- `overrides`: exact forms for a full name, per case; a per-call `overrides` option still wins.
- `sentences`, `notes`, `words`, `listLocales`: sentence patterns, shared notes, words and list locales (see Config file).

### Config file

On the server, sentence patterns and words come from `.trebired/grammar/config.ts`:

```ts
import { defineConfig, noun } from "@trebired/grammar/config";

export default defineConfig({
  forVersion: "0.3.0",
  presets: { use: ["@trebired/configs/grammar/preset_01"] },
  words: {
    server: noun("mi", ["server", "servers"], [
      "server|serveru|serveru|server|servere|serveru|serverem",
      "servery|serverů|serverům|servery|servery|serverech|servery",
    ]),
  },
});
```

- `sentences`: `{ kind: { cs, en } }` patterns.
- `notes`: `{ key: { cs, en } }` short sentences for `{#key}` and the `note` slot.
- `words`: nouns as `en: { one, other }` and `cs: { gender, one, other }` (or `noun(gender, [one, other], [csOne, csOther])`), where `gender` is `ma`, `mi`, `f` or `n` and each Czech form list is the seven cases joined by `|` in the order nominative, genitive, dative, accusative, vocative, locative, instrumental. A noun that exists only in the plural leaves its singular form empty (`noun("n", ["data"], ["", "data|dat|…"])`). `phrase(adjective, noun)` joins form lists case by case, so "vzdálený|vzdáleného|…" and "repozitář|repozitáře|…" give "vzdálený repozitář|vzdáleného repozitáře|…"; a part with one form stays the same in every case. A Czech noun may add `prefix` or `suffix` text that does not decline, such as `suffix: " dokumentace"` (`noun(gender, en, cs, { prefix, suffix })`). Verbs are `en: { base, third }` and `cs: { imperative, infinitive, third }` (or `verb([base, third], [imperative, infinitive, third])`).
- `listLocales`: the locale lists are joined with, per language, such as `en-GB` for lists without a serial comma.

Presets merge first and the file's own entries win. `installGrammarConfig(projectRoot, { logger })` loads the file and registers it; `loadGrammarConfig(projectRoot)` only loads it.

## Runtime

### Logging

The package logs through `@trebired/logger-adapter`'s browser entry, so the same code runs in Bun and in the browser. Its source is the package name and its group prefix comes from the shipped `.trebired/logger/config.ts` (`trebired.grammar`). It logs its initialization when `configureGrammar()` receives a logger, and warns when a message uses a pipe the package does not provide or a sentence uses a kind, word or note that is not configured. Loading a config file logs an error for every pattern, note or word that misses a language. With no logger configured nothing is printed.

### Browser

The browser cannot read the config file. Either call `configureGrammar()` with the same sentences there, or render `grammarConfigJson()` into `<script type="application/json" data-trebired-grammar>` (`GRAMMAR_CONFIG_ATTR`), which `sentence()` reads on first use. Registered sentences live on `globalThis`, so every copy of the package in one page or process shares them.

## Public API

### Configuration

- `configureGrammar({ logger, loggerAdapter, names, overrides, sentences, notes, words, listLocales })` and the `GrammarConfig` and `GrammarNames` types.
- `@trebired/grammar/config`: `defineConfig(config)`, `noun(gender, en, cs, affixes)`, `phrase(...parts)`, `verb(en, cs)`, `loadGrammarConfig(projectRoot)`, `installGrammarConfig(projectRoot, { logger, loggerAdapter })`, `GRAMMAR_CONFIG_PATH`, and the `GrammarFileConfig` and `InstallGrammarOptions` types. This entry runs on the server only.

### Sentences

- `sentence(kind, slots, language)`: the configured pattern filled with the slots, or `""` when the kind is unknown.
- `note(key, language)`: a configured note.
- `grammarConfigJson()` and `GRAMMAR_CONFIG_ATTR` for the browser script, `SENTENCE_DETERMINERS`.

### Names

- `declineName(name, grammaticalCase, language, { gender, overrides })`, with shortcuts `genitive`, `dative`, `accusative`, `vocative`, `locative`, `instrumental`.
- `possessive(name, language, { possessed, plural, gender, style })`: Czech possessive adjective for a single name (`Miroslavův`, `Janina`), genitive for a full name; English `Miroslav's`, `James's` (`style: "apostrophe"` gives `James'`).
- `parseName(name, language)`, `detectGender(name, language)`, `nameText(name)`.

### Counts and numbers

- `pluralCategory(count, language, { type })`, `selectPlural(count, forms, language)`, `isPluralForms(value)`, `PLURAL_CATEGORIES`.
- `formatCount(count, forms, language, { number, separator })`, `formatNumber(value, language, options)`, `ordinal(value, language)` (1st, 22nd; 3. in Czech).

### Text

- `formatList(items, language, { type, style, locale })`: "Jan, Petr a Eva", "Jan, Petr, and Eva"; `locale` overrides the language's list locale.
- `indefiniteArticle(word)` and `withIndefiniteArticle(word)`: "an hour", "a user", "an MBA".
- `vocalizePreposition(preposition, nextWord)`: Czech v/ve, s/se, z/ze, k/ke.
- `upper`, `lower`, `capitalize`.

### Pipes

`applyGrammarPipe(value, pipe, args, language)` is the single entry message formatters call. Pipes: every case name, `possessive`, `number`, `ordinal`, `list`, `article`, `prep`, `upper`, `lower`, `capitalize`. A case pipe takes an optional gender argument (`vocative:f`); `possessive` takes the possessed gender (`possessive:f`). `prep` takes the preposition and prints it in front of the value, vocalized for Czech: `{{ table | prep:z }}` gives "z tabulky" or "ze sessions", `{{ place | prep:V }}` gives "Ve Vsetíně". Other languages print the preposition unchanged. Unknown pipes return the value as text. `GRAMMAR_PIPES` and `isGrammarPipe(name)` list and test them.

### Types

`GrammarLanguage`, `GrammarCase`, `Gender`, `NameInput`, `NameParts`, `ParsedName`, `CaseForms`, `DeclineOptions`, `NameOverrides`, `PossessiveOptions`, `PossessedGender`, `PluralCategory`, `PluralForms`, `CountOptions`, `ListOptions`, `NounGender`, `VerbForm`, `LanguageText`, `EnglishWord`, `CzechWord`, `SentenceWord`, `SentenceConfig`, `SentenceDeterminer`, `SentenceItem`, `SentenceSlot`, `SentenceSlots`, `SentenceText`, `SentenceWordRef`.

## What It Does Not Do

This package does not:

- decline common nouns, adjectives, or place names by rule; counts and sentences take the noun forms from the caller or the config
- translate text or store messages
- guess a language from text
- support languages other than Czech and English
- ship name dictionaries; its only runtime dependencies are `@trebired/utils` and `@trebired/logger-adapter`
- read a config file in the browser; `@trebired/grammar/config` loads it on the server, and the browser gets it through `configureGrammar()` or the document script
- ship sentence patterns or words of its own; they come from config and presets
