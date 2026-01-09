import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, Briefcase, GraduationCap, Code } from "lucide-react";
import JobMatcher from "@/components/JobMatcher";

async function getResume(id: string) {
  const resume = await prisma.resume.findUnique({
    where: { id },
    include: { user: true },
  });
  return resume;
}

export default async function ResumePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const resume = await getResume(id);

  if (!resume) {
    notFound();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const data = resume.parsedData as any;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
       <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
             <div className="flex items-center space-x-4">
                <Link href="/dashboard" className="text-gray-500 hover:text-gray-900 transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
                <span className="text-xl font-bold text-gray-900">Analysis Results</span>
             </div>
             <div className="text-sm text-gray-500">
                {resume.fileName}
             </div>
          </div>
        </div>
      </nav>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-2 gap-8 h-[calc(100vh-8rem)]">
          {/* Left Column: Resume Details */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 overflow-y-auto">
             <div className="mb-8 border-b border-gray-100 pb-6">
                <h1 className="text-2xl font-bold text-gray-900">{data.candidateName || "Candidate Name"}</h1>
                <div className="flex items-center text-gray-600 mt-2">
                   <Mail className="w-4 h-4 mr-2" />
                   {data.contactInfo || "No contact info found"}
                </div>
             </div>

             <div className="space-y-8">
                <section>
                   <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <Code className="w-5 h-5 mr-2 text-blue-500" />
                      Skills
                   </h2>
                   <div className="flex flex-wrap gap-2">
                      {data.skills?.map((skill: string, i: number) => (
                         <span key={i} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                            {skill}
                         </span>
                      ))}
                   </div>
                </section>

                <section>
                   <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <Briefcase className="w-5 h-5 mr-2 text-purple-500" />
                      Experience
                   </h2>
                   <div className="space-y-4">
                      {data.experience?.map((exp: string, i: number) => (
                         <div key={i} className="p-4 bg-gray-50 rounded-lg text-sm text-gray-700 leading-relaxed border border-gray-100">
                            {exp}
                         </div>
                      ))}
                   </div>
                </section>

                 <section>
                   <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                      <GraduationCap className="w-5 h-5 mr-2 text-green-500" />
                      Education
                   </h2>
                   <ul className="space-y-2">
                      {data.education?.map((edu: string, i: number) => (
                         <li key={i} className="flex items-start text-sm text-gray-700">
                            <span className="mr-2 mt-1.5 w-1.5 h-1.5 bg-green-500 rounded-full flex-shrink-0"></span>
                            {edu}
                         </li>
                      ))}
                   </ul>
                </section>
             </div>
          </div>

          {/* Right Column: Job Matching */}
          <div className="h-full">
             <JobMatcher resumeId={resume.id} />
          </div>
        </div>
      </main>
    </div>
  );
}
