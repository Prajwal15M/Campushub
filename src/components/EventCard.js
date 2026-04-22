import React from 'react';
import { Calendar, MapPin, CheckCircle, Tag } from 'lucide-react';

const EventCard = ({ event, onRegister }) => {

  const handleRegister = () => {
    if (onRegister) onRegister(event);
  };

  return (
    <div className="glass-card overflow-hidden group">
      <div className="h-48 w-full bg-dark-700 relative overflow-hidden">
        {/* Placeholder banner */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/20 to-brand-800/80"></div>
        <img 
          src={event.image || `https://source.unsplash.com/random/800x600/?${event.category}`} 
          alt={event.title}
          className="w-full h-full object-cover mix-blend-overlay group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <span className="badge bg-brand-500/20 text-brand-300 border border-brand-500/50 backdrop-blur-md flex items-center gap-1">
            <Tag className="w-3 h-3" /> {event.category}
          </span>
          {event.points > 0 && (
            <span className="badge bg-amber-500/20 text-amber-300 border border-amber-500/50 backdrop-blur-md">
              +{event.points} Points
            </span>
          )}
        </div>
      </div>
      
      <div className="p-5 flex flex-col gap-4">
        <div>
          <h3 className="text-xl font-bold text-white mb-2">{event.title}</h3>
          <p className="text-sm text-gray-400 line-clamp-2">{event.description}</p>
        </div>

        <div className="flex flex-col gap-2 text-sm text-gray-300">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-400" />
            <span>{event.date} • {event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-400" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-brand-400" />
            <span>Organized by: <span className="text-white font-medium">{event.organizer}</span></span>
          </div>
        </div>

        <div className="mt-auto pt-4 border-t border-white/10">
          <button 
            onClick={handleRegister}
            className={'w-full btn-primary'}
          >
            Register Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
