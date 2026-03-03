"use client";

import { useCallback, useState } from "react";

interface FileUploaderProps {
  onTextExtracted: (text: string, fileName: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export default function FileUploader({
  onTextExtracted,
  isLoading,
  setIsLoading,
}: FileUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);
      setIsLoading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/extract-text", {
          method: "POST",
          body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
          setError(data.error || "ファイルの処理中にエラーが発生しました。");
          return;
        }

        onTextExtracted(data.text, data.fileName);
      } catch {
        setError("ファイルのアップロードに失敗しました。");
      } finally {
        setIsLoading(false);
      }
    },
    [onTextExtracted, setIsLoading]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <label
        className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-200
          ${
            dragActive
              ? "border-blue-500 bg-blue-50 scale-[1.02]"
              : "border-gray-300 bg-white hover:bg-gray-50 hover:border-gray-400"
          }
          ${isLoading ? "pointer-events-none opacity-60" : ""}
        `}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
      >
        {isLoading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-gray-500">テキストを抽出中...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 p-6">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-700">
                ドキュメントをドラッグ＆ドロップ
              </p>
              <p className="text-sm text-gray-500 mt-1">
                またはクリックしてファイルを選択
              </p>
              <p className="text-xs text-gray-400 mt-2">
                対応形式: PDF, DOCX, TXT, MD
              </p>
            </div>
          </div>
        )}
        <input
          type="file"
          className="hidden"
          accept=".pdf,.docx,.txt,.md"
          onChange={handleChange}
          disabled={isLoading}
        />
      </label>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  );
}
