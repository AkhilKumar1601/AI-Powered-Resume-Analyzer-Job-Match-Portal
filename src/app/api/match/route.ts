import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { genAI } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { resumeId, jobDescription } = body;

    if (!resumeId || !jobDescription) {
      return NextResponse.json(
        { error: "Missing resumeId or jobDescription" },
        { status: 400 }
      );
    }

    const resume = await prisma.resume.findUnique({
      where: { id: resumeId },
    });

    if (!resume) {
      return NextResponse.json({ error: "Resume not found" }, { status: 404 });
    }

    if (!genAI) {
      return NextResponse.json(
        { error: "Gemini API key not configured" },
        { status: 500 }
      );
    }

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `
      You are an expert HR recruiter and ATS system. Compare the resume data below with the job description.

      Resume Data:
      ${JSON.stringify(resume.parsedData)}

      Job Description:
      ${jobDescription}

      Return ONLY a valid JSON object with the following structure:
      {
        "matchPercentage": number (0-100),
        "gapAnalysis": {
          "missingSkills": ["string"],
          "improvements": ["string"]
        }
      }
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Clean up markdown code blocks if present
    text = text.replace(/```json/g, "").replace(/```/g, "").trim();

    let matchResult;
    try {
      matchResult = JSON.parse(text);
    } catch {
      console.error("Failed to parse AI response as JSON:", text);
      return NextResponse.json({ error: "Failed to parse match data" }, { status: 500 });
    }

    const jobMatch = await prisma.jobMatch.create({
      data: {
        resumeId: resume.id,
        jobDescription: jobDescription,
        matchPercentage: matchResult.matchPercentage,
        gapAnalysis: matchResult.gapAnalysis,
      },
    });

    return NextResponse.json({ jobMatch }, { status: 200 });
  } catch (error) {
    console.error("Error matching job:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
