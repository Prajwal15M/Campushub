import React, { useState, useEffect } from 'react';
import { Award, Zap, Download, Star, CheckCircle, Ticket, Trophy, Calendar, QrCode, X, MapPin, ShieldCheck, Sparkles, Loader, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { fetchUserProfile, updateUserProfile, fetchUserRegistrations } from '../../services/backend';
import QRCodeGenerator from '../../components/QR/QRCodeGenerator';
import ResumeTemplate from '../../components/Resume/ResumeTemplate';

const BADGE_ICONS = {
  coordinator: { icon: <Star className="w-5 h-5" />, color: 'text-amber-400', bg: 'bg-amber-400/20', desc: 'Managed a full campus event' },
  leader: { icon: <Trophy className="w-5 h-5" />, color: 'text-yellow-500', bg: 'bg-yellow-500/20', desc: 'Coordinated 3+ major events' },
  active: { icon: <Zap className="w-5 h-5" />, color: 'text-blue-400', bg: 'bg-blue-400/20', desc: 'Attended 3+ campus events' },
  champion: { icon: <Award className="w-5 h-5" />, color: 'text-purple-400', bg: 'bg-purple-400/20', desc: 'First place in a competition' },
  star: { icon: <Sparkles className="w-5 h-5" />, color: 'text-brand-400', bg: 'bg-brand-400/20', desc: 'Crossed 200 total points' }
};

const StudentProfile = () => {
  const { currentUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCollege, setEditCollege] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const [generatedResume, setGeneratedResume] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      if (currentUser?.uid) {
        const data = await fetchUserProfile(currentUser.uid);
        setProfileData(data);
        setEditName(data?.name || '');
        setEditCollege(data?.college || '');

        const regs = await fetchUserRegistrations(currentUser.uid);
        setRegistrations(regs);
      }
      setLoading(false);
    };
    loadData();
  }, [currentUser]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim() || !editCollege.trim()) return;
    setIsSaving(true);
    
    const res = await updateUserProfile(currentUser.uid, {
      name: editName,
      college: editCollege
    });

    if (res.success) {
      setProfileData({ ...profileData, name: editName, college: editCollege });
      setShowEditModal(false);
    } else {
      alert("Failed to update: " + res.error);
    }
    setIsSaving(false);
  };

  const generateProfessionalResume = () => {
    const summary = `${profileData?.name || 'A dedicated student'} is a high-achieving individual at ${profileData?.college || 'their university'}, demonstrating exceptional reliability and leadership through active participation in ${registrations.length} campus initiatives. With a strong track record of ${profileData?.eventsWon > 0 ? 'competitive excellence' : 'consistent engagement'}, they have developed core competencies in collaborative problem-solving and strategic planning. They are recognized for their ${profileData?.badges?.includes('leader') ? 'proven leadership' : 'proactive approach'} and commitment to professional growth.`;

    const eventExperiences = registrations.map(reg => {
      const verbs = [
        ["Spearheaded", "Coordinated", "Engineered"],
        ["Collaborated", "Facilitated", "Implemented"],
        ["Optimized", "Enhanced", "Delivered"]
      ];

      return {
        eventTitle: reg.eventTitle,
        eventDate: reg.eventDate,
        eventCategory: reg.eventCategory,
        bullets: [
          `${verbs[0][Math.floor(Math.random() * 3)]} ${reg.eventCategory.toLowerCase()}-focused initiatives during the ${reg.eventTitle} event, ensuring high-quality execution.`,
          `${verbs[1][Math.floor(Math.random() * 3)]} with diverse teams to drive project goals and exceed organizational expectations at ${profileData?.college}.`,
          `${verbs[2][Math.floor(Math.random() * 3)]} strategic outcomes through analytical thinking and ${reg.eventCategory === 'Technical' ? 'technical proficiency' : 'effective communication'}.`
        ]
      };
    });

    const resume = {
      professional_summary: summary,
      event_experience: eventExperiences
    };

    setGeneratedResume(resume);
    setShowResumeModal(true);
  };

  if (loading) return (
    <div className="pt-32 text-center text-gray-400 animate-pulse">
      <Zap className="w-12 h-12 mx-auto mb-4 animate-spin text-brand-500" />
      <p>Loading your profile...</p>
    </div>
  );

  const stats = [
    { label: 'Attended', value: profileData?.eventsAttended || 0, icon: <Calendar className="w-4 h-4 text-brand-400" /> },
    { label: 'Won', value: profileData?.eventsWon || 0, icon: <Trophy className="w-4 h-5 text-yellow-500" /> },
    { label: 'Coordinated', value: profileData?.eventsCoordinated || 0, icon: <Star className="w-4 h-4 text-purple-400" /> }
  ];

  return (
    <div className="pt-24 pb-12 px-6 lg:px-12 max-w-7xl mx-auto animate-fade-in relative">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[120px] pointer-events-none"></div>
      
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row gap-10 relative z-10">
        
        {/* Left Column: Essential Profile Card */}
        <div className="w-full lg:w-1/3 flex flex-col gap-6">
          <div className="glass-panel rounded-[2.5rem] p-10 text-center shadow-2xl border border-white/10 bg-dark-900/40 backdrop-blur-3xl overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-brand-500 via-purple-500 to-amber-500"></div>
            
            <div className="relative inline-block mb-6">
              <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-brand-400 to-purple-500 p-1 shadow-[0_0_40px_rgba(59,130,246,0.3)]">
                <img 
                  src={`https://api.dicebear.com/7.x/notionists/svg?seed=${profileData?.name || 'Student'}`} 
                  alt="Profile Avatar" 
                  className="w-full h-full rounded-full bg-dark-800 object-cover"
                />
              </div>
              <div className="absolute -bottom-2 -right-2 bg-brand-500 text-white p-2 rounded-xl border-4 border-dark-900 shadow-lg">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <h2 className="text-3xl font-black text-white mb-1 tracking-tight">{profileData?.name || currentUser?.displayName || 'Campus Student'}</h2>
            <p className="text-brand-400 font-bold text-xs uppercase tracking-[0.2em] mb-4 flex items-center justify-center gap-2">
              <MapPin className="w-3 h-3" /> {profileData?.college || 'University Partner'}
            </p>

            <button 
              onClick={() => setShowEditModal(true)}
              className="text-[0.6rem] text-gray-400 hover:text-white uppercase font-black tracking-widest mb-8 border border-white/5 px-3 py-1 rounded-full bg-white/5 transition-colors"
            >
              Update Identification
            </button>
            
            <div className="grid grid-cols-3 gap-4 mb-8">
              {stats.map((stat, i) => (
                <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-2xl group hover:bg-white/10 transition-all">
                  <div className="flex justify-center mb-1 group-hover:scale-110 transition-transform">{stat.icon}</div>
                  <p className="text-2xl font-black text-white leading-none">{stat.value}</p>
                  <p className="text-[0.6rem] text-gray-500 uppercase font-black mt-2 tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-br from-dark-950 to-black border border-white/10 p-6 rounded-3xl w-full mb-8 relative group overflow-hidden">
               <div className="absolute inset-0 bg-brand-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
               <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                  <Zap className="w-6 h-6 text-amber-400" />
                </div>
                <div className="text-left">
                  <p className="text-[0.65rem] text-gray-400 uppercase font-bold tracking-widest leading-none mb-1">Lifetime Points</p>
                  <p className="text-3xl font-black italic bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600">
                    {profileData?.points?.toLocaleString() || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={() => setShowQR(true)} 
                className="w-full py-4 rounded-2xl bg-white text-black font-black uppercase text-xs tracking-widest flex items-center justify-center gap-3 hover:bg-brand-400 transition-all shadow-[0_10px_30px_rgba(255,255,255,0.1)] active:scale-95"
              >
                <QrCode className="w-5 h-5" /> Generate Attendance QR
              </button>
              
              <button 
                onClick={generateProfessionalResume}
                className="w-full py-4 rounded-2xl bg-brand-500/10 border border-brand-500/30 text-brand-400 font-black uppercase text-xs tracking-widest flex items-center justify-center gap-3 hover:bg-brand-500/20 transition-all active:scale-95"
              >
                <FileText className="w-5 h-5" /> Generate Professional Resume
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Achievements & Activity */}
        <div className="w-full lg:w-2/3 flex flex-col gap-8">
          
          {/* Badge Showcase */}
          <div className="glass-panel rounded-[2.5rem] p-8 border border-white/10 relative overflow-hidden">
            <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3">
              <Award className="w-6 h-6 text-brand-400" /> Professional Badges
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profileData?.badges && profileData.badges.length > 0 ? (
                profileData.badges.map(badgeId => {
                  const badge = BADGE_ICONS[badgeId];
                  if (!badge) return null;
                  return (
                    <div key={badgeId} className="flex items-center gap-5 p-5 rounded-[1.5rem] bg-white/5 border border-white/5 hover:border-white/20 hover:bg-white/10 transition-all group cursor-default">
                      <div className={`w-16 h-16 rounded-[1.2rem] flex items-center justify-center shadow-2xl ${badge.bg} ${badge.color} group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                        {React.cloneElement(badge.icon, { className: 'w-8 h-8' })}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-black text-white capitalize text-lg tracking-tight">{badgeId}</span>
                        <span className="text-[0.65rem] text-gray-500 font-bold uppercase tracking-widest">{badge.desc}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-span-full py-16 text-center border-2 border-dashed border-white/5 rounded-[2rem] bg-white/[0.02]">
                  <Sparkles className="w-10 h-10 text-gray-700 mx-auto mb-4" />
                  <p className="text-sm text-gray-500 max-w-xs mx-auto">Complete events or lead teams to unlock and showcase your special achievement badges here.</p>
                </div>
              )}
            </div>
          </div>

          {/* Points Breakdown / Guide */}
          <div className="glass-panel rounded-[2.5rem] p-8 border border-white/10 bg-gradient-to-br from-dark-900 to-dark-800">
            <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3">
              <Ticket className="w-6 h-6 text-purple-400" /> Gamification Guide
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Register', points: '+5', color: 'bg-blue-500/10 text-blue-400', desc: 'Secure your spot early' },
                { label: 'Check-in', points: '+15', color: 'bg-amber-500/10 text-amber-400', desc: 'Scan QR at the gate' },
                { label: 'Victory', points: '+50-100', color: 'bg-purple-500/10 text-purple-400', desc: 'Scale the event podium' }
              ].map((item, i) => (
                <div key={i} className="p-6 rounded-[1.5rem] border border-white/5 bg-black/40 hover:bg-black/60 transition-colors">
                  <div className={`inline-flex px-3 py-1 rounded-lg text-[0.6rem] font-black uppercase tracking-widest mb-4 ${item.color}`}>
                    {item.label}
                  </div>
                  <p className="text-3xl font-black text-white mb-2">{item.points}<span className="text-xs text-gray-500 ml-1 font-bold">pts</span></p>
                  <p className="text-xs text-gray-500 font-medium">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Registered Events Section */}
          <div className="glass-panel rounded-[2.5rem] p-8 border border-white/10 bg-dark-900/40">
            <h3 className="text-xl font-black text-white mb-6 flex items-center gap-3">
              <Calendar className="w-6 h-6 text-brand-400" /> My Registrations
            </h3>
            
            <div className="space-y-3">
              {registrations.length > 0 ? (
                registrations.map((reg) => (
                  <div key={reg.id} className="p-5 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-between group hover:bg-white/10 transition-all">
                    <div>
                      <p className="text-white font-bold text-sm mb-1">{reg.eventTitle}</p>
                      <div className="flex items-center gap-3">
                        <span className="text-[0.6rem] text-brand-400 font-black uppercase tracking-widest px-2 py-0.5 bg-brand-500/10 rounded-md border border-brand-500/20">{reg.eventCategory}</span>
                        <span className="text-[0.6rem] text-gray-500 font-bold uppercase">{reg.eventDate}</span>
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
                      <CheckCircle className="w-5 h-5 text-gray-600 group-hover:text-brand-400" />
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-10 text-center border-2 border-dashed border-white/5 rounded-2xl bg-black/20">
                  <Ticket className="w-8 h-8 text-gray-700 mx-auto mb-3" />
                  <p className="text-xs text-gray-500 max-w-[200px] mx-auto">You haven't registered for any upcoming events yet.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* AI RESUME MODAL */}
      {showResumeModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-black/95 backdrop-blur-xl animate-fade-in overflow-y-auto print:p-0 print:bg-white">
           <div className="w-full max-w-4xl relative z-10 print:static print:max-w-none">
              
              {/* Toolbar */}
              <div className="flex justify-between items-center mb-6 bg-dark-900/50 p-4 rounded-2xl border border-white/10 print:hidden">
                <div className="flex items-center gap-6">
                  <button 
                    onClick={() => setShowResumeModal(false)}
                    className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group"
                  >
                    <X className="w-5 h-5 bg-white/10 rounded-lg p-1 group-hover:bg-brand-500/20 group-hover:text-brand-400 transition-all" />
                    <span className="text-[0.6rem] font-black uppercase tracking-widest">Back to Profile</span>
                  </button>
                  <div className="h-4 w-px bg-white/10"></div>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-500 flex items-center justify-center shadow-lg shadow-brand-500/20">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-xl font-black text-white italic">Resume Preview</h2>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => window.print()}
                    className="bg-white text-black hover:bg-brand-400 transition-all py-2.5 px-6 flex items-center gap-2 text-[0.65rem] font-black uppercase tracking-widest rounded-xl shadow-xl active:scale-95"
                  >
                    <Download className="w-4 h-4" /> Download Professional PDF
                  </button>
                </div>
              </div>

              {/* The Actual Document View */}
              <div className="rounded-[2.5rem] overflow-hidden shadow-2xl print:shadow-none print:rounded-none">
                 <ResumeTemplate 
                    name={profileData?.name}
                    college={profileData?.college}
                    email={currentUser?.email}
                    points={profileData?.points}
                    registrations={generatedResume?.event_experience}
                    badges={profileData?.badges || []}
                    summary={generatedResume?.professional_summary}
                 />
              </div>

              <div className="mt-6 text-center text-gray-500 text-[0.6rem] uppercase font-black tracking-[0.2em] print:hidden">
                 Generated via CampusHub Career AI • 2026 Academic Identity
              </div>
           </div>
        </div>
      )}

      {/* EDIT PROFILE MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-fade-in">
           <div className="glass-panel w-full max-w-md rounded-[2.5rem] p-10 border border-white/10 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 blur-3xl rounded-full"></div>
              
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-black text-white italic">Edit Identity</h2>
                <button onClick={() => setShowEditModal(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div>
                  <label className="text-xs text-gray-500 font-black uppercase tracking-widest mb-2 block">Full Campus Name</label>
                  <input 
                    type="text" 
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
                    placeholder="e.g. Alex Student"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 font-black uppercase tracking-widest mb-2 block">College / University</label>
                  <input 
                    type="text" 
                    value={editCollege}
                    onChange={e => setEditCollege(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white focus:outline-none focus:border-brand-500 transition-all font-bold"
                    placeholder="e.g. RVCE Bangalore"
                  />
                </div>

                <div className="pt-4">
                  <button 
                    type="submit" 
                    disabled={isSaving}
                    className="w-full btn-primary bg-gradient-to-r from-brand-500 to-brand-600 py-4 font-black uppercase tracking-[0.2em] text-xs flex items-center justify-center gap-2"
                  >
                    {isSaving ? <Loader className="w-5 h-5 animate-spin" /> : 'Save Identity'}
                  </button>
                </div>
              </form>
           </div>
        </div>
      )}

      {/* QR ATTENDANCE MODAL */}
      {showQR && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/90 backdrop-blur-xl animate-fade-in">
           <div className="relative w-full max-w-sm">
              <button 
                onClick={() => setShowQR(false)}
                className="absolute -top-16 right-0 text-white flex items-center gap-2 font-black uppercase text-xs tracking-widest hover:text-brand-400 transition-colors px-4 py-2"
              >
                Exit Identification <X className="w-6 h-6" />
              </button>
              
              <div className="bg-white rounded-[3rem] p-10 shadow-[0_0_60px_rgba(255,255,255,0.15)] text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-8 bg-brand-500"></div>
                
                <h4 className="text-black font-black uppercase text-sm tracking-widest mt-4 mb-8">Campus Attendance Pass</h4>
                
                <div className="bg-white p-6 rounded-[2rem] border-8 border-gray-50 inline-block mb-8 shadow-inner">
                  <QRCodeGenerator 
                    value={currentUser?.uid || "error"} 
                    title="" 
                    size={220}
                  />
                </div>
                
                <div className="space-y-1">
                   <p className="text-black font-black text-2xl tracking-tighter">{profileData?.name || 'Student'}</p>
                   <p className="text-gray-400 text-[0.6rem] uppercase font-black tracking-widest">UID: {currentUser?.uid?.substring(0, 8)}...{currentUser?.uid?.substring(currentUser.uid.length - 4)}</p>
                </div>

                <div className="mt-10 pt-8 border-t border-gray-100">
                  <p className="text-brand-600 text-[0.55rem] uppercase font-black tracking-[0.3em]">Official CampusHub ID</p>
                </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default StudentProfile;
