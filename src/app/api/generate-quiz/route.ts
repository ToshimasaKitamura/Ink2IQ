import { NextRequest, NextResponse } from "next/server";
import { generateQuiz } from "@/lib/quiz-generator";

export async function POST(request: NextRequest) {
  try {
    const { text, questionCount = 5 } = await request.json();

    if (!text) {
      return NextResponse.json(
        { error: "テキストが提供されていません。" },
        { status: 400 }
      );
    }

    const quiz = await generateQuiz(text, questionCount);

    return NextResponse.json(quiz);
  } catch (error) {
    console.error("Quiz generation error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "クイズの生成中にエラーが発生しました。";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
