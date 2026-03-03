import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "ファイルがアップロードされていません。" },
        { status: 400 }
      );
    }

    const fileName = file.name.toLowerCase();
    let text = "";

    if (fileName.endsWith(".txt") || fileName.endsWith(".md")) {
      text = await file.text();
    } else if (fileName.endsWith(".pdf")) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const pdfParse = (await import("pdf-parse")).default;
      const pdfData = await pdfParse(buffer);
      text = pdfData.text;
    } else if (fileName.endsWith(".docx")) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      text = result.value;
    } else {
      return NextResponse.json(
        {
          error:
            "サポートされていないファイル形式です。PDF、DOCX、TXT、MDファイルをアップロードしてください。",
        },
        { status: 400 }
      );
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: "ファイルからテキストを抽出できませんでした。" },
        { status: 400 }
      );
    }

    // Limit text length to avoid excessive API costs
    const maxLength = 50000;
    const trimmedText =
      text.length > maxLength ? text.slice(0, maxLength) + "..." : text;

    return NextResponse.json({ text: trimmedText, fileName: file.name });
  } catch (error) {
    console.error("Text extraction error:", error);
    return NextResponse.json(
      { error: "テキストの抽出中にエラーが発生しました。" },
      { status: 500 }
    );
  }
}
