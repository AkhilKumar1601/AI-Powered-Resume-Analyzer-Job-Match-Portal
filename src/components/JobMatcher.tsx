"use client";

import { useState } from "react";
import { Loader2, Zap, AlertTriangle, CheckCircle } from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

interface MatchResult {
  matchPercentage: number;
  gapAnalysis: {
    missingSkills: string[];
    improvements: string[];
  };
}

export default function JobMatcher({ resumeId }: { resumeId: string }) {
  const [jobDescription, setJobDescription] = useState("");
  const [matchResult, setMatchResult] = useState<MatchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleMatch = async () => {
    if (!jobDescription.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeId, jobDescription }),
      });

      if (!res.ok) {
        throw new Error("Failed to analyze match");
      }

      const data = await res.json();
      setMatchResult(data.jobMatch);
    } catch {
      setError("An error occurred during analysis. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = matchResult
    ? [
        { name: "Match", value: matchResult.matchPercentage },
        { name: "Gap", value: 100 - matchResult.matchPercentage },
      ]
    : [];

  const COLORS = ["#3b82f6", "#e5e7eb"];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 h-full flex flex-col">
      <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
        <Zap className="w-5 h-5 mr-2 text-yellow-500" />
        Job Match Analysis
      </h2>

      {!matchResult ? (
        <div className="flex-1 flex flex-col">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paste Job Description
          </label>
          <textarea
            className="w-full flex-1 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all text-sm"
            placeholder="Paste the job description here to analyze match..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={10}
          />
          {error && (
            <div className="mt-3 text-red-600 text-sm flex items-center">
              <AlertTriangle className="w-4 h-4 mr-1" />
              {error}
            </div>
          )}
          <button
            onClick={handleMatch}
            disabled={!jobDescription.trim() || loading}
            className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Match...
              </>
            ) : (
              "Analyze Match"
            )}
          </button>
        </div>
      ) : (
        <div className="space-y-6 overflow-y-auto pr-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-800">Match Score</h3>
            <button
              onClick={() => setMatchResult(null)}
              className="text-sm text-blue-600 hover:text-blue-800"
            >
              New Analysis
            </button>
          </div>

          <div className="flex items-center justify-center h-48 relative">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-\${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold text-gray-900">{matchResult.matchPercentage}%</span>
                <span className="text-xs text-gray-500 uppercase font-medium">Match</span>
             </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                <AlertTriangle className="w-4 h-4 mr-1.5 text-orange-500" />
                Missing Skills / Gaps
              </h4>
              <div className="bg-orange-50 rounded-lg p-3 space-y-2">
                {matchResult.gapAnalysis?.missingSkills?.length > 0 ? (
                  matchResult.gapAnalysis.missingSkills.map((skill: string, i: number) => (
                    <div key={i} className="flex items-start text-sm text-gray-700">
                      <span className="mr-2">•</span>
                      <span>{skill}</span>
                    </div>
                  ))
                ) : (
                   <p className="text-sm text-gray-500 italic">No major skill gaps identified.</p>
                )}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center">
                <CheckCircle className="w-4 h-4 mr-1.5 text-green-500" />
                Suggestions for Improvement
              </h4>
               <div className="bg-green-50 rounded-lg p-3 space-y-2">
                {matchResult.gapAnalysis?.improvements?.length > 0 ? (
                  matchResult.gapAnalysis.improvements.map((item: string, i: number) => (
                    <div key={i} className="flex items-start text-sm text-gray-700">
                      <span className="mr-2">•</span>
                      <span>{item}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-gray-500 italic">Resume looks good!</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
