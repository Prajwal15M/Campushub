import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null); // 'user', 'coordinator', 'admin'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check locally cached Passkey session first
    const savedToken = localStorage.getItem('coordinatorToken');
    if (savedToken) {
      try {
        const parsedNode = JSON.parse(savedToken);
        setCurrentUser(parsedNode); // Contains { uid: eventId, passkey: ... }
        setUserRole('coordinator');
        setLoading(false);
        return; // Don't rely on Firebase HTTP auth if passkey auth is present
      } catch (e) {
        console.error("Invalid token", e);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          // Special Case: Master Admin Account 
          if (user.email?.toLowerCase() === 'admin@campushub.com') {
            setUserRole('admin');
            setLoading(false);
            return;
          }

          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setUserRole(userDoc.data().role || 'user');
          } else {
            console.error("User document not found in Firestore!");
            setUserRole('user'); // Default fallback
          }
        } catch (error) {
          console.error("Error fetching user role: ", error);
          setUserRole(null);
        }
      } else {
        // Double check we didn't just log out a coordinator
        if (!localStorage.getItem('coordinatorToken')) {
          setCurrentUser(null);
          setUserRole(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = {
    currentUser,
    userRole,
    setUserRole // Exporting just in case manual override needed before refresh
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
