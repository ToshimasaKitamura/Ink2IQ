"use client";

import { useState } from "react";
import type { Quiz } from "@/types/quiz";

interface QuizGeneratorProps {
  text: string;
  fileName: string;
  onQuizGenerated: (quiz: Quiz) => void;
  onBack: () => void;
}

export default function QuizGenerator({
  text,
  fileName,
  onQuizGenerated,
  onBack,
}: QuizGeneratorProps) {
  const [questionCount, setQuestionCount] = useState(5);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    setError(null);
    setIsGenerating(true);

    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, questionCount }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "クイズの生成に失敗しました。");
        return;
      }

      onQuizGenerated(data);
    } catch {
      setError("クイズの生成中にエラーが発生しました。");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h2 className="text-xl font-bold text-gray-800 mb-2">
          クイズを生成する
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          ドキュメントからテキストが抽出されました。AIがクイズを生成します。
        </p>

        {/* File info */}
        <div className="bg-gray-50 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-3">
            <svg
              className="w-8 h-8 text-blue-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <div>
              <p className="font-medium text-gray-800">{fileName}</p>
              <p className="text-xs text-gray-500">
                {text.length.toLocaleString()} 文字抽出済み
              </p>
            </div>
          </div>
        </div>

        {/* Text preview */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">
            抽出テキスト（プレビュー）
          </p>
          <div className="bg-gray-50 rounded-xl p-4 max-h-40 overflow-y-auto">
            <p className="text-sm text-gray-600 whitespace-pre-wrap">
              {text.slice(0, 500)}
              {text.length > 500 && "..."}
            </p>
          </div>
        </div>

        {/* Question count */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            問題数
          </label>
          <div className="flex gap-2">
            {[3, 5, 10].map((count) => (
              <button
                key={count}
                onClick={() => setQuestionCount(count)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                  questionCount === count
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {count}問
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={onBack}
            disabled={isGenerating}
            className="px-6 py-3 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
          >
            戻る
          </button>
          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                AIがクイズを生成中...
              </>
            ) : (
              "AIでクイズを生成する"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
