import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc,
  setDoc,
  doc, 
  query, 
  where, 
  updateDoc, 
  serverTimestamp,
  orderBy,
  deleteDoc,
  increment,
  arrayUnion,
  limit,
  collectionGroup
} from 'firebase/firestore';

// --- GAMIFICATION CONSTANTS ---
const POINTS_RULES = {
  EVENT_COORDINATOR: 30,
  EVENT_REGISTER: 5,
  EVENT_ATTEND: 15,
  FIRST_PLACE: 100,
  SECOND_PLACE: 70,
  THIRD_PLACE: 50
};

const BADGE_THRESHOLDS = [
  { id: 'coordinator', label: 'Coordinator', icon: '🎯', condition: (s) => (s.eventsCoordinated || 0) >= 1 },
  { id: 'leader', label: 'Leader', icon: '👑', condition: (s) => (s.eventsCoordinated || 0) >= 3 },
  { id: 'active', label: 'Active Student', icon: '🔥', condition: (s) => (s.eventsAttended || 0) >= 3 },
  { id: 'champion', label: 'Champion', icon: '🏆', condition: (s) => (s.eventsWon || 0) >= 1 },
  { id: 'star', label: 'Campus Star', icon: '⭐', condition: (s) => (s.points || 0) >= 200 }
];

/**
 * Creates a new event in Firestore.
 */
export const createEvent = async (eventData, coordinatorId) => {
  try {
    const docRef = await addDoc(collection(db, 'events'), {
      ...eventData,
      coordinatorId,
      status: 'Active',
      registrationsCount: 0,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error("Error creating event: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * Fetches all Active events for the Student Discovery Feed.
 */
export const fetchActiveEvents = async () => {
  try {
    const q = query(
      collection(db, 'events'), 
      where('status', '==', 'Active'),
      // orderBy timestamp would go here but requires indexing, keeping it simple for Hackathon
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching active events: ", error);
    return [];
  }
};

/**
 * Fetches events specifically owned by a Coordinator.
 */
export const fetchCoordinatorEvents = async (coordinatorId) => {
  try {
    const q = query(
      collection(db, 'events'), 
      where('coordinatorId', '==', coordinatorId)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching coordinator events: ", error);
    return [];
  }
};

/**
 * Gets the specific details of an event.
 */
export const fetchEventDetails = async (eventId) => {
  try {
    const docRef = doc(db, 'events', eventId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error("Error fetching event details: ", error);
    return null;
  }
};

/**
 * Registers a student for an event using dynamic custom form data.
 */
export const registerForEvent = async (eventId, studentId, formData) => {
  try {
    await addDoc(collection(db, `events/${eventId}/participants`), {
      studentId: studentId || 'anonymous',
      email: formData.email || '', 
      fullName: formData.primaryName || '',
      ...formData,
      registeredAt: serverTimestamp()
    });
    
    // Increment Registrations Count
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, { registrationsCount: increment(1) });

    // --- NEW: Add Points for Registration ---
    if (studentId && studentId !== 'anonymous') {
      await addPoints(studentId, 'EVENT_REGISTER');
    }
    
    return { success: true };
  } catch (error) {
    console.error("Error registering for event: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * Fetches the participants/leaderboard for a specific event.
 */
export const fetchEventParticipants = async (eventId) => {
  try {
    const querySnapshot = await getDocs(collection(db, `events/${eventId}/participants`));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching event participants: ", error);
    return [];
  }
};

/**
 * Marks an event as completed, saving the winners and uploaded images.
 */
export const completeEvent = async (eventId, winners, images) => {
  try {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      status: 'Completed',
      winners: winners,
      images: images, // Array of image URLs or base64
      completedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Error completing event: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * Fetches all Completed events for the Student Leaderboards (Hall of Fame).
 */
export const fetchCompletedEvents = async () => {
  try {
    const q = query(
      collection(db, 'events'), 
      where('status', '==', 'Completed')
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching completed events: ", error);
    return [];
  }
};

/**
 * Creates an event centrally as an Admin, generating a Passkey for Coordinators.
 */
export const createEventAsAdmin = async (eventData) => {
  try {
    // Generate a secure 6-character passkey (e.g. HACK-8F2A)
    const passkey = `${eventData.category.substring(0,4).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    
    const docRef = await addDoc(collection(db, 'events'), {
      ...eventData,
      passkey,
      status: 'Draft',
      registrationsCount: 0,
      createdAt: serverTimestamp()
    });
    return { success: true, id: docRef.id, passkey };
  } catch (error) {
    console.error("Error creating event as admin: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * Fetches all active and completed events for the Admin Dashboard to manage.
 */
export const fetchAdminEvents = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'events'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching admin events: ", error);
    return [];
  }
};

/**
 * Logs a Coordinator in via the provided Event Passkey.
 */
export const loginWithPasskey = async (passkey) => {
  try {
    const q = query(
      collection(db, 'events'), 
      where('passkey', '==', passkey.toUpperCase())
    );
    const querySnapshot = await getDocs(q);
    
    if (querySnapshot.empty) {
      return { success: false, error: 'Invalid passkey. Event not found.' };
    }
    
    const docSnap = querySnapshot.docs[0];
    return { success: true, eventId: docSnap.id, eventMatch: docSnap.data() };
  } catch (error) {
    console.error("Error logging in with passkey: ", error);
    return { success: false, error: 'Network error checking passkey.' };
  }
};

/**
 * Publishes an event, transforming it from Draft to Active.
 * Attaches the custom form fields and event banner.
 */
export const publishEvent = async (eventId, description, rules, image, teamSizeLimit = null) => {
  try {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      status: 'Active',
      description: description,
      rules: rules,
      image: image, // Optional banner
      teamSizeLimit: teamSizeLimit, // Optional limit for group events
      publishedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Error publishing event: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * CENTRALIZED POINTS FUNCTION
 * Updates user points and triggers badge check.
 */
export const addPoints = async (userId, actionType, customValue = null) => {
  try {
    const userRef = doc(db, 'users', userId);
    const pointsToAdd = customValue || POINTS_RULES[actionType] || 0;
    
    // Using setDoc with merge: true to avoid "No document to update" error
    await setDoc(userRef, {
      points: increment(pointsToAdd)
    }, { merge: true });

    // Logging transaction (optional but recommended)
    await addDoc(collection(db, `users/${userId}/transactions`), {
      action: actionType,
      points: pointsToAdd,
      timestamp: serverTimestamp()
    });

    // Automatically check for new badges
    await checkAndAssignBadges(userId);
    
    return { success: true };
  } catch (error) {
    console.error("Error adding points: ", error);
    return { success: false };
  }
};

/**
 * BADGE SYSTEM
 * Checks user stats against thresholds and assigns icons.
 */
export const checkAndAssignBadges = async (userId) => {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (!userSnap.exists()) return;
    
    const userData = userSnap.data();
    const currentBadges = userData.badges || [];
    
    const newBadges = [];
    BADGE_THRESHOLDS.forEach(badge => {
      if (!currentBadges.includes(badge.id) && badge.condition(userData)) {
        newBadges.push(badge.id);
      }
    });

    if (newBadges.length > 0) {
      await updateDoc(userRef, {
        badges: arrayUnion(...newBadges)
      });
    }
  } catch (error) {
    console.error("Error checking badges: ", error);
  }
};

/**
 * ATTENDANCE (QR CHECK-IN)
 */
export const markAttendanceViaQR = async (eventId, studentId) => {
  try {
    const eventRef = doc(db, 'events', eventId);
    const userRef = doc(db, 'users', studentId);

    // Check if already marked to avoid double points
    const eventSnap = await getDoc(eventRef);
    if (eventSnap.exists()) {
      const eventData = eventSnap.data();
      if (eventData.attendees && eventData.attendees.includes(studentId)) {
        return { success: true, message: 'Already marked' };
      }
    }

    // Add to attendees list in event
    // Using setDoc with merge for the array initialization
    await setDoc(eventRef, {
      attendees: arrayUnion(studentId)
    }, { merge: true });

    // Update user stats and points
    await setDoc(userRef, {
      eventsAttended: increment(1)
    }, { merge: true });

    const pointRes = await addPoints(studentId, 'EVENT_ATTEND');
    return pointRes;
  } catch (error) {
    console.error("Error marking attendance: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * ASSIGN WINNERS (Admin ONLY)
 */
export const assignEventWinners = async (eventId, winners) => {
  try {
    const eventRef = doc(db, 'events', eventId);
    
    // Update event with winners
    await updateDoc(eventRef, {
      winners: winners,
      status: 'Completed',
      completedAt: serverTimestamp()
    });

    // Distribute points to winners
    const tasks = [];
    if (winners.first) {
      tasks.push(addPoints(winners.first, 'FIRST_PLACE'));
      tasks.push(updateDoc(doc(db, 'users', winners.first), { eventsWon: increment(1) }));
    }
    if (winners.second) {
      tasks.push(addPoints(winners.second, 'SECOND_PLACE'));
      tasks.push(updateDoc(doc(db, 'users', winners.second), { eventsWon: increment(1) }));
    }
    if (winners.third) {
      tasks.push(addPoints(winners.third, 'THIRD_PLACE'));
      tasks.push(updateDoc(doc(db, 'users', winners.third), { eventsWon: increment(1) }));
    }

    await Promise.all(tasks);
    return { success: true };
  } catch (error) {
    console.error("Error assigning winners: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * LEADERBOARD QUERY
 */
export const fetchUserLeaderboard = async () => {
  try {
    const q = query(
      collection(db, 'users'),
      orderBy('points', 'desc'),
      limit(20)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching leaderboard: ", error);
    return [];
  }
};

/**
 * SEARCH USER BY NAME
 * Required for manual attendance when UID is unknown.
 */
export const fetchUserByName = async (name) => {
  try {
    const q = query(
      collection(db, 'users'),
      where('name', '==', name),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error("Error searching user: ", error);
    return null;
  }
};

/**
 * SEARCH USER BY EMAIL
 */
export const fetchUserByEmail = async (email) => {
  try {
    const q = query(
      collection(db, 'users'),
      where('email', '==', email.toLowerCase().trim()),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error("Error searching user: ", error);
    return null;
  }
};

/**
 * FETCH USER PROFILE STATS
 */
export const fetchUserProfile = async (userId) => {
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    return docSnap.exists() ? docSnap.data() : null;
  } catch (error) {
    console.error("Error fetching profile: ", error);
    return null;
  }
};

/**
 * SCAN PAST REGISTRATIONS BY EMAIL
 * Helps auto-fill profile details at login.
 */
export const fetchNameFromRecentRegistrations = async (email) => {
  try {
    const q = query(
      collectionGroup(db, 'participants'),
      where('email', '==', email),
      limit(1)
    );
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const data = querySnapshot.docs[0].data();
      return { 
        name: data.name || data.fullName || '', 
        college: data.college || data.university || '' 
      };
    }
    return null;
  } catch (error) {
    console.error("Error scanning registrations: ", error);
    return null;
  }
};

/**
 * FETCH ALL USER REGISTRATIONS
 * Scans all events to find where this student is a participant.
 * Replaced collectionGroup with event-scanning to avoid Firestore Index requirements.
 */
export const fetchUserRegistrations = async (userId) => {
  if (!userId || userId === 'anonymous') return [];
  try {
    // 1. Fetch all events (Active and Completed)
    const eventsSnap = await getDocs(collection(db, 'events'));
    const allEvents = eventsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
    
    const registrations = [];
    
    // 2. Scan each event's participants for this userId
    // Processing in chunks or parallel to maintain speed
    const scanTasks = allEvents.map(async (event) => {
      const q = query(
        collection(db, `events/${event.id}/participants`),
        where('studentId', '==', userId)
      );
      const qSnap = await getDocs(q);
      
      qSnap.forEach(docSnap => {
        registrations.push({
          id: docSnap.id,
          eventId: event.id,
          eventTitle: event.title,
          eventDate: event.date,
          eventCategory: event.category,
          ...docSnap.data()
        });
      });
    });

    await Promise.all(scanTasks);
    
    // Sort by registration date descending
    return registrations.sort((a,b) => (b.registeredAt?.seconds || 0) - (a.registeredAt?.seconds || 0));
  } catch (error) {
    console.error("Error fetching user registrations: ", error);
    return [];
  }
};

/**
 * UPDATE USER PROFILE DETAILS
 */
export const updateUserProfile = async (userId, data) => {
  try {
    const userRef = doc(db, 'users', userId);
    // Using setDoc with merge: true ensures the doc is created if missing
    await setDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp()
    }, { merge: true });
    return { success: true };
  } catch (error) {
    console.error("Error updating profile: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * UPDATE EVENT DETAILS (ADMIN)
 */
export const updateEvent = async (eventId, data) => {
  try {
    const eventRef = doc(db, 'events', eventId);
    await updateDoc(eventRef, {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error("Error updating event: ", error);
    return { success: false, error: error.message };
  }
};

/**
 * Deletes an event centrally as an Admin.
 */
export const deleteEventAsAdmin = async (eventId) => {
  try {
    await deleteDoc(doc(db, 'events', eventId));
    return { success: true };
  } catch (error) {
    console.error("Error deleting event: ", error);
    return { success: false, error: error.message };
  }
};
