import React, { useState, useEffect } from 'react';
import { ShieldCheck, PlusCircle, CheckCircle, Copy, Calendar as CalendarIcon, Loader, RefreshCw, Trash2, Edit2, Save, X } from 'lucide-react';
import { createEventAsAdmin, fetchAdminEvents, deleteEventAsAdmin, updateEvent } from '../../services/backend';

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState('Technical');
  const [eventType, setEventType] = useState('Individual');
  const [coordinatorUid, setCoordinatorUid] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);
  
  // Inline Edit State
  const [editingId, setEditingId] = useState(null);
  const [newTitle, setNewTitle] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    const data = await fetchAdminEvents();
    setEvents(data);
    setLoading(false);
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setIsCreating(true);
    
    const eventData = {
      title,
      description,
      date,
      category,
      type: eventType,
      coordinatorId: coordinatorUid || 'pending'
    };
    
    const result = await createEventAsAdmin(eventData);

    // If a coordinator was assigned, give them points
    if (result.success && coordinatorUid) {
      const { addPoints, fetchUserByName } = await import('../../services/backend');
      const { db } = await import('../../firebase');
      const { doc, updateDoc, increment } = await import('firebase/firestore');
      
      // Try to resolve name to UID
      const user = await fetchUserByName(coordinatorUid);
      const targetUid = user ? user.id : coordinatorUid;

      await addPoints(targetUid, 'EVENT_COORDINATOR');
      await updateDoc(doc(db, 'users', targetUid), {
        eventsCoordinated: increment(1)
      });
    }
    setIsCreating(false);
    
    if (result.success) {
      setTitle('');
      setDescription('');
      setDate('');
      loadEvents(); // Refresh table
    } else {
      alert("Failed to create event: " + result.error);
    }
  };

  const handleDeleteEvent = async (eventId, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      setLoading(true);
      const result = await deleteEventAsAdmin(eventId);
      if (result.success) {
        loadEvents();
      } else {
        alert("Failed to delete event: " + result.error);
        setLoading(false);
      }
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleUpdateTitle = async (eventId) => {
    if (!newTitle.trim()) return;
    setIsUpdating(true);
    const result = await updateEvent(eventId, { title: newTitle });
    setIsUpdating(false);
    
    if (result.success) {
      setEditingId(null);
      loadEvents();
    } else {
      alert("Update failed: " + result.error);
    }
  };

  return (
    <div className="pt-24 pb-12 px-6 lg:px-12 max-w-7xl mx-auto animate-fade-in text-white">
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-400 to-amber-300 mb-2 flex items-center gap-3">
            <ShieldCheck className="w-10 h-10 text-red-500" /> Super Admin Portal
          </h1>
          <p className="text-gray-400">Centrally issue events and generate Passkeys for Coordinators.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Create Event Form */}
        <div className="lg:col-span-1 glass-panel p-6 rounded-2xl h-fit border border-white/10">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-brand-400" /> Dispatch New Event
          </h2>
          <form onSubmit={handleCreateEvent} className="flex flex-col gap-4">
            <div>
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Event Title</label>
              <input type="text" required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Winter Hackathon" className="w-full bg-dark-900/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-red-500 transition-colors" />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Event Date</label>
              <input type="text" required value={date} onChange={e=>setDate(e.target.value)} placeholder="e.g. October 20, 2026" className="w-full bg-dark-900/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-red-500 transition-colors" />
            </div>
            <div>
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Event Category</label>
              <select value={category} onChange={e=>setCategory(e.target.value)} className="w-full bg-dark-900/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-red-500 transition-colors">
                <option>Technical</option>
                <option>Cultural</option>
                <option>Sports</option>
                <option>Workshop</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Format Type</label>
              <div className="flex bg-dark-900/50 p-1 rounded-xl border border-white/5">
                <button type="button" onClick={() => setEventType('Individual')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${eventType === 'Individual' ? 'bg-red-500/20 text-red-300' : 'text-gray-400 hover:text-white'}`}>Individual</button>
                <button type="button" onClick={() => setEventType('Group')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${eventType === 'Group' ? 'bg-red-500/20 text-red-300' : 'text-gray-400 hover:text-white'}`}>Group (Team)</button>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-2 block">Assign Coordinator Name (Optional)</label>
              <input type="text" value={coordinatorUid} onChange={e=>setCoordinatorUid(e.target.value)} placeholder="e.g. Prajwal M (Student Name)" className="w-full bg-dark-900/50 border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:border-red-500 transition-colors font-mono text-xs" />
              <p className="text-[0.6rem] text-gray-500 mt-1 italic">Assigning a coordinator by name awards them 30pts instantly.</p>
            </div>
            <button type="submit" disabled={isCreating} className={`w-full py-3 mt-2 px-4 rounded-xl font-medium transition-all shadow-lg flex items-center justify-center gap-2 ${isCreating ? 'bg-red-600/50 cursor-not-allowed' : 'bg-red-500 hover:bg-red-600 shadow-red-500/25'}`}>
              {isCreating ? <Loader className="w-5 h-5 animate-spin"/> : 'Generate Event & Passkey'}
            </button>
          </form>
        </div>

        {/* Issued Passkeys Table */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-white/10 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-purple-400" /> Active Dispatches
            </h2>
            <button onClick={loadEvents} className="text-gray-400 hover:text-white transition-colors p-2 bg-white/5 rounded-lg border border-white/10">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="pb-3 font-medium">Event Name & Type</th>
                  <th className="pb-3 font-medium text-center">Registrations</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium text-right">Coordinator Passkey</th>
                  <th className="pb-3 font-medium text-right px-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="5" className="py-8 text-center text-gray-500"><Loader className="w-6 h-6 animate-spin mx-auto mb-2" />Loading...</td></tr>
                ) : events.length === 0 ? (
                  <tr><td colSpan="5" className="py-8 text-center text-gray-500">No events dispatched yet.</td></tr>
                ) : (
                  events.map(event => (
                    <tr key={event.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="py-4">
                        {editingId === event.id ? (
                          <div className="flex items-center gap-2">
                             <input 
                               type="text" 
                               value={newTitle}
                               onChange={(e) => setNewTitle(e.target.value)}
                               className="bg-white/5 border border-brand-500/50 rounded-lg py-1 px-3 text-white focus:outline-none w-full text-sm font-bold"
                               autoFocus
                             />
                             <button onClick={() => handleUpdateTitle(event.id)} className="p-1.5 text-green-400 hover:bg-green-500/10 rounded">
                               {isUpdating ? <Loader className="w-3 h-3 animate-spin"/> : <Save className="w-4 h-4" />}
                             </button>
                             <button onClick={() => setEditingId(null)} className="p-1.5 text-gray-400 hover:bg-white/5 rounded">
                               <X className="w-4 h-4" />
                             </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-3 group">
                             <div>
                                <p className="font-semibold text-white">{event.title}</p>
                                <p className="text-xs text-gray-400">{event.type} • {event.date}</p>
                             </div>
                             <button 
                               onClick={() => {
                                 setEditingId(event.id);
                                 setNewTitle(event.title);
                               }}
                               className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 text-gray-500 hover:text-white"
                             >
                                <Edit2 className="w-3 h-3" />
                             </button>
                          </div>
                        )}
                      </td>
                      <td className="py-4 text-center text-brand-400 font-bold text-lg">{event.registrationsCount || 0}</td>
                      <td className="py-4">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${event.status === 'Active' ? 'bg-green-500/20 text-green-300' : 'bg-gray-500/20 text-gray-300'}`}>
                          {event.status}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <div className="inline-flex items-center bg-dark-900 border border-white/10 rounded-lg p-1">
                          <span className="font-mono text-amber-400 tracking-widest px-3 font-bold">{event.passkey}</span>
                          <button onClick={() => copyToClipboard(event.passkey)} className="p-2 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white">
                            {copiedKey === event.passkey ? <CheckCircle className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                      <td className="py-4 text-right px-4">
                        <button 
                          onClick={() => handleDeleteEvent(event.id, event.title)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete Event"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
