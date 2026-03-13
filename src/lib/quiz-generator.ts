import Anthropic from "@anthropic-ai/sdk";
import type { Quiz, QuizQuestion } from "@/types/quiz";

const client = new Anthropic();

/** Generate a quiz from text using Claude AI */
export async function generateQuiz(
  text: string,
  questionCount: number
): Promise<Quiz> {
  // Truncate text if too long to fit in context
  const maxChars = 30000;
  const truncatedText = text.length > maxChars ? text.slice(0, maxChars) : text;

  const prompt = `あなたはクイズ作成の専門家です。以下のテキストを読み、内容の理解度を測るクイズを${questionCount}問作成してください。

## ルール
- 問題の約60%を4択問題（multiple_choice）、約40%を○×問題（true_false）にしてください。
- 4択問題は、テキストの重要な概念やキーワードについて問う問題にしてください。選択肢は4つ用意し、正解は1つだけにしてください。
- ○×問題は、テキストの内容について正しい記述か誤った記述かを判断する問題にしてください。選択肢は「○（正しい）」「×（誤り）」の2つにしてください。
- 各問題に、なぜその答えが正解なのかを説明する解説文をつけてください。
- テキストの内容に基づいた正確な問題を作成してください。

## 出力形式
以下のJSON形式で出力してください。JSONのみを出力し、他のテキストは含めないでください。

{
  "title": "ドキュメント理解度チェック",
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "問題文",
      "options": ["選択肢A", "選択肢B", "選択肢C", "選択肢D"],
      "correctAnswer": 0,
      "explanation": "解説文"
    },
    {
      "id": 2,
      "type": "true_false",
      "question": "次の記述は正しいですか？\\n「記述内容」",
      "options": ["○（正しい）", "×（誤り）"],
      "correctAnswer": 0,
      "explanation": "解説文"
    }
  ]
}

correctAnswerは正解の選択肢のインデックス（0始まり）です。

## テキスト
${truncatedText}`;

  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  // Extract text content from response
  const responseText = message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");

  // Parse JSON from response (handle markdown code blocks)
  let jsonStr = responseText;
  const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }

  let parsed: Quiz;
  try {
    parsed = JSON.parse(jsonStr);
  } catch {
    throw new Error(
      "AIからの応答を解析できませんでした。もう一度お試しください。"
    );
  }

  // Validate the structure
  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error(
      "AIからの応答形式が不正です。もう一度お試しください。"
    );
  }

  // Ensure all questions have required fields
  parsed.questions = parsed.questions.map(
    (q: QuizQuestion, index: number) => ({
      id: index + 1,
      type: q.type || "multiple_choice",
      question: q.question,
      options: q.options,
      correctAnswer:
        typeof q.correctAnswer === "number" ? q.correctAnswer : 0,
      explanation: q.explanation || "",
    })
  );

  return {
    title: parsed.title || "ドキュメント理解度チェック",
    questions: parsed.questions.slice(0, questionCount),
  };
}
