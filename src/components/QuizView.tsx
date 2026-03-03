"use client";

import { useState } from "react";
import type { Quiz, QuizResult } from "@/types/quiz";

interface QuizViewProps {
  quiz: Quiz;
  onReset: () => void;
}

export default function QuizView({ quiz, onReset }: QuizViewProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<number, number>
  >({});
  const [showResult, setShowResult] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  const question = quiz.questions[currentQuestion];
  const totalQuestions = quiz.questions.length;
  const isAnswered = selectedAnswers[question.id] !== undefined;
  const isCorrect = selectedAnswers[question.id] === question.correctAnswer;

  const handleSelect = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));
    setShowExplanation(true);
  };

  const handleNext = () => {
    setShowExplanation(false);
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      setShowResult(true);
    }
  };

  const handlePrev = () => {
    setShowExplanation(false);
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    }
  };

  if (showResult) {
    const result: QuizResult = {
      totalQuestions,
      correctAnswers: quiz.questions.filter(
        (q) => selectedAnswers[q.id] === q.correctAnswer
      ).length,
      answers: quiz.questions.map((q) => ({
        questionId: q.id,
        selectedAnswer: selectedAnswers[q.id] ?? -1,
        isCorrect: selectedAnswers[q.id] === q.correctAnswer,
      })),
    };

    const percentage = Math.round(
      (result.correctAnswers / result.totalQuestions) * 100
    );

    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
            結果発表
          </h2>
          <p className="text-center text-gray-500 mb-6">{quiz.title}</p>

          <div className="flex justify-center mb-8">
            <div
              className={`w-40 h-40 rounded-full flex flex-col items-center justify-center border-8 ${
                percentage >= 80
                  ? "border-green-400 text-green-600"
                  : percentage >= 50
                  ? "border-yellow-400 text-yellow-600"
                  : "border-red-400 text-red-600"
              }`}
            >
              <span className="text-4xl font-bold">{percentage}%</span>
              <span className="text-sm mt-1">
                {result.correctAnswers}/{result.totalQuestions} 正解
              </span>
            </div>
          </div>

          <div className="text-center mb-6">
            {percentage >= 80 && (
              <p className="text-lg text-green-600 font-medium">
                素晴らしい！よく理解できています！
              </p>
            )}
            {percentage >= 50 && percentage < 80 && (
              <p className="text-lg text-yellow-600 font-medium">
                まずまずの結果です。もう少し復習しましょう。
              </p>
            )}
            {percentage < 50 && (
              <p className="text-lg text-red-600 font-medium">
                もう一度ドキュメントを読み直してみましょう。
              </p>
            )}
          </div>

          <div className="space-y-3 mb-8">
            {quiz.questions.map((q, i) => {
              const answered = selectedAnswers[q.id] === q.correctAnswer;
              return (
                <div
                  key={q.id}
                  className={`p-3 rounded-xl text-sm flex items-start gap-3 ${
                    answered ? "bg-green-50" : "bg-red-50"
                  }`}
                >
                  <span
                    className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                      answered ? "bg-green-500" : "bg-red-500"
                    }`}
                  >
                    {answered ? "\u2713" : "\u2717"}
                  </span>
                  <div>
                    <p className="font-medium text-gray-800">
                      Q{i + 1}. {q.question}
                    </p>
                    <p className="text-gray-600 mt-1">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={onReset}
            className="w-full py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            別のドキュメントでクイズを作成
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-gray-800">{quiz.title}</h2>
          <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
            {currentQuestion + 1} / {totalQuestions}
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all duration-300"
            style={{
              width: `${((currentQuestion + 1) / totalQuestions) * 100}%`,
            }}
          />
        </div>

        {/* Question type badge */}
        <span
          className={`inline-block text-xs px-3 py-1 rounded-full font-medium mb-3 ${
            question.type === "true_false"
              ? "bg-purple-100 text-purple-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {question.type === "true_false" ? "○×問題" : "4択問題"}
        </span>

        {/* Question */}
        <p className="text-lg font-medium text-gray-800 mb-6">
          {question.question}
        </p>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {question.options.map((option, index) => {
            let optionStyle =
              "border-gray-200 hover:border-blue-300 hover:bg-blue-50";

            if (isAnswered) {
              if (index === question.correctAnswer) {
                optionStyle = "border-green-400 bg-green-50 text-green-800";
              } else if (
                index === selectedAnswers[question.id] &&
                !isCorrect
              ) {
                optionStyle = "border-red-400 bg-red-50 text-red-800";
              } else {
                optionStyle = "border-gray-200 opacity-50";
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleSelect(index)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 ${optionStyle} ${
                  isAnswered ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {showExplanation && isAnswered && (
          <div
            className={`p-4 rounded-xl mb-6 ${
              isCorrect
                ? "bg-green-50 border border-green-200"
                : "bg-red-50 border border-red-200"
            }`}
          >
            <p
              className={`font-bold mb-1 ${
                isCorrect ? "text-green-700" : "text-red-700"
              }`}
            >
              {isCorrect ? "正解！" : "不正解..."}
            </p>
            <p className="text-sm text-gray-700">{question.explanation}</p>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={handlePrev}
            disabled={currentQuestion === 0}
            className="px-6 py-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          >
            前の問題
          </button>
          {isAnswered && (
            <button
              onClick={handleNext}
              className="px-6 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
            >
              {currentQuestion === totalQuestions - 1
                ? "結果を見る"
                : "次の問題"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
