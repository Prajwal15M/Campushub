import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, UploadCloud, Trophy, X, Loader, LayoutTemplate, ScanLine, UserPlus } from 'lucide-react';
import { fetchEventDetails, fetchEventParticipants, completeEvent, markAttendanceViaQR, fetchUserByName, fetchUserByEmail } from '../../services/backend';
import QRScanner from '../../components/QR/QRScanner';
import { useAuth } from '../../context/AuthContext';
import RegistrationBuilder from './RegistrationBuilder';

const CoordinatorDashboard = () => {
  const { currentUser: authUser } = useAuth();
  const cachedUser = JSON.parse(localStorage.getItem('coordinatorToken') || 'null');
  const id = authUser?.uid || cachedUser?.uid; // 'uid' holds the eventId from the passkey login

  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [images, setImages] = useState([]);
  const [winners, setWinners] = useState({ first: '', second: '', third: '' });
  const [manualInput, setManualInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isEditingForm, setIsEditingForm] = useState(false);

  useEffect(() => {
    if (!id) {
      setLoading(false); // don't hang if no ID
      return;
    }
    const loadData = async () => {
      const eventData = await fetchEventDetails(id);
      const partsData = await fetchEventParticipants(id);
      setEvent(eventData);
      setParticipants(partsData);
      setLoading(false);
    };
    loadData();
  }, [id]);

  const handleImageUpload = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      // Create a mock local URL for the UI demonstration
      const newImage = URL.createObjectURL(e.target.files[0]);
      setImages([...images, newImage]);
    }
  };

  const handleQRSuccess = async (studentId) => {
    const res = await markAttendanceViaQR(id, studentId);
    if (res.success) {
      alert("✅ Attendance confirmed for UID: " + studentId);
    } else {
      alert("❌ Attendance failed: " + res.error);
    }
  };

  const handleManualAttendance = async () => {
    if (!manualInput.trim()) return;
    setIsVerifying(true);

    try {
      // 1. Try to find user by EMAIL (Most Unique/Reliable)
      let user = await fetchUserByEmail(manualInput);
      
      // 2. Try to find user by NAME (Fallback)
      if (!user) {
        user = await fetchUserByName(manualInput);
      }
      
      // 3. If not found, check if input is a UID (Last Resort)
      if (!user) {
        const { fetchUserProfile } = await import('../../services/backend');
        user = await fetchUserProfile(manualInput);
        if (user) user.id = manualInput;
      }

      if (user) {
        const res = await markAttendanceViaQR(id, user.id);
        if (res.success) {
          alert(`✅ Success! Points added for ${user.name || user.email}`);
          setManualInput('');
        } else {
          alert("❌ Error: " + res.error);
        }
      } else {
        alert("⚠️ Student Not Found. Please enter their valid Email or Name.");
      }
    } catch (err) {
      alert("❌ Error: " + err.message);
    } finally {
      setIsVerifying(false);
    }
  };

  const submitCompletion = async (e) => {
    e.preventDefault();
    setIsCompleting(true);
    
    // winners here should be IDs for the new points system
    // In a real app we'd search for the user by name/email here if IDs aren't provided
    const result = await completeEvent(id, winners, images);
    setIsCompleting(false);
    
    if (result.success) {
      setEvent({ ...event, status: 'Completed' });
      setShowCompletionModal(false);
    } else {
      alert("Failed to complete event: " + result.error);
    }
  };

  if (loading) {
    return (
      <div className="pt-24 pb-12 flex items-center justify-center">
        <Loader className="w-8 h-8 text-brand-500 animate-spin" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="pt-24 pb-12 text-center text-gray-400">
        Event Session Not Found. Contact Admin.
      </div>
    );
  }

  if (event.status === 'Draft' || isEditingForm) {
    return <RegistrationBuilder 
      event={event} 
      onPublish={(updated) => {
        setEvent(updated);
        setIsEditingForm(false);
      }} 
      onCancel={event.status !== 'Draft' ? () => setIsEditingForm(false) : undefined}
    />;
  }



  return (
    <div className="pt-24 pb-12 px-6 lg:px-12 max-w-6xl mx-auto animate-fade-in relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{event.title}</h1>
          <p className="text-gray-400">Coordinator Dashboard • Passkey Access</p>
        </div>

        {event.status !== 'Completed' ? (
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsEditingForm(true)}
              className="btn-secondary flex items-center gap-2 border border-white/10"
            >
              <LayoutTemplate className="w-5 h-5 text-brand-400" />
              Edit Form Builders
            </button>
            <button 
              onClick={() => setShowCompletionModal(true)}
              className="btn-primary flex items-center gap-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-green-500/25"
            >
              <CheckCircle className="w-5 h-5" />
              Mark Event as Completed
            </button>
          </div>
        ) : (
          <div className="badge bg-green-500/20 text-green-300 border border-green-500/50 px-4 py-2 text-sm flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> Completed & Published
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="glass-panel p-6 rounded-2xl flex items-center justify-between border border-white/10 md:col-span-1">
          <div>
            <p className="text-gray-400 text-sm font-medium mb-1">Total Registrations</p>
            <h3 className="text-4xl font-bold text-brand-400">{event.registrationsCount || 0}</h3>
          </div>
          <div className="p-4 rounded-xl bg-brand-500/10">
            <Users className="w-8 h-8 text-brand-400" />
          </div>
        </div>

        <div className="glass-panel p-6 rounded-2xl border border-white/10 md:col-span-3 overflow-hidden relative">
          <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
            <Trophy className="w-48 h-48 text-amber-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Participant List</h3>
          <p className="text-sm text-gray-400 mb-4">View registrations. This ranks participants once the event is marked complete.</p>
          
          <div className="overflow-x-auto relative z-10">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="pb-3 px-4 font-medium">Participant Name / Team Name</th>
                  <th className="pb-3 px-4 font-medium text-center">Email</th>
                  {event.type === 'Group' && Array.from({length: event.teamSizeLimit || 4}).map((_, i) => (
                    <th key={`th_member_${i}`} className="pb-3 px-4 font-medium whitespace-nowrap">Member {i+1} Name</th>
                  ))}
                  <th className="pb-3 px-4 font-medium text-right">Registered At</th>
                </tr>
              </thead>
              <tbody>
                {participants.length === 0 ? (
                  <tr>
                    <td colSpan={(event.type === 'Group' ? (event.teamSizeLimit || 4) : 0) + 3} className="py-6 text-center text-gray-500 italic">No registrations yet.</td>
                  </tr>
                ) : (
                  participants.map(team => (
                    <tr key={team.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-semibold text-white">
                        {team.primaryName || team.name || team.studentId || 'Anonymous'}
                      </td>
                      <td className="py-3 px-4 text-gray-300 text-center">{team.email || 'N/A'}</td>

                      {event.type === 'Group' && Array.from({length: event.teamSizeLimit || 4}).map((_, i) => (
                        <td key={`td_member_${i}`} className="py-3 px-4 text-gray-300">
                          {team[`member_${i}`] || <span className="text-gray-600">-</span>}
                        </td>
                      ))}
                      
                      <td className="py-3 px-4 text-gray-500 text-right text-xs">
                        {team.registeredAt ? new Date(team.registeredAt.seconds * 1000).toLocaleDateString() : 'Just Now'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {event.status === 'Active' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="glass-panel p-8 rounded-2xl border border-white/10 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 bg-brand-500/10 rounded-full flex items-center justify-center mb-4">
              <ScanLine className="w-8 h-8 text-brand-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Attendance Tracking</h2>
            <p className="text-gray-400 text-sm mb-6 max-w-sm">Scan student names at the venue to verify attendance and award <span className="text-brand-400 font-bold">+15 Points</span>.</p>
            
            <QRScanner onScanSuccess={handleQRSuccess} />
          </div>

          <div className="glass-panel p-8 rounded-2xl border border-white/10 flex flex-col justify-center bg-gradient-to-br from-brand-500/5 to-transparent">
             <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-brand-500/10 rounded-xl">
                   <UserPlus className="w-6 h-6 text-brand-400" />
                </div>
                <div>
                   <h3 className="text-xl font-bold text-white">Manual Verification</h3>
                   <p className="text-xs text-gray-500">Only if QR scanner is unavailable</p>
                </div>
             </div>
             
             <div className="space-y-4">
                <input 
                  type="text" 
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  placeholder="Enter Student Email or Name..." 
                  className="w-full bg-dark-900/50 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-brand-500 transition-all font-mono text-sm"
                />
                <button 
                  onClick={handleManualAttendance}
                  disabled={isVerifying}
                  className="w-full btn-secondary py-3 text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  {isVerifying ? <Loader className="w-4 h-4 animate-spin" /> : 'Confirm Attendance'}
                </button>
             </div>
             
             <div className="mt-8 p-4 bg-white/5 rounded-xl border border-white/5">
                <p className="text-[0.65rem] text-gray-500 uppercase font-extrabold tracking-widest mb-3 italic">Quick Tips</p>
                <ul className="text-xs text-gray-400 space-y-2">
                   <li className="flex gap-2"><span>•</span> Entering the <b>Student Email</b> is the most reliable way to award points.</li>
                   <li className="flex gap-2"><span>•</span> You can also search by their <b>Full Name</b> exactly as it appears in their profile.</li>
                   <li className="flex gap-2"><span>•</span> Attendance adds <span className="text-brand-400 font-bold">+15 Points</span> to their ranking.</li>
                </ul>
             </div>
          </div>
        </div>
      )}

      {/* Completion Modal */}
      {showCompletionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-panel w-full max-w-2xl rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-400" /> Complete Event
              </h2>
              <button onClick={() => setShowCompletionModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <form id="completion-form" onSubmit={submitCompletion} className="flex flex-col gap-6">
                
                {/* Winners Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Declare Winners</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                      <label className="text-xs font-bold text-amber-400 uppercase mb-2 block tracking-wider">1st Place</label>
                      <input 
                        type="text" 
                        required
                        value={winners.first}
                        onChange={e => setWinners({...winners, first: e.target.value})}
                        className="w-full bg-dark-900/50 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-amber-400 text-sm" 
                        placeholder={event.type === 'Group' ? "Team Name..." : "Participant Name"} 
                      />
                    </div>
                    <div className="bg-gray-300/10 border border-gray-400/20 rounded-xl p-4">
                      <label className="text-xs font-bold text-gray-300 uppercase mb-2 block tracking-wider">2nd Place</label>
                      <input 
                        type="text" 
                        value={winners.second}
                        onChange={e => setWinners({...winners, second: e.target.value})}
                        className="w-full bg-dark-900/50 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-gray-400 text-sm" 
                        placeholder={event.type === 'Group' ? "Team Name..." : "Participant Name"} 
                      />
                    </div>
                    <div className="bg-amber-700/10 border border-amber-800/20 rounded-xl p-4">
                      <label className="text-xs font-bold text-amber-600 uppercase mb-2 block tracking-wider">3rd Place</label>
                      <input 
                        type="text" 
                        value={winners.third}
                        onChange={e => setWinners({...winners, third: e.target.value})}
                        className="w-full bg-dark-900/50 border border-white/10 rounded-lg p-2 text-white focus:outline-none focus:border-amber-700 text-sm" 
                        placeholder={event.type === 'Group' ? "Team Name..." : "Participant Name"} 
                      />
                    </div>
                  </div>
                </div>

                {/* Upload Section */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white">Event Images (Proof)</h3>
                  <div className="border-2 border-dashed border-white/20 rounded-2xl p-8 text-center bg-dark-900/50 hover:bg-white/5 transition-colors relative group">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={handleImageUpload} 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                    />
                    <UploadCloud className="w-10 h-10 text-brand-400 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                    <p className="text-white font-medium mb-1">Click or drag images to upload</p>
                    <p className="text-xs text-gray-500">PNG, JPG, up to 10MB</p>
                  </div>
                  
                  {images.length > 0 && (
                    <div className="flex gap-4 overflow-x-auto py-2">
                      {images.map((img, idx) => (
                        <div key={idx} className="w-24 h-24 shrink-0 rounded-xl overflow-hidden border border-white/10">
                          <img src={img} alt={`Upload ${idx}`} className="w-full h-full object-cover" />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </form>
            </div>

            <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-dark-800/50 rounded-b-2xl">
              <button 
                type="button" 
                onClick={() => setShowCompletionModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="completion-form"
                disabled={isCompleting}
                className={`btn-primary bg-gradient-to-r ${isCompleting ? 'from-green-600/50 to-green-700/50 cursor-not-allowed' : 'from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 shadow-green-500/25'}`}
              >
                {isCompleting ? 'Publishing...' : 'Publish & Complete Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CoordinatorDashboard;
