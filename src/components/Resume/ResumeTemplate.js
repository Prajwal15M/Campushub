import React from 'react';
import { ShieldCheck, Mail, Award } from 'lucide-react';

const ResumeTemplate = ({ name, college, email, points, registrations, badges = [], summary }) => {
  return (
    <div className="bg-gray-100 py-10 font-sans text-gray-800 print:bg-white print:p-0 min-h-screen">
      
      {/* RESUME CONTAINER */}
      <div className="a4-container mx-auto bg-white shadow-2xl overflow-hidden border border-gray-200 print:shadow-none print:m-0 print:border-none print:w-full">
          
          {/* HEADER SECTION */}
          <header className="bg-slate-900 text-white p-8 pb-6 border-b-4 border-blue-500 flex justify-between items-start">
              <div>
                  <h1 className="text-4xl font-extrabold tracking-tight mb-2 uppercase tracking-tighter">{name || 'Student Name'}</h1>
                  <p className="text-blue-300 font-medium text-lg">{college || 'University Campus'}</p>
                  <div className="flex items-center gap-4 mt-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                          <Mail className="w-4 h-4" />
                          {email || 'campus.id@university.edu'}
                      </span>
                  </div>
              </div>
              
              {/* Campus Hub Verification Tag */}
              <div className="flex flex-col items-end text-right">
                  <div className="flex items-center gap-2 bg-blue-900/50 px-3 py-1.5 rounded-full border border-blue-400/30">
                      <ShieldCheck className="w-4 h-4 text-blue-400" />
                      <span className="text-[10px] font-bold tracking-wider text-blue-200 uppercase">Campus Hub Verified</span>
                  </div>
                  {/* Logo SVG (Recreated based on provided HTML) */}
                  <div className="mt-4 flex items-center gap-2 opacity-80">
                      <svg viewBox="0 0 100 110" className="w-8 h-8">
                          <path d="M50 5 L90 20 L90 60 C90 85 50 105 50 105 C50 105 10 85 10 60 L10 20 Z" fill="#1e3a8a" stroke="#fcd34d" strokeWidth="3" strokeLinejoin="round"/>
                          <path d="M50 18 L52.5 24.5 L59.5 25.5 L54.5 30.5 L56 37.5 L50 34 L44 37.5 L45.5 30.5 L40.5 25.5 L47.5 24.5 Z" fill="#fcd34d" />
                          <path d="M35 50 L50 65 L65 50 M50 65 L50 85" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                  </div>
              </div>
          </header>

          {/* GAMIFIED STATS BAR */}
          <div className="bg-blue-50 border-b border-gray-200 px-8 py-4 flex justify-between divide-x divide-gray-300">
              <div className="text-center w-1/3 px-4">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Total Campus Points</p>
                  <p className="text-2xl font-black text-blue-700">{points?.toLocaleString() || 0} <span className="text-xs font-medium text-blue-500 ml-1">CP</span></p>
              </div>
              <div className="text-center w-1/3 px-4">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Campus Milestone</p>
                  <p className="text-2xl font-black text-amber-600 uppercase">{badges.includes('leader') ? 'ELITE' : 'ACTIVE'}</p>
              </div>
              <div className="text-center w-1/3 px-4">
                  <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Events Participated</p>
                  <p className="text-2xl font-black text-gray-800">{registrations?.length || 0}</p>
              </div>
          </div>

          <div className="p-8">
              {/* AI GENERATED SUMMARY */}
              <section className="mb-8">
                  <h2 className="text-md font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider flex items-center justify-between">
                      Professional Summary
                      <span className="text-[8px] bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-bold">✨ AI Generated Insight</span>
                  </h2>
                  <p className="text-gray-600 leading-relaxed text-xs">
                      {summary || "Dedicated student with a robust track record of campus engagement. Actively participating in extracurricular activities to develop core professional competencies in leadership, coordination, and team dynamics."}
                  </p>
              </section>

              {/* EXTRACURRICULAR EXPERIENCE */}
              <section className="mb-8">
                  <h2 className="text-md font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider">
                      Verified Extracurricular Experience
                  </h2>

                  <div className="space-y-6">
                    {registrations && registrations.length > 0 ? (
                      registrations.map((reg, idx) => (
                        <div key={idx} className="mb-6 break-inside-avoid">
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="text-sm font-bold text-gray-900">{reg.eventTitle}</h3>
                                <span className="text-xs font-semibold text-blue-600">{reg.eventDate}</span>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                                <span className="text-xs font-medium text-gray-700">{reg.eventCategory} Participant</span>
                                <span className="text-[8px] bg-green-100 text-green-700 px-2 py-0.5 rounded border border-green-200 uppercase font-black tracking-tighter">Verified Participation</span>
                            </div>
                            <ul className="list-disc list-inside text-xs text-gray-600 space-y-1 ml-1 leading-relaxed">
                                {reg.bullets?.map((bullet, i) => (
                                  <li key={i}>{bullet}</li>
                                ))}
                                {!reg.bullets && (
                                   <li>Actively engaged in the {reg.eventCategory} event themed around {reg.eventTitle}.</li>
                                )}
                            </ul>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-400 italic">No verified event registrations yet.</p>
                    )}
                  </div>
              </section>

              {/* DIGITAL BADGES & CERTIFICATIONS */}
              {badges && badges.length > 0 && (
                <section className="break-inside-avoid">
                    <h2 className="text-md font-bold text-slate-800 border-b-2 border-slate-200 pb-2 mb-4 uppercase tracking-wider">
                        Earned Digital Credentials
                    </h2>
                    
                    <div className="grid grid-cols-2 gap-4">
                        {badges.map((badgeId, i) => (
                          <div key={i} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg bg-gray-50 bg-white/50">
                              <div className="w-10 h-10 flex-shrink-0 rounded bg-blue-100 flex items-center justify-center text-blue-600">
                                  <Award className="w-6 h-6" />
                              </div>
                              <div>
                                  <p className="font-bold text-gray-900 text-[10px] capitalize leading-tight">{badgeId} Recognition</p>
                                  <p className="text-[8px] text-blue-600 font-medium uppercase tracking-widest">Verify in CampusHub ↗</p>
                              </div>
                          </div>
                        ))}
                    </div>
                </section>
              )}
          </div>
          
          <footer className="mt-auto p-10 pt-4 text-center">
             <div className="bg-slate-100 p-4 rounded-xl border-t border-slate-200">
               <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Issued via CampusHub Digital Identity Passport</p>
             </div>
          </footer>
      </div>
      
      <style>{`
        @media (min-width: 1024px) {
            .a4-container {
                width: 210mm;
                min-height: 297mm;
            }
        }
        @media print {
            body { background: white; padding: 0; }
            .a4-container { width: 100%; border: none; margin: 0; padding: 0; }
            .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default ResumeTemplate;
