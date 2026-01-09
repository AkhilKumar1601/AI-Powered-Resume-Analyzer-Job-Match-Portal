import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, Calendar, ChevronRight } from "lucide-react";
import FileUpload from "@/components/FileUpload";

async function getResumes() {
  // In a real app, we would filter by the logged-in user
  const resumes = await prisma.resume.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: true,
    },
  });
  return resumes;
}

export default async function DashboardPage() {
  const resumes = await getResumes();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link href="/" className="text-2xl font-bold text-blue-600">
              ResumeAI
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-semibold text-gray-800 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-blue-500" />
              Recent Resumes
            </h2>

            {resumes.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm p-10 text-center border border-gray-100">
                <p className="text-gray-500 mb-4">No resumes uploaded yet.</p>
              </div>
            ) : (
              <div className="grid gap-4">
                {resumes.map((resume) => (
                  <Link
                    key={resume.id}
                    href={`/resume/${resume.id}`}
                    className="block bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:border-blue-300 hover:shadow-md transition-all group"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                          {resume.fileName}
                        </h3>
                        <div className="flex items-center text-sm text-gray-500 mt-1">
                          <Calendar className="w-4 h-4 mr-1" />
                          {new Date(resume.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transform group-hover:translate-x-1 transition-all" />
                    </div>
                    {/* Display parsed summary if available */}
                    <div className="mt-4 flex flex-wrap gap-2">
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(resume.parsedData as any)?.skills?.slice(0, 5).map((skill: string, i: number) => (
                        <span key={i} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          {skill}
                        </span>
                      ))}
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      {(resume.parsedData as any)?.skills?.length > 5 && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          +{(resume.parsedData as any).skills.length - 5} more
                        </span>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Quick Upload</h2>
              <FileUpload />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
