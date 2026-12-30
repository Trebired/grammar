const SENTENCE_CONFIG = {
  listLocales: { cs: "cs", en: "en-GB" },
  notes: { irreversible: { cs: "Tuto akci nelze vrátit.", en: "This can't be undone." } },
  sentences: {
    controls: { cs: "{actions imperative or} {subject accusative this}.", en: "{actions base or} {subject this}." },
    counts: {
      cs: "Počet {items genitive plural} {subject locative this prep=v}{?running| a kolik z nich běží}.",
      en: "The number of {items plural} in {subject this}{?running| and how many of them are running}.",
    },
    danger: {
      cs: "{verb third} {subject accusative this}{?removed| i {removed instrumental plural prep=s}}. {#irreversible}",
      en: "{verb third} {subject this}{?removed| with {removed plural its}}. {#irreversible}",
    },
    empty: { cs: "Zatím {items plural none}.", en: "{items plural none} yet." },
    facts: { cs: "{facts} {subject genitive this}{?order|, od nejnovějších}.", en: "The {facts} of {subject this}{?order|, newest first}." },
    permission: {
      cs: "Nemáte oprávnění {actions infinitive or} {subject accusative this}.",
      en: "You don't have permission to {actions base or} {subject this}.",
    },
  },
  words: {
    account: { cs: { gender: "mi", one: "účet|účtu|účtu|účet|účte|účtu|účtem" }, en: { one: "account" } },
    deployment: {
      cs: {
        gender: "n",
        one: "nasazení|nasazení|nasazení|nasazení|nasazení|nasazení|nasazením",
        other: "nasazení|nasazení|nasazením|nasazení|nasazení|nasazeních|nasazeními",
      },
      en: { one: "deployment", other: "deployments" },
    },
    delete: { cs: { imperative: "smažte", infinitive: "smazat", third: "smaže" }, en: { base: "delete", third: "deletes" } },
    key: { cs: { gender: "mi", one: "klíč", other: "klíče" }, en: { one: "key", other: "keys" } },
    software: { cs: { gender: "mi", one: "software|softwaru|softwaru|software|software|softwaru|softwarem" }, en: { one: "software" } },
    stats: { cs: { gender: "n", other: "data|dat|datům|data|data|datech|daty" }, en: { one: "data" } },
    keyPage: { cs: { gender: "f", one: "stránka|stránky|stránce|stránku", other: "stránky", suffix: " klíčů" }, en: { one: "key page" } },
    log: { cs: { gender: "mi", one: "log", other: "logy|logů|logům|logy|logy|lozích|logy" }, en: { one: "log", other: "logs" } },
    name: { cs: { gender: "mi", one: "název" }, en: { one: "name" } },
    organization: {
      cs: { gender: "f", one: "organizace|organizace|organizaci|organizaci|organizace|organizaci|organizací" },
      en: { one: "organization" },
    },
    process: { cs: { gender: "mi", one: "proces|procesu|procesu|proces|procese|procesu|procesem" }, en: { one: "process" } },
    restart: { cs: { imperative: "restartujte", infinitive: "restartovat" }, en: { base: "restart" } },
    start: { cs: { imperative: "spusťte", infinitive: "spustit" }, en: { base: "start" } },
    stop: { cs: { imperative: "zastavte", infinitive: "zastavit" }, en: { base: "stop" } },
    team: { cs: { gender: "mi", one: "tým", other: "týmy|týmů|týmům|týmy|týmy|týmech|týmy" }, en: { one: "team", other: "teams" } },
    user: {
      cs: { gender: "ma", one: "uživatel", other: "uživatelé|uživatelů|uživatelům|uživatele|uživatelé|uživatelích|uživateli" },
      en: { one: "user", other: "users" },
    },
  },
};

const SENTENCES = [
  ["facts", { facts: ["name", { word: "key", plural: true }], subject: "process" }, "en", "The name and keys of this process."],
  ["facts", { facts: ["name", { word: "key", plural: true }], subject: "process" }, "cs", "Název a\u00a0klíče tohoto procesu."],
  [
    "facts",
    { facts: [{ word: "key", plural: true }], order: true, subject: { det: "your", word: "account" } },
    "en",
    "The keys of your account, newest first."
  ],
  [
    "facts",
    { facts: [{ word: "key", plural: true }], order: true, subject: { det: "your", word: "account" } },
    "cs",
    "Klíče vašeho účtu, od nejnovějších."
  ],
  ["counts", { items: ["user", "team"], subject: "organization" }, "en", "The number of users and teams in this organization."],
  ["counts", { items: ["user", "team"], subject: "organization" }, "cs", "Počet uživatelů a\u00a0týmů v této organizaci."],
  [
    "counts",
    { items: ["deployment"], running: true, subject: "process" },
    "en",
    "The number of deployments in this process and how many of them are running."
  ],
  ["controls", { actions: ["start", "stop", "restart"], subject: "process" }, "en", "Start, stop or restart this process."],
  ["controls", { actions: ["start", "stop", "restart"], subject: "process" }, "cs", "Spusťte, zastavte nebo restartujte tento proces."],
  [
    "danger",
    { removed: ["deployment", "log"], subject: "process", verb: "delete" },
    "en",
    "Deletes this process with its deployments and logs. This can't be undone."
  ],
  [
    "danger",
    { removed: ["deployment", "log"], subject: "process", verb: "delete" },
    "cs",
    "Smaže tento proces i s nasazeními a\u00a0logy. Tuto akci nelze vrátit."
  ],
  ["empty", { items: "deployment" }, "en", "No deployments yet."],
  ["empty", { items: "deployment" }, "cs", "Zatím žádná nasazení."],
  ["empty", { items: "user" }, "cs", "Zatím žádní uživatelé."],
  ["empty", { items: "team" }, "cs", "Zatím žádné týmy."],
  ["empty", { items: { plural: false, word: "team" } }, "en", "No team yet."],
  ["empty", { items: { plural: false, word: "team" } }, "cs", "Zatím žádný tým."],
  ["permission", { actions: ["start", "stop"], subject: "process" }, "cs", "Nemáte oprávnění spustit nebo zastavit tento proces."],
  ["permission", { actions: ["start"], subject: { det: "bare", plural: true, word: "team" } }, "en", "You don't have permission to start teams."],
  ["facts", { facts: [{ text: "CPU" }], note: { text: "Extra." }, subject: "process" }, "en", "The CPU of this process. Extra."],
  ["empty", { items: "keyPage" }, "cs", "Zatím žádné stránky klíčů."],
  ["empty", { items: "software" }, "cs", "Zatím žádný software."],
  ["empty", { items: "software" }, "en", "No software yet."],
  ["facts", { facts: ["name"], subject: "stats" }, "cs", "Název těchto dat."],
  ["facts", { facts: ["name"], subject: "stats" }, "en", "The name of this data."],
  ["facts", { facts: ["name"], subject: "keyPage" }, "cs", "Název této stránky klíčů."],
  ["facts", { facts: ["name"], note: "irreversible", subject: { text: "Postgres" } }, "en", "The name of Postgres. This can't be undone."],
];

export { SENTENCE_CONFIG, SENTENCES };
