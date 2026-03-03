import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(request: NextRequest) {
  try {
    const { text, questionCount = 5 } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: "テキストが提供されていません。" },
        { status: 400 }
      );
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "ANTHROPIC_API_KEY が設定されていません。.env ファイルを確認してください。",
        },
        { status: 500 }
      );
    }

    const client = new Anthropic({ apiKey });

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: `以下のテキストを基に、${questionCount}問のクイズを作成してください。

## ルール
- 選択式問題（4択）と○×問題を混ぜてください
- 問題はテキストの重要なポイントに基づいてください
- 各問題に正解の解説を付けてください
- 問題の難易度は中程度にしてください

## 出力形式
以下のJSON形式で出力してください。JSON以外のテキストは含めないでください。

{
  "title": "クイズのタイトル",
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
      "question": "○×問題文",
      "options": ["○（正しい）", "×（誤り）"],
      "correctAnswer": 0,
      "explanation": "解説文"
    }
  ]
}

## テキスト
${text}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== "text") {
      return NextResponse.json(
        { error: "AIからの応答を処理できませんでした。" },
        { status: 500 }
      );
    }

    // Extract JSON from the response (handle markdown code blocks)
    let jsonText = content.text.trim();
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1].trim();
    }

    const quiz = JSON.parse(jsonText);

    return NextResponse.json(quiz);
  } catch (error) {
    console.error("Quiz generation error:", error);
    return NextResponse.json(
      { error: "クイズの生成中にエラーが発生しました。" },
      { status: 500 }
    );
  }
}
