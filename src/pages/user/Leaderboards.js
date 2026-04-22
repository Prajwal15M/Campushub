import React, { useState, useEffect } from 'react';
import { Trophy, Image as ImageIcon, CheckCircle, Calendar, Loader, Zap, Star } from 'lucide-react';
import { fetchCompletedEvents, fetchUserLeaderboard } from '../../services/backend';

const Leaderboards = () => {
  const [activeTab, setActiveTab] = useState('global'); // 'global' or 'hall-of-fame'
  const [hallOfFame, setHallOfFame] = useState([]);
  const [globalRankings, setGlobalRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const [events, users] = await Promise.all([
        fetchCompletedEvents(),
        fetchUserLeaderboard()
      ]);
      setHallOfFame(events);
      setGlobalRankings(users);
      setLoading(false);
    };
    loadData();
  }, []);

  return (
    <div className="pt-24 pb-12 px-6 lg:px-12 max-w-7xl mx-auto animate-fade-in relative">
      <div className="absolute top-0 left-0 w-64 h-64 bg-brand-500/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-brand-300 via-white to-amber-300 mb-4 tracking-tight">
          Campus Achievements
        </h1>
        <p className="text-gray-400 font-medium">Celebrate the top performers and memorable event moments from across the campus.</p>
      </div>

      {/* Tab Switcher */}
      <div className="flex items-center justify-center mb-12">
        <div className="bg-dark-900/50 p-1.5 rounded-2xl border border-white/5 flex gap-2">
          <button 
            onClick={() => setActiveTab('global')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'global' ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <Zap className="w-4 h-4" /> Global Rankings
          </button>
          <button 
            onClick={() => setActiveTab('hall-of-fame')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'hall-of-fame' ? 'bg-brand-500 text-white shadow-lg' : 'text-gray-400 hover:text-white'}`}
          >
            <Trophy className="w-4 h-4" /> Hall of Fame
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-400">
          <Loader className="w-12 h-12 mx-auto mb-4 opacity-50 animate-spin text-brand-500" />
          <p className="font-medium">Updating leaderboards...</p>
        </div>
      ) : activeTab === 'global' ? (
        /* GLOBAL USER LEADERBOARD */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-up">
          
          {/* Top 3 Spotlight */}
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {globalRankings.slice(0, 3).map((user, index) => (
              <div key={user.id} className={`glass-panel p-8 rounded-3xl border border-white/10 text-center relative overflow-hidden group ${index === 0 ? 'order-first md:order-none scale-105 border-amber-500/30' : ''}`}>
                {index === 0 && <div className="absolute top-4 right-4"><Trophy className="w-8 h-8 text-amber-500 animate-bounce" /></div>}
                <div className={`w-20 h-20 mx-auto mb-4 rounded-full p-1 bg-gradient-to-tr ${index === 0 ? 'from-amber-400 to-yellow-600' : index === 1 ? 'from-gray-300 to-gray-500' : 'from-amber-700 to-amber-900'}`}>
                   <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user.name}`} alt={user.name} className="w-full h-full rounded-full bg-dark-900 object-cover" />
                </div>
                <h3 className="text-xl font-bold text-white mb-1">{user.name}</h3>
                <p className="text-xs text-gray-500 uppercase font-bold mb-4">{user.college || 'University'}</p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span className="text-lg font-black text-amber-500">{user.points?.toLocaleString() || 0}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Table for Ranings 4+ */}
          <div className="lg:col-span-12 glass-panel rounded-3xl border border-white/10 overflow-hidden">
             <table className="w-full text-left">
               <thead className="bg-white/5">
                 <tr className="text-[0.65rem] text-gray-400 font-bold uppercase tracking-widest">
                   <th className="px-6 py-4">Rank</th>
                   <th className="px-6 py-4">Student Name</th>
                   <th className="px-6 py-4">College</th>
                   <th className="px-6 py-4">Events</th>
                   <th className="px-6 py-4 text-right">Points</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-white/5">
                 {globalRankings.map((user, index) => (
                   <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                     <td className="px-6 py-5 font-bold text-gray-500">#{index + 1}</td>
                     <td className="px-6 py-5">
                       <div className="flex items-center gap-3">
                         <div className="w-8 h-8 rounded-full bg-dark-800 border border-white/10 overflow-hidden">
                           <img src={`https://api.dicebear.com/7.x/notionists/svg?seed=${user.name}`} alt="" />
                         </div>
                         <span className="font-bold text-white group-hover:text-brand-400 transition-colors">{user.name}</span>
                       </div>
                     </td>
                     <td className="px-6 py-5 text-gray-400 text-sm">{user.college || 'N/A'}</td>
                     <td className="px-6 py-5">
                        <div className="flex gap-2">
                           {user.eventsWon > 0 && <span title="Events Won" className="w-6 h-6 flex items-center justify-center bg-amber-500/10 text-amber-500 text-[0.6rem] font-bold rounded-lg border border-amber-500/20">{user.eventsWon}🏆</span>}
                           {user.eventsAttended > 0 && <span title="Events Attended" className="w-6 h-6 flex items-center justify-center bg-blue-500/10 text-blue-500 text-[0.6rem] font-bold rounded-lg border border-blue-500/20">{user.eventsAttended}🎟️</span>}
                        </div>
                     </td>
                     <td className="px-6 py-5 text-right font-black text-amber-500 group-hover:scale-110 transition-transform">{user.points?.toLocaleString() || 0}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        </div>
      ) : (
        /* HALL OF FAME (Event Winners) */
        <div className="flex flex-col gap-12 animate-fade-in">
          {hallOfFame.length === 0 ? (
            <div className="py-20 text-center text-gray-400 glass-panel rounded-3xl ">
              <Trophy className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <h3 className="text-xl font-medium text-white mb-2">The Hall of Fame is empty</h3>
              <p>Completed events will appear here once coordinators assign winners!</p>
            </div>
          ) : (
            hallOfFame.map((event) => (
              <div key={event.id} className="glass-panel p-8 rounded-3xl border border-white/10 relative overflow-hidden group">
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-500/5 rounded-full blur-[100px] pointer-events-none"></div>

                <div className="flex flex-col lg:flex-row gap-8 relative z-10">
                  <div className="lg:w-1/3 flex flex-col gap-6">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="badge bg-green-500/20 text-green-300 border border-green-500/50 flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Hall of Fame
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1 font-bold">
                          <Calendar className="w-3 h-3" /> {event.date}
                        </span>
                      </div>
                      <h2 className="text-2xl font-black text-white mb-1 group-hover:text-brand-400 transition-colors uppercase tracking-tight">{event.title}</h2>
                    </div>

                    <div className="bg-dark-900/50 p-6 rounded-2xl border border-white/5 shadow-inner backdrop-blur-sm">
                      <h3 className="text-[0.65rem] font-black text-gray-500 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-500" /> Winners Circle
                      </h3>
                      
                      <div className="flex flex-col gap-5">
                        {['first', 'second', 'third'].map((pos, i) => (
                          <div key={pos} className="flex items-center justify-between group/win">
                            <div className="flex items-center gap-4">
                              <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shadow-lg ${i === 0 ? 'bg-amber-500 text-dark-900' : i === 1 ? 'bg-gray-400 text-dark-900' : 'bg-amber-800 text-white'}`}>
                                {i + 1}
                              </div>
                              <span className="font-bold text-gray-200 group-hover/win:text-white group-hover/win:translate-x-1 transition-all">{event.winners?.[pos] || 'TBD'}</span>
                            </div>
                            <span className={`text-[0.6rem] font-black uppercase px-2 py-1 rounded border ${i === 0 ? 'text-amber-500 border-amber-500/20 bg-amber-500/10' : 'text-gray-400 border-gray-400/20 bg-gray-400/10'}`}>
                              {i === 0 ? 'Gold' : i === 1 ? 'Silver' : 'Bronze'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="lg:w-2/3">
                    {event.images && event.images.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 h-full">
                        {event.images.map((img, idx) => (
                          <div key={idx} className={`rounded-2xl overflow-hidden border border-white/10 group-hover:border-white/20 transition-all ${idx === 0 ? 'col-span-2 row-span-2' : ''}`}>
                            <img src={img} alt="" className="w-full h-full object-cover hover:scale-110 transition-transform duration-1000" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="w-full h-full min-h-[250px] border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-gray-500 bg-white/[0.02]">
                        <ImageIcon className="w-12 h-12 mb-2 opacity-10" />
                        <p className="text-xs font-bold uppercase tracking-widest opacity-30">No frames available</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default Leaderboards;
