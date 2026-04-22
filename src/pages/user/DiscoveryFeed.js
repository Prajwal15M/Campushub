import React, { useState, useEffect } from 'react';
import EventCard from '../../components/EventCard';
import { Search, Filter, Loader, X, Send } from 'lucide-react';
import { fetchActiveEvents, registerForEvent } from '../../services/backend';
import { useAuth } from '../../context/AuthContext';

const categories = ['All', 'Technical', 'Cultural', 'Workshop', 'Volunteering', 'Sports'];

const DiscoveryFeed = () => {
  const { currentUser } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Registration Modal State
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formData, setFormData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadEvents = async () => {
      const activeEvents = await fetchActiveEvents();
      setEvents(activeEvents);
      setLoading(false);
    };
    loadEvents();
  }, []);

  const filteredEvents = events.filter(event => {
    const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenRegistration = (event) => {
    setSelectedEvent(event);
    setFormData({}); // Reset form
  };

  const submitRegistration = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      alert("Please login first to register.");
      return;
    }
    
    setIsSubmitting(true);
    // Ensure UID and Email are strictly passed from Auth Context if available
    const cleanFormData = {
      ...formData,
      email: formData.email || currentUser.email,
      name: formData.primaryName || currentUser.displayName || ''
    };
    
    const result = await registerForEvent(selectedEvent.id, currentUser.uid, cleanFormData);
    setIsSubmitting(false);

    if (result.success) {
      alert("Successfully registered for " + selectedEvent.title + "!");
      setSelectedEvent(null);
    } else {
      alert("Registration failed: " + result.error);
    }
  };

  return (
    <div className="pt-24 pb-12 px-6 lg:px-12 max-w-7xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-300 to-white mb-2">
            Discover Events
          </h1>
          <p className="text-gray-400">Find workshops, hackathons, and activities to earn Campus Points.</p>
        </div>

        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search events..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-white focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500 transition-all placeholder:text-gray-500"
            />
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex overflow-x-auto gap-3 pb-4 mb-8 custom-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              selectedCategory === cat 
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25' 
                : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center text-gray-400">
          <Loader className="w-12 h-12 mx-auto mb-4 opacity-50 animate-spin" />
          <p>Loading active events...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map(event => (
            <EventCard key={event.id} event={event} onRegister={handleOpenRegistration} />
          ))}
          {filteredEvents.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-400">
              <Filter className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-medium text-white mb-2">No events found</h3>
              <p>Looks like there are no active events yet.</p>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Registration Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <div className="glass-panel w-full max-w-lg rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-6 border-b border-white/10">
              <h2 className="text-2xl font-bold text-white pr-4">Register: {selectedEvent.title}</h2>
              <button onClick={() => setSelectedEvent(null)} className="text-gray-400 hover:text-white transition-colors shrink-0">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              <div className="mb-6 space-y-4">
                {selectedEvent.image && (
                  <img src={selectedEvent.image} alt={selectedEvent.title} className="w-full h-40 object-cover rounded-xl border border-white/10" />
                )}
                {selectedEvent.description && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">About the Event</h4>
                    <p className="text-white text-sm bg-dark-900/50 p-3 rounded-xl border border-white/5">{selectedEvent.description}</p>
                  </div>
                )}
                {selectedEvent.rules && (
                  <div>
                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-1">Rules & Guidelines</h4>
                    <p className="text-white text-sm bg-dark-900/50 p-3 rounded-xl border border-white/5 whitespace-pre-wrap">{selectedEvent.rules}</p>
                  </div>
                )}
              </div>

              <form id="student-reg-form" onSubmit={submitRegistration} className="flex flex-col gap-5 pt-4 border-t border-white/10">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-gray-300">
                      {selectedEvent.type === 'Group' ? 'Team Name' : 'Full Name'} <span className="text-red-400">*</span>
                    </label>
                    <input 
                      type="text" 
                      required
                      value={formData.primaryName || ''}
                      onChange={(e) => setFormData({...formData, primaryName: e.target.value})}
                      className="bg-dark-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all font-medium"
                      placeholder={`Enter ${selectedEvent.type === 'Group' ? 'Team Name' : 'Full Name'}`}
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-bold text-gray-300">
                      Email Address <span className="text-red-400">*</span>
                    </label>
                    <input 
                      type="email" 
                      required
                      value={formData.email || currentUser?.email || ''}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="bg-dark-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all font-medium"
                      placeholder="Enter University Email"
                    />
                  </div>

                  {/* Dynamic Team Member Inputs for Group Events */}
                  {selectedEvent.type === 'Group' && (
                    <div className="space-y-4 pt-4 border-t border-white/10 mt-2">
                      <div className="mb-2">
                        <h4 className="text-white font-bold">Team Members</h4>
                        <p className="text-xs text-gray-400">Please provide the names of your team members. Max {selectedEvent.teamSizeLimit || 4}.</p>
                      </div>
                      
                      {Array.from({ length: selectedEvent.teamSizeLimit || 4 }).map((_, i) => (
                        <div key={`member_${i}`} className="flex flex-col gap-2">
                          <label className="text-sm font-bold text-gray-400">
                            Team Member {i + 1} Name {i === 0 && <span className="text-red-400">*</span>}
                          </label>
                          <input 
                            type="text"
                            required={i === 0} // Only the first member (the leader/submitter) is strictly required to have a name beyond the main form fields? Wait, if they are the leader, Member 1 Name is strictly required. Member 2+ is optional.
                            value={formData[`member_${i}`] || ''}
                            onChange={(e) => setFormData({...formData, [`member_${i}`]: e.target.value})}
                            className="bg-dark-900/50 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-medium text-sm"
                            placeholder={i === 0 ? "Team Leader Name" : `Optional Member ${i + 1} Name`}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </form>
            </div>

            <div className="p-6 border-t border-white/10 flex justify-end gap-3 bg-dark-800/50 rounded-b-2xl">
              <button 
                type="button" 
                onClick={() => setSelectedEvent(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                form="student-reg-form"
                disabled={isSubmitting}
                className={`btn-primary flex items-center gap-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? 'Registering...' : 'Submit Registration'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiscoveryFeed;
