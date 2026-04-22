import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Layout/Navbar';
import DiscoveryFeed from './pages/user/DiscoveryFeed';
import StudentProfile from './pages/user/StudentProfile';
import Leaderboards from './pages/user/Leaderboards';
import AdminDashboard from './pages/admin/AdminDashboard';
import CoordinatorDashboard from './pages/coordinator/CoordinatorDashboard';
import { Sparkles, ShieldCheck, User, Loader } from 'lucide-react';
import Logo from './components/Layout/Logo';
import './index.css';

// FIREBASE IMPORTS
import { auth, db } from './firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { loginWithPasskey, fetchNameFromRecentRegistrations } from './services/backend';
import { useAuth } from './context/AuthContext';

const LoginPage = ({ onLogin }) => {
  const [activeTab, setActiveTab] = useState('student');
  const [isRegistering, setIsRegistering] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [passkeyInput, setPasskeyInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Step 2: Complete Profile
  const [authStep, setAuthStep] = useState('auth'); // 'auth' or 'complete_profile'
  const [pendingUser, setPendingUser] = useState(null);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState(false);
  const [foundRegistration, setFoundRegistration] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const attemptRole = activeTab === 'student' ? 'user' : 'coordinator';

    try {
      if (activeTab === 'coordinator') {
        if (!passkeyInput) {
          setErrorMsg('Please enter a valid Event Passkey.');
          return;
        }
        
        const result = await loginWithPasskey(passkeyInput);
        if (result.success) {
          // Store passkey identity instead of Firebase User
          onLogin('coordinator', { uid: result.eventId, isPasskey: true, passkey: passkeyInput });
        } else {
          setErrorMsg(result.error);
        }
        return;
      }

      if (isRegistering) {
        // Prevent someone from signing up as the admin email
        if (email.toLowerCase() === 'admin@campushub.com') {
          setErrorMsg('This email is reserved for the Super Admin.');
          return;
        }

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        
        // Save extra user details including role in Firestore
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          name: name,
          email: email,
          role: attemptRole,
          points: 0,
          badges: [],
          eventsCoordinated: 0,
          eventsAttended: 0,
          eventsWon: 0,
          createdAt: new Date()
        });
        
        onLogin(attemptRole, user);
      } else {
        // Signing in
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Strict Admin Check
        if (activeTab === 'admin') {
          if (email.toLowerCase() !== 'admin@campushub.com') {
            setErrorMsg('Only the authorized Admin email can log in here.');
            await signOut(auth);
            return;
          }
          onLogin('admin', user);
          return;
        }
        
        // Fetch role from Firestore
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          const dbRole = data.role;
          
          if (dbRole !== attemptRole) {
            setErrorMsg(`Account exists, but not as a ${attemptRole}. Try logging in under the correct tab.`);
            await signOut(auth);
            return;
          }

          // MANDATORY NAME CHECK FOR STUDENTS
          if (dbRole === 'user' && !data.name) {
            setPendingUser({ ...user, role: dbRole });
            setAuthStep('complete_profile');
            return;
          }

          onLogin(dbRole, user);
        } else {
          // New account or first-time Firestore sync needed
          if (attemptRole === 'user') {
            setPendingUser({ ...user, role: attemptRole });
            setAuthStep('complete_profile');
          } else {
            onLogin(attemptRole, user);
          }
        }
      }
    } catch (error) {
      console.error(error);
      setErrorMsg(error.message.replace('Firebase: ', ''));
    }
  };

  useEffect(() => {
    if (authStep === 'complete_profile' && pendingUser?.email) {
      const detectName = async () => {
        setIsAutoDetecting(true);
        const result = await fetchNameFromRecentRegistrations(pendingUser.email);
        if (result && result.name) {
          setName(result.name);
          if (result.college) setCollege(result.college);
          setFoundRegistration(true);
        }
        setIsAutoDetecting(false);
      };
      detectName();
    }
  }, [authStep, pendingUser]);

  const handleCompleteProfile = async (e) => {
    e.preventDefault();
    if (!name.trim() || !college.trim()) return;
    setIsFinishing(true);

    try {
      await setDoc(doc(db, 'users', pendingUser.uid), {
        uid: pendingUser.uid,
        name: name,
        college: college,
        role: 'user',
        points: 0,
        badges: [],
        eventsCoordinated: 0,
        eventsAttended: 0,
        eventsWon: 0,
        createdAt: new Date()
      }, { merge: true });

      // NEW: Sync name to Firebase Auth DisplayName so it is globally available immediately
      await updateProfile(auth.currentUser, { displayName: name });

      onLogin('user', pendingUser);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsFinishing(false);
    }
  };

  if (authStep === 'complete_profile') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-dark-950">
        <div className="glass-panel p-10 rounded-2xl w-full max-w-md animate-fade-in shadow-2xl relative border border-white/5 overflow-hidden">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-brand-500/10 blur-[50px] rounded-full"></div>
          
          <div className="text-center mb-8 relative z-10">
            <div className="w-16 h-16 bg-brand-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-brand-400" />
            </div>
            <h2 className="text-3xl font-black text-white mb-1 tracking-tight">{name || 'User'}</h2>
            {isAutoDetecting ? (
              <p className="text-sm text-brand-400 animate-pulse">Scanning past registrations...</p>
            ) : foundRegistration ? (
              <p className="text-sm text-green-400 flex items-center justify-center gap-1">
                <Sparkles className="w-4 h-4" /> Found your info from a past registration!
              </p>
            ) : (
              <p className="text-sm text-gray-400">Attendance and leaderboards now use your name. Tell us who you are!</p>
            )}
          </div>

          <form onSubmit={handleCompleteProfile} className="space-y-6 relative z-10">
             <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Full Campus Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Prajwal M"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-500 transition-all font-medium"
                />
             </div>
             <div>
                <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">College / University Name</label>
                <input 
                  type="text" 
                  value={college}
                  onChange={e => setCollege(e.target.value)}
                  placeholder="e.g. RVCE Bangalore"
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-500 transition-all font-medium"
                />
             </div>

             <button 
               type="submit" 
               disabled={isFinishing}
               className="w-full btn-primary bg-gradient-to-r from-brand-500 to-brand-600 py-3 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2"
             >
                {isFinishing ? <Loader className="w-5 h-5 animate-spin" /> : 'Enter Campus Hub'}
             </button>
             
             <p className="text-[0.65rem] text-gray-600 text-center uppercase font-bold tracking-widest mt-6">Secure Identity • Points Powered</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-dark-800 via-dark-900 to-black">
      <div className="glass-panel p-10 rounded-2xl w-full max-w-md animate-slide-up shadow-2xl relative overflow-hidden hidden-scrollbar h-[90vh] overflow-y-auto">
        <div className="absolute top-0 right-0 w-40 h-40 bg-brand-500/20 blur-[50px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-500/20 blur-[50px] rounded-full pointer-events-none"></div>
        
        <div className="text-center mb-6 relative z-10 flex flex-col items-center">
          <Logo size="lg" className="mb-4" />
          
          <div className="mb-2">
            {activeTab !== 'admin' ? (
              <button 
                type="button"
                onClick={() => { setActiveTab('admin'); setIsRegistering(false); }}
                className="text-xs text-gray-500 hover:text-white transition-colors underline underline-offset-4"
              >
                Super Admin Access
              </button>
            ) : (
              <button 
                type="button"
                onClick={() => setActiveTab('student')}
                className="text-xs text-gray-500 hover:text-white transition-colors underline underline-offset-4"
              >
                Return to Student Login
              </button>
            )}
          </div>
          
          <p className="text-gray-400 font-medium mt-2">{isRegistering ? 'Create your account' : 'Welcome back'}</p>
        </div>

        <div className="flex bg-dark-900/50 p-1 rounded-xl mb-6 relative z-10 border border-white/5">
          <button 
            onClick={() => setActiveTab('student')}
            className={`flex-1 flex justify-center items-center gap-2 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'student' ? 'bg-white/10 text-brand-400 shadow-md' : 'text-gray-400 hover:text-white'}`}
          >
            <User className="w-4 h-4" /> Student
          </button>
          <button 
            onClick={() => setActiveTab('coordinator')}
            className={`flex-1 flex justify-center items-center gap-2 py-2 text-sm font-semibold rounded-lg transition-colors ${activeTab === 'coordinator' ? 'bg-white/10 text-purple-400 shadow-md' : 'text-gray-400 hover:text-white'}`}
          >
            <ShieldCheck className="w-4 h-4" /> Coordinator
          </button>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm mb-6 relative z-10">
            {errorMsg}
          </div>
        )}

        <div className="space-y-4 relative z-10">
          <form onSubmit={handleAuth} className="flex flex-col gap-4 animate-fade-in">
            {activeTab === 'coordinator' ? (
              <div>
                <label className="text-xs text-purple-400 font-bold uppercase tracking-wider mb-2 block max-w-sm">Event Passkey</label>
                <input 
                  type="text" 
                  value={passkeyInput}
                  onChange={(e) => setPasskeyInput(e.target.value)}
                  placeholder="e.g. TECH-A4B1" 
                  required
                  className="w-full bg-purple-500/5 border border-purple-500/20 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500 transition-all placeholder:text-purple-300 font-mono tracking-widest uppercase"
                />
              </div>
            ) : (
              <>
                {isRegistering && (
                  <div>
                    <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">
                      Full Name
                    </label>
                    <input 
                      type="text" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Prajwal M" 
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500 transition-all placeholder:text-gray-500"
                    />
                  </div>
                )}
                <div>
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">
                    {activeTab === 'admin' ? 'Admin Secure Email' : 'University Email'}
                  </label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={activeTab === 'admin' ? "admin@campushub.com" : "e.g. yourname@university.edu"} 
                    required
                    className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-${activeTab === 'student' ? 'brand' : 'red'}-500/50 focus:ring-1 focus:ring-${activeTab === 'student' ? 'brand' : 'red'}-500 transition-all placeholder:text-gray-500`}
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Password</label>
                  <input 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="********" 
                    required
                    className={`w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-${activeTab === 'student' ? 'brand' : 'red'}-500/50 focus:ring-1 focus:ring-${activeTab === 'student' ? 'brand' : 'red'}-500 transition-all placeholder:text-gray-500`}
                  />
                </div>
              </>
            )}

            <button type="submit" className={`w-full py-3 mt-2 px-4 text-white rounded-xl font-medium transition-all shadow-lg ${
              activeTab === 'student' 
                ? 'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 hover:shadow-brand-500/25'
                : activeTab === 'admin'
                ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 hover:shadow-red-500/25'
                : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 hover:shadow-purple-500/25'
            }`}>
              {activeTab === 'coordinator' ? 'Access Event Interface' : isRegistering ? 'Create Account' : `Login to Dashboard`}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-400">
            {activeTab !== 'admin' && (
              isRegistering ? (
                <p>Already have an account? <button type="button" onClick={() => setIsRegistering(false)} className="text-white font-medium hover:underline">Log In</button></p>
              ) : (
                <p>Don't have an account? <button type="button" onClick={() => setIsRegistering(true)} className="text-white font-medium hover:underline">Sign Up</button></p>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  const { userRole, loading } = useAuth();

  const handleLogin = (role, user) => {
    // AuthContext will automatically pick up Firebase User changes
    if (role === 'coordinator' && user.isPasskey) {
      localStorage.setItem('coordinatorToken', JSON.stringify(user));
      window.location.reload(); // Hard reload to initialize coordinator context
    }
  };

  const handleLogout = () => {
    signOut(auth).then(() => {
      localStorage.removeItem('userRole');
      localStorage.removeItem('coordinatorToken');
      window.location.href = '/'; // Reset app state
    });
  };

  if (loading) return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center">
       <Loader className="w-10 h-10 text-brand-500 animate-spin" />
    </div>
  );

  return (
    <Router>
      <div className="min-h-screen bg-dark-900 text-white selection:bg-brand-500/30">
        {userRole && <Navbar role={userRole} onLogout={handleLogout} />}
        
        <Routes>
          {!userRole ? (
            <Route path="*" element={<LoginPage onLogin={handleLogin} />} />
          ) : (
            <>
              {userRole === 'user' && (
                <>
                  <Route path="/user" element={<DiscoveryFeed />} />
                  <Route path="/user/profile" element={<StudentProfile />} />
                  <Route path="/user/leaderboards" element={<Leaderboards />} />
                  <Route path="*" element={<Navigate to="/user" replace />} />
                </>
              )}
              {userRole === 'coordinator' && (
                <>
                  <Route path="/coordinator" element={<CoordinatorDashboard />} />
                  <Route path="*" element={<Navigate to="/coordinator" replace />} />
                </>
              )}
              {userRole === 'admin' && (
                <>
                  <Route path="/admin" element={<AdminDashboard />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </>
              )}
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
