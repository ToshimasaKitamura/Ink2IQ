import type { Quiz, QuizQuestion } from "@/types/quiz";

/** Split text into sentences */
function extractSentences(text: string): string[] {
  return text
    .split(/[。\n！？!?]+/)
    .map((s) => s.replace(/^\s+|\s+$/g, ""))
    .filter((s) => s.length >= 10 && s.length <= 200);
}

/** Extract keyword-like tokens from text using regex heuristics */
function extractKeywords(text: string): Map<string, number> {
  const freq = new Map<string, number>();

  // Katakana words (technical terms, loanwords) - 3+ chars for quality
  const katakana = text.match(/[\u30A0-\u30FF]{3,}/g) || [];
  // Kanji compounds (nouns, concepts) - 2+ chars
  const kanji = text.match(/[\u4E00-\u9FAF]{2,}/g) || [];
  // Alphanumeric terms (English terms, abbreviations) - 2+ chars
  const alpha = text.match(/[A-Za-z][A-Za-z0-9]{2,}/g) || [];

  for (const word of [...katakana, ...kanji, ...alpha]) {
    freq.set(word, (freq.get(word) || 0) + 1);
  }

  return freq;
}

/** Get top keywords sorted by frequency */
function getTopKeywords(freq: Map<string, number>, limit: number): string[] {
  return Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

/** Find sentences that contain a given keyword */
function findSentencesWithKeyword(
  sentences: string[],
  keyword: string
): string[] {
  return sentences.filter((s) => s.includes(keyword));
}

/** Pick random items from array */
function pickRandom<T>(arr: T[], count: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/** Shuffle an array in place (Fisher-Yates) */
function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/** Generate a fill-in-the-blank question */
function generateFillInBlank(
  sentence: string,
  keyword: string,
  distractors: string[],
  id: number
): QuizQuestion | null {
  if (!sentence.includes(keyword)) return null;

  const blanked = sentence.replace(keyword, "（　　　）");
  const options = shuffle([keyword, ...pickRandom(distractors, 3)]);
  const correctAnswer = options.indexOf(keyword);

  return {
    id,
    type: "multiple_choice",
    question: `次の文の空欄に入る語句はどれですか？\n「${blanked}」`,
    options,
    correctAnswer,
    explanation: `正解は「${keyword}」です。原文：「${sentence}」`,
  };
}

/** Generate a true/false question */
function generateTrueFalse(
  sentence: string,
  keyword: string,
  allKeywords: string[],
  id: number
): QuizQuestion | null {
  const isTrue = Math.random() > 0.5;

  if (isTrue) {
    return {
      id,
      type: "true_false",
      question: `次の記述は正しいですか？\n「${sentence}」`,
      options: ["○（正しい）", "×（誤り）"],
      correctAnswer: 0,
      explanation: `この記述は原文の通りで正しいです。`,
    };
  }

  // Create a false version by swapping the keyword with a different one
  const otherKeywords = allKeywords.filter(
    (k) => k !== keyword && !sentence.includes(k)
  );
  if (otherKeywords.length === 0) return null;

  const replacement =
    otherKeywords[Math.floor(Math.random() * otherKeywords.length)];
  const falseSentence = sentence.replace(keyword, replacement);

  return {
    id,
    type: "true_false",
    question: `次の記述は正しいですか？\n「${falseSentence}」`,
    options: ["○（正しい）", "×（誤り）"],
    correctAnswer: 1,
    explanation: `正しくは「${keyword}」です。原文：「${sentence}」`,
  };
}

/** Main quiz generation function */
export function generateQuiz(text: string, questionCount: number): Quiz {
  const sentences = extractSentences(text);
  const freq = extractKeywords(text);
  const topKeywords = getTopKeywords(freq, Math.max(questionCount * 4, 20));

  if (sentences.length < 3 || topKeywords.length < 4) {
    throw new Error(
      "テキストが短すぎるか、十分なキーワードが見つかりませんでした。もう少し長いドキュメントをお試しください。"
    );
  }

  const questions: QuizQuestion[] = [];
  const usedSentences = new Set<string>();
  let idCounter = 1;

  // Determine mix: roughly 60% fill-in-blank, 40% true/false
  const fillCount = Math.ceil(questionCount * 0.6);
  const tfCount = questionCount - fillCount;

  // Generate fill-in-the-blank questions
  for (const keyword of topKeywords) {
    if (questions.length >= fillCount) break;

    const candidates = findSentencesWithKeyword(sentences, keyword).filter(
      (s) => !usedSentences.has(s)
    );
    if (candidates.length === 0) continue;

    const sentence = candidates[Math.floor(Math.random() * candidates.length)];
    const distractors = topKeywords.filter((k) => k !== keyword);
    const q = generateFillInBlank(sentence, keyword, distractors, idCounter);
    if (q) {
      questions.push(q);
      usedSentences.add(sentence);
      idCounter++;
    }
  }

  // Generate true/false questions
  for (const keyword of shuffle(topKeywords)) {
    if (questions.length >= fillCount + tfCount) break;

    const candidates = findSentencesWithKeyword(sentences, keyword).filter(
      (s) => !usedSentences.has(s)
    );
    if (candidates.length === 0) continue;

    const sentence = candidates[Math.floor(Math.random() * candidates.length)];
    const q = generateTrueFalse(sentence, keyword, topKeywords, idCounter);
    if (q) {
      questions.push(q);
      usedSentences.add(sentence);
      idCounter++;
    }
  }

  // If we still need more, reuse sentences
  while (questions.length < questionCount) {
    const keyword =
      topKeywords[Math.floor(Math.random() * topKeywords.length)];
    const candidates = findSentencesWithKeyword(sentences, keyword);
    if (candidates.length === 0) break;

    const sentence = candidates[Math.floor(Math.random() * candidates.length)];
    const distractors = topKeywords.filter((k) => k !== keyword);
    const q = generateFillInBlank(sentence, keyword, distractors, idCounter);
    if (q) {
      questions.push(q);
      idCounter++;
    } else {
      break;
    }
  }

  return {
    title: "ドキュメント理解度チェック",
    questions: questions.slice(0, questionCount),
  };
}
