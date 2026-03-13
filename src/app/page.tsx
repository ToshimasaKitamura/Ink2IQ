"use client";

import { useState } from "react";
import FileUploader from "@/components/FileUploader";
import QuizGenerator from "@/components/QuizGenerator";
import QuizView from "@/components/QuizView";
import type { Quiz } from "@/types/quiz";

type Step = "upload" | "generate" | "quiz";

export default function Home() {
  const [step, setStep] = useState<Step>("upload");
  const [extractedText, setExtractedText] = useState("");
  const [fileName, setFileName] = useState("");
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleTextExtracted = (text: string, name: string) => {
    setExtractedText(text);
    setFileName(name);
    setStep("generate");
  };

  const handleQuizGenerated = (generatedQuiz: Quiz) => {
    setQuiz(generatedQuiz);
    setStep("quiz");
  };

  const handleReset = () => {
    setStep("upload");
    setExtractedText("");
    setFileName("");
    setQuiz(null);
  };

  return (
    <main className="min-h-screen py-12 px-4">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">
          <span className="text-blue-600">Ink</span>2
          <span className="text-blue-600">IQ</span>
        </h1>
        <p className="text-gray-500 text-lg">
          ドキュメントをアップロードして、AIが自動でクイズを生成します
        </p>
      </div>

      {/* Steps indicator */}
      <div className="flex items-center justify-center gap-4 mb-12 max-w-md mx-auto">
        {[
          { key: "upload", label: "アップロード" },
          { key: "generate", label: "生成" },
          { key: "quiz", label: "クイズ" },
        ].map((s, i) => {
          const stepOrder = ["upload", "generate", "quiz"];
          const currentIndex = stepOrder.indexOf(step);
          const stepIndex = stepOrder.indexOf(s.key);
          const isActive = stepIndex <= currentIndex;

          return (
            <div key={s.key} className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {i + 1}
                </div>
                <span
                  className={`text-xs mt-1 ${
                    isActive ? "text-blue-600 font-medium" : "text-gray-400"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < 2 && (
                <div
                  className={`w-12 h-0.5 mb-5 ${
                    stepIndex < currentIndex ? "bg-blue-600" : "bg-gray-200"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Content */}
      {step === "upload" && (
        <FileUploader
          onTextExtracted={handleTextExtracted}
          isLoading={isLoading}
          setIsLoading={setIsLoading}
        />
      )}

      {step === "generate" && (
        <QuizGenerator
          text={extractedText}
          fileName={fileName}
          onQuizGenerated={handleQuizGenerated}
          onBack={() => setStep("upload")}
        />
      )}

      {step === "quiz" && quiz && (
        <QuizView quiz={quiz} onReset={handleReset} />
      )}

      {/* Footer */}
      <footer className="text-center mt-16 text-sm text-gray-400">
        Powered by Ink2IQ &times; Claude AI
      </footer>
    </main>
  );
}
