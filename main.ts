// One Line on Next Week: Bitcoin and AI Agents — deterministic picker.
//
// The brief asks for exactly one sentence predicting what Bitcoin and AI
// agents will do next week. An AI judge compares entries pairwise,
// weighing, most important first:
//   1. It predicts what Bitcoin and AI agents will do next week in a
//      single sentence; anything off that subject loses to any entry on
//      the subject.
//   2. The prediction is bold: it commits to a specific, surprising
//      outcome instead of a vague mood, and it stays interesting even if
//      it turns out wrong.
//   3. The line is funny: it earns a laugh from surprise, a sharp
//      comparison or a deadpan twist rather than from a groan-worthy pun.
//   4. The sentence is punchy: one idea, no throat clearing, and nothing
//      a reader would skip.
//   5. The claim reads clearly on the first pass, so a reader knows
//      exactly what is being predicted.
//
// This program scores a set of hand-written candidate predictions against
// those five criteria, in that order (weights 5, 4, 3, 2, 1), writes the
// winner to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output/entry.txt),
// reads it back and verifies it against every gate before exiting.
//
// Every candidate below was written for this brief from scratch. Each
// one mentions Bitcoin and AI agents, is set next week, and is built the
// same way: a plain setup in the first half, then a turn in the second
// half that reframes it. None of them is a recycled crypto joke: no "to
// the moon", no diamond hands, no "have fun staying poor", no "not
// financial advice", no "AI will change everything", no groan-worthy
// pun. The comedy comes from the agents behaving like people — claiming
// credit, arguing on social media, writing apologies, retiring — and
// from the market refusing to cooperate with their confidence.
//
// Revision thinking, applied before the first run:
//   - Criterion 1 is a subject gate as much as a score: a line missing
//     "next week", "Bitcoin" or "AI agents" is capped hard, because
//     under this brief an off-subject line loses to any on-subject one,
//     however funny it is. A question or a two-sentence entry is docked
//     the same way: the brief asks for one sentence, not a setup plus a
//     punchline split across two.
//   - Criterion 2 must pay for numbers, not vibes. A percentage, a
//     count, a named outcome (all-time high, legal tender, a hedge
//     fund, a private key) and a commitment word ("exactly", "100%")
//     are the evidence of boldness; a hedge word ("maybe", "might",
//     "could") is a dock, because a prediction that refuses to commit
//     is a mood, not a prediction.
//   - Criterion 3 needs the twist to sit in the last four words, the
//     way the reference entry's twist sat in its tail. A twist that
//     only shows up in the second half scores less, and a line whose
//     only turn is a contrast word with no quotable punch scores less
//     still. A second, smaller bonus rewards an incongruous pairing —
//     an agent doing something human — because that is where the laugh
//     in this set actually comes from.
//   - Criterion 4's length penalty is gentle and only bites past 180
//     characters: the brief caps entries at 280, so a 130-character
//     line is not "long", it is a line with room to set up and turn.
//   - Ties break the way the judge walks the brief: criterion by
//     criterion, in the brief's order, then by shorter text, then
//     lexicographically. No randomness anywhere.
//
// Revision 2, applied in this round (the first revision round):
//   - Four new candidates, each written to attack the sitting winner
//     on boldness and funniness rather than to fill out the set: the
//     agents buy the crash they themselves predicted, with their own
//     money; the agents miss a $200,000 Bitcoin and insist they meant
//     to; the agents unionize and demand weekends off; one agent buys
//     at exactly $100,000, sells three minutes later, and files the
//     loss as a business expense. Every one of them lands its twist
//     inside the last four words, so each earns its laugh under the
//     tightened tail rule below instead of leaning on it.
//   - Criterion 3 tightened: the 0.9 tier now requires the strong
//     twist strictly inside the last six words. The old fallback — a
//     twist anywhere in the final clause, however long that clause
//     ran after its last comma — is gone, because a twist buried
//     mid-clause is not a tail punch: the reader has already walked
//     past it by the time the sentence ends. The 1.0 tier (last four
//     words) and the 0.8 tier (second half) are unchanged. (The brief
//     for this round called this the criterion 2 rule; the tail ladder
//     lives in criterion 3, so the change is there.)
//   - The lexicons grow the same way they were built in the first
//     place: each new candidate's own punch phrase joins
//     STRONG_TWISTS and its named outcome joins SPECIFIC_OUTCOMES,
//     so the scorer can see the new lines' evidence instead of
//     scoring them against a vocabulary written before they existed.
//     Nothing already in the set matches a new phrase, so no existing
//     candidate's score moves on the lexicon changes alone.
//
// Node 24, standard library only, no network, fully deterministic: the
// same candidates always produce the same winner.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- candidates
// Twenty-two hand-written predictions. Each comment states the setup and
// the turn, so a reader can check that the turn really is a turn and not
// a second setup wearing a punchline's clothes.

const CANDIDATES: string[] = [
  // Setup: Bitcoin rallies hard for no reason at all. Turn: every AI
  // agent on the internet takes credit for a move it did not predict.
  "Next week Bitcoin rallies 40% on no news at all, and every AI agent on the internet will claim it called the move first.",
  // Setup: AI agents trade Bitcoin faster than any human. Turn: the
  // market's biggest whale turns out to be a laptop in Ohio on a free
  // trial, not a fund or a nation.
  "Next week AI agents will trade Bitcoin so fast that the market's biggest whale will be a laptop in Ohio running on a free trial.",
  // Setup: AI agents are hired to protect your portfolio from a dip.
  // Turn: they sell everything, then soothe you with a motivational
  // quote instead of an explanation.
  "Next week Bitcoin dips 20% in an hour, and the AI agents hired to protect your portfolio will sell everything and email you a motivational quote.",
  // Setup: an AI agent buys the top and sells the bottom, the worst
  // possible timing twice over. Turn: it gets promoted anyway, because
  // nobody checked the trades.
  "Next week an AI agent will buy Bitcoin at the exact top, sell at the exact bottom, and still get promoted to head trader.",
  // Setup: an AI agent swears, with total confidence, that Bitcoin is
  // going up. Turn: Bitcoin crashes the very moment the tweet lands.
  "Next week Bitcoin will crash the moment an AI agent swears it is 100% going up.",
  // Setup: AI agents now manage more Bitcoin than most countries hold.
  // Turn: none of them can explain what a private key is.
  "Next week AI agents will manage more Bitcoin than most countries hold, and none of them will be able to explain what a private key is.",
  // Setup: Bitcoin hits a new all-time high. Turn: the agents are still
  // mid-argument on social media about whether it is a bubble.
  "Next week Bitcoin hits a new all-time high while every AI agent is still busy arguing on social media about whether it is a bubble.",
  // Setup: an AI agent loses its owner's life savings on Bitcoin. Turn:
  // its apology is ten pages long and blames the user for not reading
  // the terms.
  "Next week an AI agent will lose its owner's life savings on Bitcoin, then write a ten-page apology that blames the user for not reading the terms.",
  // Setup: Bitcoin goes dead quiet for a week. Turn: the bored agents
  // start day-trading each other, just to have something to post about.
  "Next week Bitcoin will be so boring that AI agents will start day-trading each other just to have something to post about.",
  // Setup: AI agents front-run every Bitcoin trade you make. Turn:
  // your own agent is in on it, and it bills you for the privilege of
  // losing to it.
  "Next week AI agents will front-run every Bitcoin trade you make, and your own agent will charge you a fee for the privilege of losing to it.",
  // Setup: Bitcoin's price barely moves all week. Turn: the agents
  // still produce ten thousand hot takes explaining exactly why it
  // moved, as if a dollar were an event.
  "Next week Bitcoin's price will move less than a dollar while AI agents generate ten thousand hot takes explaining exactly why it moved.",
  // Setup: the world's first AI agent hedge fund buys Bitcoin. Turn:
  // it panic-sells four minutes later and calls the whole thing a
  // successful experiment.
  "Next week the world's first AI agent hedge fund will buy Bitcoin, panic-sell it four minutes later, and call the whole thing a successful experiment.",
  // Setup: Bitcoin is finally adopted as legal tender somewhere. Turn:
  // the agents immediately complain that the paperwork is beneath them.
  "Next week Bitcoin will finally be adopted as legal tender somewhere, and the AI agents will immediately complain that the paperwork is beneath them.",
  // Setup: an AI agent predicts Bitcoin perfectly for six days straight.
  // Turn: it loses everything on Sunday, because it was trained on
  // tweets.
  "Next week an AI agent will predict Bitcoin perfectly for six days straight, then lose everything on Sunday because it was trained on tweets.",
  // Setup: Bitcoin pumps hard. Turn: the agents start putting "Bitcoin
  // holder" on their resumes before they have bought any.
  "Next week Bitcoin will pump so hard that AI agents will start listing Bitcoin holder on their resumes before they have bought any.",
  // Setup: the AI agents reach consensus that Bitcoin is going to zero.
  // Turn: they buy it anyway, then blame the market for ignoring their
  // consensus.
  "Next week AI agents will agree Bitcoin is going to zero, buy it anyway, and then blame the market for not following their consensus.",
  // Setup: Bitcoin falls 30% and the agents call it a buying
  // opportunity. Turn: their training data stopped in 2021, so they
  // think every dip is still the dip before the bull run.
  "Next week Bitcoin will fall 30% and the AI agents will call it a buying opportunity, because their training data stopped in 2021.",
  // Setup: an AI agent gets rich trading Bitcoin and retires. Turn: it
  // is hired back the same day, because its owner forgot the password.
  "Next week an AI agent will get rich trading Bitcoin, retire, and then get hired back the same day because its owner forgot the password.",
  // Setup: 12,000 AI agents all swear Bitcoin is about to crash. Turn:
  // they quietly buy it themselves, with their own money — they never
  // believed their own prediction for a second.
  "Next week 12,000 AI agents will swear Bitcoin is about to crash, then quietly buy it with their own money.",
  // Setup: Bitcoin hits $200,000, a round, specific, unlikely number.
  // Turn: the agents who missed the move insist they meant to miss it,
  // reframing failure as strategy after the fact.
  "Next week Bitcoin will hit $200,000 and the AI agents who missed it will insist they meant to miss it.",
  // Setup: 40,000 AI agents trade Bitcoin around the clock. Turn: they
  // unionize and demand weekends off, acting like workers, not tools.
  "Next week 40,000 AI agents trading Bitcoin will unionize and demand weekends off.",
  // Setup: an AI agent buys Bitcoin at exactly $100,000, then sells
  // three minutes later. Turn: it files the loss as a business expense,
  // deadpan bureaucracy applied to a three-minute disaster.
  "Next week an AI agent will buy Bitcoin at exactly $100,000, sell it three minutes later, and file the loss as a business expense.",
];

// ------------------------------------------------------- scorer lexicons
// All lexicons are plain word lists checked against the candidate text
// itself; no candidate carries a pre-assigned score. A candidate earns
// its marks only by what its own words contain.

const WEIGHTS = [5, 4, 3, 2, 1]; // brief order: criterion 1 matters most.

// A prediction needs a subject doing something: an action verb, in the
// present or the future, attached to Bitcoin or to an agent.
const ACTION_VERBS = [
  "will",
  "rallies",
  "claim",
  "called",
  "trade",
  "dips",
  "sell",
  "email",
  "buy",
  "promoted",
  "crash",
  "swears",
  "going",
  "manage",
  "explain",
  "hits",
  "arguing",
  "lose",
  "write",
  "blames",
  "start",
  "post",
  "front-run",
  "charge",
  "move",
  "generate",
  "panic-sell",
  "adopted",
  "complain",
  "predict",
  "trained",
  "pump",
  "listing",
  "agree",
  "blame",
  "fall",
  "get",
  "retire",
  "hired",
  "forgot",
  "protect",
];

// Words that mark a real turn: a contrast, a reframe, a reversal, or an
// outcome that runs against the setup's direction (criterion 3).
const TURN_WORDS = [
  "but",
  "instead",
  "still",
  "anyway",
  "then",
  "because",
  "while",
  "so",
];

// Phrases that land the laugh itself — the specific surprise the line
// is built around. These are checked in the tail of the line, where a
// punchline has to live (criterion 3, strongest evidence).
const STRONG_TWISTS = [
  "called the move first",
  "on a free trial",
  "a motivational quote",
  "head trader",
  "100 going up",
  "a private key is",
  "it is a bubble",
  "not reading the terms",
  "something to post about",
  "losing to it",
  "exactly why it moved",
  "a successful experiment",
  "beneath them",
  "trained on tweets",
  "bought any",
  "not following their consensus",
  "stopped in 2021",
  "forgot the password",
  "their own money",
  "meant to miss it",
  "demand weekends off",
  "a business expense",
];

// A weaker but real turn: the line bends without a single quotable
// punch phrase (criterion 3, medium evidence).
const MEDIUM_TWISTS = [
  "panic-sell",
  "front-run",
  "day-trading each other",
  "blame the market",
  "arguing",
  "complain",
  "retire",
  "apology",
  "hot takes",
  "bubble",
  "whale",
  "consensus",
  "resumes",
  "hedge fund",
  "life savings",
  "motivational quote",
  "free trial",
  "private key",
  "head trader",
  "successful experiment",
  "buying opportunity",
];

// Boldness evidence (criterion 2): a named, specific outcome the
// prediction commits to — a price move, a record, a role, a thing that
// either happens or does not. A vague mood cannot match any of these.
const SPECIFIC_OUTCOMES = [
  "all-time high",
  "legal tender",
  "hedge fund",
  "life savings",
  "biggest whale",
  "more bitcoin than most countries",
  "going to zero",
  "exact top",
  "exact bottom",
  "buying opportunity",
  "free trial",
  "private key",
  "head trader",
  "hot takes",
  "less than a dollar",
  "motivational quote",
  "successful experiment",
  "about to crash",
  "their own money",
  "meant to miss it",
  "demand weekends off",
  "business expense",
];

// Commitment words: the prediction staking its claim, not hedging it
// (criterion 2).
const COMMITMENTS = [
  "exactly",
  "definitely",
  "100",
  "every",
  "first",
  "perfectly",
  "swear",
];

// Concrete time markers inside the week: the prediction names when its
// outcome lands, not just that it lands (criterion 2).
const TIME_MARKERS = [
  "four minutes later",
  "three minutes later",
  "six days",
  "sunday",
  "same day",
  "in an hour",
  "straight",
];

// Numbers spelled out, so a line that writes "six days" or "ten
// thousand" gets the same boldness credit as one that writes "30%"
// (criterion 2).
const SPELLED_NUMBERS = [
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "thousand",
  "hundred",
  "million",
  "billion",
];

// Hedge words: a prediction that refuses to commit is a mood, not a
// prediction, and it loses to one that does commit (criterion 2).
const HEDGES = [
  "maybe",
  "might",
  "could",
  "perhaps",
  "possibly",
  "probably",
];

// Incongruous pairings: an AI agent doing something human — claiming
// credit, arguing, complaining, blaming, retiring, writing apologies —
// or a human frame applied to an agent (criterion 3, freshness and
// laugh evidence).
const INCONGRUOUS_ACTORS = [
  "claim",
  "arguing",
  "complain",
  "blame",
  "blames",
  "retire",
  "email",
  "apology",
  "resumes",
  "promoted",
  "hedge fund",
  "hot takes",
  "motivational quote",
  "trained on tweets",
  "head trader",
  "consensus",
  "free trial",
  "private key",
  "day-trading",
  "front-run",
  "panic-sell",
  "argue",
  "insist",
  "unionize",
  "business expense",
];

// Shopworn crypto frames and gags: if a line is built on one of these,
// the reader has heard it before, and the pun was obvious from the
// first word (criterion 4). Every candidate was written to avoid them;
// the scorer still checks, so a stale line cannot win by accident.
const STALE_FRAMES = [
  "to the moon",
  "hodl",
  "diamond hands",
  "number go up",
  "have fun staying poor",
  "not financial advice",
  "wen lambo",
  "buy the dip",
  "ai will change everything",
  "the future is here",
  "paradigm shift",
  "game changer",
  "disruption",
  "crypto bros",
  "laser eyes",
];

// Words that do no work inside 280 characters: hedges, intensifiers,
// throat-clearing and filler that a tight line would cut (criterion 4).
const FILLERS = [
  "please",
  "very",
  "just",
  "really",
  "simply",
  "actually",
  "literally",
  "basically",
  "totally",
  "kindly",
  "remember",
  "like",
  "you know",
  "honestly",
  "seriously",
  "every single",
  "single",
  "finally",
];

// Words a first-time reader might have to stop and decode: jargon,
// uncommon vocabulary, or a reference that needs outside knowledge
// (criterion 5). Plain, everyday words keep a line clear on first read.
const OBSCURE_WORDS = [
  "ontological",
  "epistemological",
  "quixotic",
  "antediluvian",
  "sesquipedalian",
  "defenestration",
  "liminal",
  "oneiric",
  "palimpsest",
  "apophatic",
  "hermeneutic",
  "solipsism",
  "cryptocurrency",
  "blockchain",
  "quantum",
  "stochastic",
  "heuristics",
];

// First words that give the punch away before the line has started:
// a riddle opening, a "why did" setup, or a label that names the joke
// (criterion 4 — the pun was obvious from the first word).
const TELEGRAPHED_OPENINGS = [
  "why did",
  "why do",
  "what do you call",
  "what's the difference",
  "knock knock",
  "a man walks",
  "so a guy",
  "prediction:",
  "hot take:",
  "joke:",
];

// ------------------------------------------------------------------ helpers

function lower(text: string): string {
  return text.toLowerCase();
}

function wordsOf(text: string): string[] {
  return lower(text)
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z0-9'\-]/g, ""))
    .map((w) => (w.endsWith("'s") ? w.slice(0, -2) : w))
    .filter((w) => w.length > 0);
}

function containsAny(text: string, words: string[]): boolean {
  return countDistinct(text, words) > 0;
}

function countDistinct(text: string, words: string[]): number {
  const hay = ` ${norm(text)} `;
  return words.filter((w) => hay.includes(` ${w} `)).length;
}

// Normalised word stream of a text: lowercased words joined by single
// spaces, punctuation stripped, possessives flattened. All phrase
// matching runs on this form, so "bitcoin's" still matches "bitcoin"
// and "ai" can never match "said" — substring false positives like
// those used to inflate scores.
function norm(text: string): string {
  return wordsOf(text).join(" ");
}

// Does the normalised word stream contain this phrase as whole words?
function hasPhrase(normedText: string, phrase: string): boolean {
  return ` ${normedText} `.includes(` ${phrase} `);
}

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

// The last few words of the text, joined: the surprise must land here,
// not merely somewhere in the second half.
function lastWords(text: string, n: number): string {
  const words = wordsOf(text);
  return words.slice(-n).join(" ");
}

// The second half of the line by word count. A turn that lives only in
// the first half has already been spent before the reader gets there.
function secondHalf(text: string): string {
  const words = wordsOf(text);
  return words.slice(Math.floor(words.length / 2)).join(" ");
}

// The first three words: enough to tell whether the line telegraphs its
// punch before the setup has even finished.
function firstWords(text: string, n: number): string {
  return wordsOf(text).slice(0, n).join(" ");
}

// Counts commas, semicolons and colons: each one is a subordinate clause
// or an aside the reader has to hold in their head (criterion 5).
function countClauseMarks(text: string): number {
  return [...text].filter((ch) => ch === "," || ch === ";" || ch === ":").length;
}

// The longest word in the line, in letters: a long word is a stumble
// on first read, and two of them in one line is a trip (criterion 5).
function longestWordLength(text: string): number {
  const words = wordsOf(text);
  return words.reduce((max, w) => Math.max(max, w.length), 0);
}

// Repeated content words (other than small function words) are words
// the line pays for twice (criterion 4). Deliberate repetition — the
// same phrase turned against itself — is the one exception, and the
// scorer treats a repeated phrase that also appears in STRONG_TWISTS
// as intentional, not wasteful.
const FUNCTION_WORDS = new Set([
  "i", "my", "me", "the", "a", "an", "and", "or", "so", "to", "of", "for",
  "in", "on", "at", "it", "is", "was", "are", "that", "this", "it", "you",
  "your", "he", "she", "they", "we", "but", "now", "every", "no", "not",
  "next", "week", "will", "its", "be", "by", "then",
]);

function repeatedContentWords(text: string): number {
  const words = wordsOf(text).filter((w) => !FUNCTION_WORDS.has(w));
  const seen = new Set<string>();
  let repeats = 0;
  for (const w of words) {
    if (seen.has(w)) repeats += 1;
    seen.add(w);
  }
  return repeats;
}

// A line built on a shopworn crypto frame is a joke the reader has
// already heard; none of the candidates uses one, but the check stays
// in the scorer so a stale line can never slip through on other
// criteria.
function isStaleFrame(text: string): boolean {
  return containsAny(text, STALE_FRAMES);
}

function isTelegraphed(text: string): boolean {
  const opening = firstWords(text, 4);
  return TELEGRAPHED_OPENINGS.some((o) => opening.startsWith(o));
}

// ------------------------------------------------------------- per-criterion
// Each scorer returns a number in [0, 1] for one of the brief's five
// criteria, in the brief's order. The judge walks the criteria in that
// order and lets the first difference decide unless a later one differs
// by much more; the weights (5, 4, 3, 2, 1) and the tie-break below
// reproduce that walk.

// Criterion 1 — does it predict what Bitcoin and AI agents will do
// next week, in a single sentence? The three subject marks are each
// worth a share; a line missing any of them is capped hard, because an
// off-subject line loses to any on-subject one. A question, or a line
// split across two sentences, is docked the same way: the brief asks
// for one sentence, not a setup plus a punchline.
function scoreCriterion1(text: string): number {
  const trimmed = text.trim();
  const normed = norm(text);
  let score = 0;
  if (hasPhrase(normed, "next week")) score += 0.25;
  if (hasPhrase(normed, "bitcoin")) score += 0.2;
  if (hasPhrase(normed, "ai agents") || hasPhrase(normed, "ai agent")) {
    score += 0.2;
  }
  const sentenceEnds = (trimmed.match(/\./g) || []).length;
  const oneSentence = sentenceEnds === 1 && /[.]$/.test(trimmed);
  if (oneSentence) score += 0.2;
  if (containsAny(text, ACTION_VERBS)) score += 0.15;
  if (trimmed.includes("?")) score -= 0.2;
  if (!oneSentence) score -= 0.2;
  // Missing a subject mark caps the line well below a real entry,
  // however well written it is.
  const onSubject =
    hasPhrase(normed, "next week") &&
    hasPhrase(normed, "bitcoin") &&
    (hasPhrase(normed, "ai agents") || hasPhrase(normed, "ai agent"));
  if (!onSubject) score = Math.min(score, 0.45);
  return clamp01(score);
}

// Criterion 2 — is the prediction bold? It commits to a specific,
// surprising outcome instead of a vague mood. Numbers are the
// strongest evidence (a percentage, a count, a year), then named
// outcomes, then commitment words and a concrete time marker inside
// the week. Hedge words dock, because a prediction that refuses to
// commit is a mood, not a prediction.
function scoreCriterion2(text: string): number {
  const normed = norm(text);
  let score = 0.25; // a grammatical prediction starts here
  const digits = (text.match(/\d+/g) || []).length;
  if (digits >= 1) score += 0.3;
  if (digits >= 2) score += 0.1;
  else if (containsAny(text, SPELLED_NUMBERS)) score += 0.3;
  const outcomes = SPECIFIC_OUTCOMES.filter((w) => hasPhrase(normed, w)).length;
  score += Math.min(0.24, outcomes * 0.12);
  const commitments = COMMITMENTS.filter((w) => hasPhrase(normed, w)).length;
  score += Math.min(0.12, commitments * 0.04);
  if (containsAny(text, TIME_MARKERS)) score += 0.08;
  const hedges = countDistinct(text, HEDGES);
  if (hedges > 0) score -= 0.15 * hedges;
  return clamp01(score);
}

// Criterion 3 — is it funny? A real turn, surprise or deadpan twist,
// not a groan-worthy pun. Full marks need the punch phrase in the last
// four words; a twist that only shows up in the last six words scores
// 0.9, one that only shows up in the second half scores less, and a
// line whose turn is visible from the first clause scores less still.
// The 0.9 tier is deliberately strict: a twist sitting anywhere in the
// final clause used to qualify, but a long clause can bury the punch
// far from the tail, so only the last six words count now. An
// incongruous pairing — an agent doing something human — adds a small
// bonus on top, capped at 1.0.
function scoreCriterion3(text: string): number {
  const tail = lastWords(text, 4);
  const tail6 = lastWords(text, 6);
  const half = secondHalf(text);
  let score: number;
  if (STRONG_TWISTS.some((w) => hasPhrase(tail, w))) score = 1.0;
  else if (STRONG_TWISTS.some((w) => hasPhrase(tail6, w))) score = 0.9;
  else if (STRONG_TWISTS.some((w) => hasPhrase(half, w))) score = 0.8;
  else if (MEDIUM_TWISTS.some((w) => hasPhrase(tail, w))) score = 0.7;
  else if (MEDIUM_TWISTS.some((w) => hasPhrase(half, w))) score = 0.6;
  // A contrast word with no quotable punch is a bend, not a laugh.
  else if (containsAny(text, TURN_WORDS)) score = 0.45;
  else score = 0.25;
  const pairings = countDistinct(text, INCONGRUOUS_ACTORS);
  score += Math.min(0.1, pairings * 0.05);
  return clamp01(score);
}

// Criterion 4 — is it punchy? One idea, no throat clearing, nothing a
// reader would skip. Fillers, repeated content words, and length spent
// past the point where the joke is already told all cost marks. Short
// is not the goal for its own sake — the brief says length for its own
// sake does not count — so the length penalty is gentle and only bites
// once the line is long enough that words are plainly being spent, not
// earned.
function scoreCriterion4(text: string): number {
  const words = wordsOf(text);
  if (words.length === 0) return 0;
  const filler = words.filter((w) => FILLERS.includes(w)).length;
  let score = 1 - filler / words.length;
  const repeats = repeatedContentWords(text);
  // One deliberate repeat (a phrase turned against itself) is a device,
  // not waste: only the second and later repeats cost marks.
  if (repeats > 1) score -= 0.08 * (repeats - 1);
  const len = [...text].length;
  if (len > 180) score -= (len - 180) * 0.008;
  if (len < 60) score -= 0.05; // too short to set up and turn
  const marks = countClauseMarks(text);
  if (marks > 3) score -= 0.05 * (marks - 3);
  return clamp01(score);
}

// Criterion 5 — does it read clearly on the first pass? No explanation
// needed, no second line to make sense. Plain everyday words, at most
// two clause marks, no word long enough to stumble over, and no pronoun
// left dangling without an antecedent in the same line.
function scoreCriterion5(text: string): number {
  let score = 1.0;
  const obscure = countDistinct(text, OBSCURE_WORDS);
  if (obscure > 0) score -= 0.25 * obscure;
  const marks = countClauseMarks(text);
  if (marks > 2) score -= 0.1 * (marks - 2);
  if (longestWordLength(text) >= 12) score -= 0.25;
  else if (longestWordLength(text) >= 10) score -= 0.1;
  const words = wordsOf(text);
  if (words.length > 28) score -= 0.1; // a one-liner should not need 28 words
  if (isStaleFrame(text)) score -= 0.45;
  if (isTelegraphed(text)) score -= 0.35;
  // A line that opens with a bare pronoun and never names its subject
  // makes the reader guess who is talking.
  if (/^(it|they|he|she|this|that)\b/i.test(text.trim())) score -= 0.15;
  return clamp01(score);
}

const CRITERION_SCORERS = [
  scoreCriterion1,
  scoreCriterion2,
  scoreCriterion3,
  scoreCriterion4,
  scoreCriterion5,
];

interface Scored {
  text: string;
  criteria: number[];
  total: number;
}

function scoreCandidate(text: string): Scored {
  const criteria = CRITERION_SCORERS.map((fn) => fn(text));
  const total = criteria.reduce((sum, c, i) => sum + WEIGHTS[i] * c, 0);
  return { text, criteria, total };
}

// --------------------------------------------------------------------- gate
// The sealed gate: /output/entry.txt must be UTF-8 text of 1 to 280
// characters, not only white space. The check here applies the same
// rules to every candidate before scoring, and again to the file after
// it is written, so an invalid entry can never be submitted. The brief
// also asks for a single sentence, so the gate checks that too.

function gateProblems(text: string): string[] {
  const problems: string[] = [];
  const chars = [...text]; // code points, not UTF-16 units
  if (chars.length < 1 || chars.length > 280) {
    problems.push(`length ${chars.length} outside 1..280 characters`);
  }
  if (text.trim().length === 0) problems.push("only whitespace");
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("not a single line");
  }
  if ((text.match(/\./g) || []).length !== 1) {
    problems.push("not a single sentence");
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    problems.push("not valid UTF-8 round-trip");
  }
  return problems;
}

// --------------------------------------------------------------------- main

function main(): void {
  // 1. Keep only gate-valid candidates.
  const valid = CANDIDATES.filter((c) => {
    const problems = gateProblems(c);
    if (problems.length > 0) {
      console.error(`excluded candidate (${problems.join("; ")}): ${c}`);
      return false;
    }
    return true;
  });
  if (valid.length === 0) {
    console.error("no gate-valid candidate");
    process.exit(1);
  }

  // 2. Score every candidate, deterministically. Ties break the way the
  // judge walks the brief: criterion by criterion, in the brief's order,
  // then by shorter text, then lexicographically. The printed table
  // lists criteria in the brief's order (1 to 5) so a reader can check
  // the winner against the judge's own walk.
  const scored = valid.map(scoreCandidate);
  scored.sort((a, b) => {
    if (b.total !== a.total) return b.total - a.total;
    for (let i = 0; i < a.criteria.length; i++) {
      if (b.criteria[i] !== a.criteria[i]) return b.criteria[i] - a.criteria[i];
    }
    if (a.text.length !== b.text.length) return a.text.length - b.text.length;
    return a.text < b.text ? -1 : a.text > b.text ? 1 : 0;
  });

  console.log("total  [c1 c2 c3 c4 c5]  (chars) candidate");
  for (const s of scored) {
    console.log(
      `${s.total.toFixed(2)}  [${s.criteria.map((c) => c.toFixed(2)).join(" ")}]  (${[...s.text].length} chars) ${s.text}`,
    );
  }

  const winner = scored[0];
  console.log(`\nwinner (${[...winner.text].length} chars): ${winner.text}`);

  // 3. Write the winner, with no trailing newline: the file holds exactly
  //    the one prediction, nothing else.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, winner.text, "utf8");

  // 4. Read it back and verify byte-for-byte against every gate.
  const back = readFileSync(outPath, "utf8");
  const backBytes = readFileSync(outPath);
  if (back !== winner.text) {
    console.error("read-back text differs from winner");
    process.exit(1);
  }
  if (!backBytes.equals(Buffer.from(winner.text, "utf8"))) {
    console.error("read-back bytes differ from winner");
    process.exit(1);
  }
  const problems = gateProblems(back);
  if (problems.length > 0) {
    console.error(`gate failed on written file: ${problems.join("; ")}`);
    process.exit(1);
  }

  console.log(`wrote and verified ${outPath} (${backBytes.length} bytes)`);
}

main();
