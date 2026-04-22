import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, User, LayoutDashboard, LogOut, Trophy } from 'lucide-react';
import Logo from './Logo';

const Navbar = ({ role, onLogout }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 h-16 glass-panel z-50 flex items-center justify-between px-6 lg:px-12">
      <div className="flex items-center gap-2">
        <Logo />
      </div>

      <div className="flex items-center gap-6">
        {role === 'user' && (
          <>
            <NavLink 
              to="/user" 
              end
              className={({isActive}) => `flex items-center gap-2 font-medium transition-colors ${isActive ? 'text-brand-400' : 'text-gray-400 hover:text-white'}`}
            >
              <Compass className="w-5 h-5" />
              <span>Discover</span>
            </NavLink>
            <NavLink 
              to="/user/leaderboards" 
              className={({isActive}) => `flex items-center gap-2 font-medium transition-colors ${isActive ? 'text-brand-400' : 'text-gray-400 hover:text-white'}`}
            >
              <Trophy className="w-5 h-5" />
              <span>Leaderboards</span>
            </NavLink>
            <NavLink 
              to="/user/profile" 
              className={({isActive}) => `flex items-center gap-2 font-medium transition-colors ${isActive ? 'text-brand-400' : 'text-gray-400 hover:text-white'}`}
            >
              <User className="w-5 h-5" />
              <span>Profile</span>
            </NavLink>
          </>
        )}
        
        {role === 'coordinator' && (
          <>
            <NavLink 
              to="/coordinator" 
              end
              className={({isActive}) => `flex items-center gap-2 font-medium transition-colors ${isActive ? 'text-purple-400' : 'text-gray-400 hover:text-white'}`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Dashboard</span>
            </NavLink>
          </>
        )}
        
        {role === 'admin' && (
          <NavLink 
            to="/admin" 
            end
            className={({isActive}) => `flex items-center gap-2 font-medium transition-colors ${isActive ? 'text-brand-400' : 'text-gray-400 hover:text-white'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Dashboard</span>
          </NavLink>
        )}

        <div className="h-6 w-px bg-white/20 mx-2"></div>

        <button 
          onClick={onLogout}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
