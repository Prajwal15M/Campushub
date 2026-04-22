import React, { useState } from 'react';
import { UploadCloud, Rocket, LayoutTemplate, X } from 'lucide-react';
import { publishEvent } from '../../services/backend';

const RegistrationBuilder = ({ event, onPublish, onCancel }) => {
  const [description, setDescription] = useState(event.description || '');
  const [rules, setRules] = useState(event.rules || '');
  
  const [bannerImage, setBannerImage] = useState(event.image || null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [teamSizeLimit, setTeamSizeLimit] = useState(event.teamSizeLimit || 4);



  const handleImageUpload = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      // Mock local URL for demonstration. Real app uploads to Firebase Storage
      setBannerImage(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handlePublish = async () => {
    if (!description.trim()) {
      alert("Please provide an event description.");
      return;
    }

    setIsPublishing(true);
    const result = await publishEvent(event.id, description, rules, bannerImage, teamSizeLimit);
    setIsPublishing(false);

    if (result.success) {
      onPublish({ ...event, status: 'Active', description, rules, image: bannerImage, teamSizeLimit });
    } else {
      alert("Failed to publish event: " + result.error);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-10 text-center max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-white mb-2">Build Event Page</h2>
        <p className="text-gray-400">
          {event.status === 'Draft' ? "This event is currently in Draft. Add descriptions and rules before launching it." : "You are editing the event page. Changes will be reflected immediately."}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Event Details Setup */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-brand-400" />
              Event Details
            </h3>

            <div className="space-y-6">
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-2 block">Event Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-dark-900 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-brand-500 h-32 resize-none"
                  placeholder="Detail what this event is about, what participants will do, and why they should join..."
                />
              </div>

              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider font-bold mb-2 block">Rules & Guidelines</label>
                <textarea 
                  value={rules}
                  onChange={(e) => setRules(e.target.value)}
                  className="w-full bg-dark-900 border border-white/10 rounded-xl p-4 text-white focus:outline-none focus:border-brand-500 h-32 resize-none"
                  placeholder="List any rules, prerequisites, or guidelines for the participants..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Event Config & Publish */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-white/10">
            <h3 className="text-lg font-bold text-white mb-4">Event Poster</h3>
            <div className="border-2 border-dashed border-white/20 rounded-xl p-6 text-center bg-dark-900/50 hover:bg-white/5 transition-colors relative group h-48 flex flex-col items-center justify-center overflow-hidden">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              />
              {bannerImage ? (
                <img src={bannerImage} alt="Banner" className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-brand-400 mb-2 group-hover:scale-110 transition-transform" />
                  <p className="text-sm text-gray-300 font-medium">Upload Image</p>
                  <p className="text-xs text-gray-500 mt-1">1920x1080 recommended</p>
                </>
              )}
            </div>
          </div>

          {event.type === 'Group' && (
            <div className="glass-panel p-6 rounded-2xl border border-white/10">
              <h3 className="text-lg font-bold text-white mb-4">Team Config</h3>
              <div>
                <label className="text-xs text-brand-400 uppercase tracking-wider font-bold mb-2 block">Max Members per Team</label>
                <input 
                  type="number" 
                  min="2" max="20"
                  value={teamSizeLimit}
                  onChange={e => setTeamSizeLimit(parseInt(e.target.value) || 4)}
                  className="w-full bg-dark-900 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-brand-500 font-medium"
                />
                <p className="text-xs text-gray-500 mt-2">Registration form will dynamically ask for member names up to this limit.</p>
              </div>
            </div>
          )}

          <div className="glass-panel p-6 rounded-2xl border border-white/10 bg-gradient-to-b from-brand-900/20 to-transparent">
            <h3 className="text-lg font-bold text-white mb-2">Ready to launch?</h3>
            <p className="text-sm text-gray-400 mb-6">Publishing will make this event visible in the Student Discovery Feed immediately.</p>
            
            <div className="flex flex-col gap-3">
              <button 
                onClick={handlePublish}
                disabled={isPublishing}
                className={`w-full py-3 rounded-xl font-medium text-white flex justify-center items-center gap-2 shadow-lg transition-all ${
                  isPublishing 
                  ? 'bg-brand-600/50 cursor-not-allowed' 
                  : 'bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 shadow-brand-500/25'
                }`}
              >
                <Rocket className="w-5 h-5" />
                {isPublishing ? 'Publishing...' : (event.status === 'Draft' ? 'Publish Registration' : 'Save Changes')}
              </button>
              
              {onCancel && (
                <button 
                  onClick={onCancel}
                  className="w-full py-3 rounded-xl font-medium text-gray-400 bg-white/5 hover:bg-white/10 hover:text-white transition-all flex justify-center items-center gap-2"
                >
                  <X className="w-5 h-5" /> Cancel Editing
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RegistrationBuilder;
