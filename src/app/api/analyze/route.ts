import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { genAI } from "@/lib/gemini";
// @ts-expect-error pdf-parse type definition might be incorrect for default import
import pdfParse from "pdf-parse";

// Helper to parse PDF buffer
async function parsePdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const text = await parsePdf(buffer);

    if (!genAI) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
      You are an expert resume parser. Extract the following information from the resume text provided below.
      Return ONLY a valid JSON object with the following structure:
      {
        "candidateName": "string",
        "contactInfo": "string",
        "skills": ["string", "string"],
        "experience": ["string", "string"],
        "education": ["string", "string"]
      }

      Resume Text:
      ${text}
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let parsedDataString = response.text();

    // Clean up markdown code blocks if present
    parsedDataString = parsedDataString.replace(/```json/g, "").replace(/```/g, "").trim();

    let parsedData;
    try {
      parsedData = JSON.parse(parsedDataString);
    } catch {
      console.error("Failed to parse AI response as JSON:", parsedDataString);
      return NextResponse.json({ error: "Failed to parse resume data" }, { status: 500 });
    }

    // Save to database
    // For this MVP, we create a dummy user or attach to an existing one if we had auth.
    // Creating a default user for simplicity if none exists, or just storing it.
    // In a real app, we would get userId from session.
    let user = await prisma.user.findFirst();
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: "demo@example.com",
          name: "Demo User",
        },
      });
    }

    const resume = await prisma.resume.create({
      data: {
        userId: user.id,
        fileName: file.name,
        content: text,
        parsedData: parsedData,
        // In a real app, we would upload the file to S3/Blob storage and save the URL.
        // For this MVP, we just store a placeholder or base64 if needed, but requirements said "file URL".
        fileUrl: "https://placeholder.com/resume.pdf",
      },
    });

    return NextResponse.json({ resume }, { status: 200 });

  } catch (error) {
    console.error("Error analyzing resume:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
