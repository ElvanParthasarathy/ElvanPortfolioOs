import rtdbData from '../../../rtdb.json';

// Detect if running inside the Admin panel (admin.html or /admin)
export const isAdminPanel = typeof window !== 'undefined' && (
  window.location.pathname.includes('admin') || 
  window.location.href.includes('admin')
);

const STORAGE_KEY = 'neram_legacy_mock_db';
const AUTH_USER_KEY = 'neram_legacy_auth_user';
const LOGGED_OUT_KEY = 'neram_legacy_logged_out';

// --- INITIALIZE OFFLINE DATABASE STATE ---
let dbState = {};
try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    dbState = JSON.parse(stored);
  } else {
    dbState = { ...rtdbData };
    if (!isAdminPanel) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dbState));
    }
  }
  let dbChanged = false;
  // Dynamic cleanup: Ensure deleted Elvan links from rtdb.json are pruned from existing localStorage
  if (dbState?.notes_drive?.files) {
    const toPrune = [
      "-OrXBg6cRqUwSe_FG3uA",
      "-OrYEYNkvEtKN5acoutt",
      "-Orbf61h9myHDuUJOpZ9",
      "-OrbgvaPbgB2XKg8pSUI"
    ];
    toPrune.forEach(k => {
      if (dbState.notes_drive.files[k]) {
        delete dbState.notes_drive.files[k];
        dbChanged = true;
      }
    });
  }
  // Dynamic privacy protection: scrub mobile numbers & date of birth recursively from existing localStorage
  const cleanMobile = (obj) => {
    if (obj && typeof obj === 'object') {
      let changed = false;
      for (const key in obj) {
        if (key === 'mobile' && obj[key] !== "") {
          obj[key] = "";
          changed = true;
        } else if (key === 'dob' || key === 'birthday') {
          delete obj[key];
          changed = true;
        } else if (typeof obj[key] === 'object') {
          changed = cleanMobile(obj[key]) || changed;
        }
      }
      return changed;
    }
    return false;
  };
  // Dynamic privacy protection: mask all email addresses recursively from existing localStorage
  const maskEmailStr = (email) => {
    if (typeof email !== 'string' || !email.includes('@')) return email;
    const [username, domain] = email.split('@');
    if (!username || username.endsWith('xxxx')) return email;
    const showLen = Math.min(username.length, 4);
    const maskedUsername = username.substring(0, showLen) + 'xxxx';
    return `${maskedUsername}@${domain}`;
  };
  const cleanEmails = (obj) => {
    if (obj && typeof obj === 'object') {
      let changed = false;
      for (const key in obj) {
        if (key === 'email' && typeof obj[key] === 'string' && !obj[key].split('@')[0]?.endsWith('xxxx')) {
          obj[key] = maskEmailStr(obj[key]);
          changed = true;
        } else if (typeof obj[key] === 'object') {
          changed = cleanEmails(obj[key]) || changed;
        }
      }
      return changed;
    }
    return false;
  };
  if (cleanMobile(dbState)) {
    dbChanged = true;
  }
  if (cleanEmails(dbState)) {
    dbChanged = true;
  }
  if (dbChanged && !isAdminPanel) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbState));
  }
} catch (e) {
  dbState = { ...rtdbData };
}

// Guarantee that Jaiprakash's student/admin profile is pre-seeded/synchronized in dbState.users
const defaultAdminUid = "o9zVO06rkgOK5XSw8MIIYxGnJpt2";
if (!dbState.users) dbState.users = {};

const freshStudentUser = {
  uid: "student_rep_uid",
  email: "2310xxxx@rmd.ac.in",
  displayName: "Jaiprakash Parthasarathy",
  firstName: "Jaiprakash",
  lastName: "Parthasarathy",
  role: "rep",
  batch: "2023-2027",
  department: "ECE",
  section: "A",
  registerNo: "111523104055",
  dob: "2005-01-01",
  gender: "Male",
  photoURL: "https://lh3.googleusercontent.com/a/ACg8ocIrS5jnkwgLoH1_c-iEXLtEP00nWEFTHzpOZINHrtivuCqlwjxT=s96-c",
  providerData: [{ providerId: 'google.com', photoURL: "https://lh3.googleusercontent.com/a/ACg8ocIrS5jnkwgLoH1_c-iEXLtEP00nWEFTHzpOZINHrtivuCqlwjxT=s96-c" }]
};

const freshAdminUser = {
  uid: defaultAdminUid,
  email: "jaiprakashpartha@gmail.com",
  displayName: "Jaiprakash Parthasarathy",
  firstName: "Jaiprakash",
  lastName: "Parthasarathy",
  role: "super_admin",
  photoURL: "https://lh3.googleusercontent.com/a/ACg8ocJDdE2PdwBiApaZA_cFKIh7DYGvJdaUaMfddD9T-MvcVnPLZlYW=s96-c",
  providerData: [{ providerId: 'google.com', photoURL: "https://lh3.googleusercontent.com/a/ACg8ocJDdE2PdwBiApaZA_cFKIh7DYGvJdaUaMfddD9T-MvcVnPLZlYW=s96-c" }]
};

const freshDefaultUser = isAdminPanel ? freshAdminUser : freshStudentUser;

// Sync active profile in dbState.users
dbState.users[freshDefaultUser.uid] = {
  ...dbState.users[freshDefaultUser.uid],
  ...freshDefaultUser
};

try {
  if (!isAdminPanel) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbState));
    localStorage.setItem(`user_profile_cache_${freshDefaultUser.uid}`, JSON.stringify(freshDefaultUser));
  }
} catch (e) {}


// Function to save dbState to LocalStorage
export function saveDbState() {
  if (isAdminPanel) {
    // Showcase mode: do not persist any mutations to localStorage
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbState));
  } catch (e) {
    console.error("Failed to save local DB state:", e);
  }
}

// --- PubSub Reactive Listener System ---
class PubSub {
  constructor() {
    this.listeners = [];
  }
  subscribe(path, callback) {
    this.listeners.push({ path, callback });
    return () => {
      this.listeners = this.listeners.filter(l => l.callback !== callback);
    };
  }
  publish(changedPath) {
    this.listeners.forEach(({ path, callback }) => {
      if (
        changedPath.startsWith(path) ||
        path.startsWith(changedPath) ||
        path === changedPath
      ) {
        callback(getSnapshotAtPath(path));
      }
    });
  }
}

export const pubSub = new PubSub();

// Helper to recursively generate mock snapshots that support nested .forEach calls
export function createMockSnapshot(key, val) {
  return {
    key: key,
    exists: () => val !== undefined && val !== null,
    val: () => (val === undefined ? null : val),
    forEach: (callback) => {
      if (val && typeof val === 'object') {
        Object.entries(val).forEach(([k, childVal]) => {
          callback(createMockSnapshot(k, childVal));
        });
      }
    }
  };
}

// Helper to read nested paths in JSON database
export function getSnapshotAtPath(path) {
  const parts = path.split('/').filter(Boolean);
  let current = dbState;
  for (const part of parts) {
    if (current && typeof current === 'object') {
      current = current[part];
    } else {
      current = undefined;
      break;
    }
  }
  return createMockSnapshot(parts[parts.length - 1] || null, current);
}

// Helper to write/set nested paths
export function setSnapshotAtPath(path, value) {
  if (path.startsWith(`users/${defaultAdminUid}`) || path.startsWith('users/student_rep_uid')) {
    return;
  }
  const parts = path.split('/').filter(Boolean);
  let current = dbState;
  
  if (parts.length === 0) {
    dbState = value;
  } else {
    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      if (!current[part] || typeof current[part] !== 'object') {
        current[part] = {};
      }
      current = current[part];
    }
    const lastKey = parts[parts.length - 1];
    if (value === null) {
      delete current[lastKey];
    } else {
      current[lastKey] = value;
    }
  }
  
  saveDbState();
  pubSub.publish(path);
}

// Helper to update keys at a path
export function updateSnapshotAtPath(path, values) {
  if (path.startsWith(`users/${defaultAdminUid}`) || path.startsWith('users/student_rep_uid')) {
    return;
  }
  const parts = path.split('/').filter(Boolean);
  
  if (parts.length === 0) {
    Object.keys(values).forEach(key => {
      setSnapshotAtPath(key, values[key]);
    });
    return;
  }
  
  let current = dbState;
  for (let i = 0; i < parts.length - 1; i++) {
    const part = parts[i];
    if (!current[part] || typeof current[part] !== 'object') {
      current[part] = {};
    }
    current = current[part];
  }
  
  const lastPart = parts[parts.length - 1];
  if (!current[lastPart] || typeof current[lastPart] !== 'object') {
    current[lastPart] = {};
  }
  
  Object.keys(values).forEach(key => {
    if (key.includes('/')) {
      setSnapshotAtPath(`${path}/${key}`, values[key]);
    } else {
      current[lastPart][key] = values[key];
    }
  });
  
  saveDbState();
  pubSub.publish(path);
}

// --- MOCK AUTHENTICATION SYSTEM ---
let currentUser = freshDefaultUser;
try {
  localStorage.removeItem(LOGGED_OUT_KEY);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
} catch (e) {}

const authListeners = [];

const triggerAuthChange = () => {
  authListeners.forEach(cb => cb(currentUser));
};

export const mockAuth = {
  get currentUser() {
    return currentUser;
  },
  onAuthStateChanged(callback) {
    authListeners.push(callback);
    // Trigger immediately with current user
    setTimeout(() => callback(currentUser), 0);
    return () => {
      const idx = authListeners.indexOf(callback);
      if (idx !== -1) authListeners.splice(idx, 1);
    };
  }
};

// --- EXPORTED MOCK FIREBASE APIS ---

// 1. firebase/app
export const initializeApp = () => ({ name: '[MockApp]' });

// 2. firebase/auth
export const getAuth = () => mockAuth;

export class GoogleAuthProvider {
  constructor() {
    this.providerId = 'google.com';
  }
}

export class EmailAuthProvider {
  static credential(email, password) {
    return { providerId: 'password', email, password };
  }
}

export const updatePassword = (user, newPassword) => {
  return Promise.resolve();
};

export const reauthenticateWithCredential = (user, credential) => {
  return Promise.resolve();
};

export const reauthenticateWithPopup = (user, provider) => {
  return Promise.resolve();
};

export const linkWithPopup = (user, provider) => {
  return Promise.resolve();
};

export const linkWithCredential = (user, credential) => {
  return Promise.resolve();
};

export const unlink = (user, providerId) => {
  return Promise.resolve();
};

export const deleteUser = (user) => {
  return Promise.resolve();
};

export const signInAnonymously = () => {
  currentUser = {
    uid: "guest_" + Math.random().toString(36).substring(2, 10),
    email: "guest@neram.com",
    displayName: "Guest Student",
    isAnonymous: true,
    photoURL: "https://lh3.googleusercontent.com/a/default-user=s96-c"
  };
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  localStorage.removeItem(LOGGED_OUT_KEY);
  triggerAuthChange();
  return Promise.resolve({ user: currentUser });
};

export const signInWithPopup = () => {
  currentUser = dbState.users[defaultAdminUid];
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  localStorage.removeItem(LOGGED_OUT_KEY);
  triggerAuthChange();
  return Promise.resolve({ user: currentUser });
};

export const signInWithCredential = (auth, credential) => {
  currentUser = dbState.users[defaultAdminUid];
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  localStorage.removeItem(LOGGED_OUT_KEY);
  triggerAuthChange();
  return Promise.resolve({ user: currentUser });
};

export const signInWithEmailAndPassword = (authInstance, email, password) => {
  // Find matching user by email in local database
  let foundUser = Object.values(dbState.users || {}).find(
    u => u && u.email && u.email.toLowerCase() === email.toLowerCase()
  );
  
  if (!foundUser) {
    // If not found, check if it's jaiprakash / admin email or auto-generate profile
    if (email.includes("admin") || email.includes("rep") || email === "2310xxxx@rmd.ac.in") {
      foundUser = dbState.users[defaultAdminUid];
    } else {
      // Create new user record
      const uid = "mock_" + Math.random().toString(36).substring(2, 15);
      foundUser = {
        uid,
        email: email,
        displayName: email.split('@')[0],
        firstName: email.split('@')[0],
        lastName: "",
        role: "student",
        batch: "",
        department: "",
        section: ""
      };
      if (!dbState.users) dbState.users = {};
      dbState.users[uid] = foundUser;
      saveDbState();
    }
  }
  
  currentUser = foundUser;
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  localStorage.removeItem(LOGGED_OUT_KEY);
  triggerAuthChange();
  return Promise.resolve({ user: currentUser });
};

export const createUserWithEmailAndPassword = (authInstance, email, password) => {
  const uid = "mock_" + Math.random().toString(36).substring(2, 15);
  currentUser = {
    uid,
    email,
    displayName: email.split('@')[0],
    firstName: email.split('@')[0],
    lastName: "",
    role: "student",
    batch: "",
    department: "",
    section: ""
  };
  
  if (!dbState.users) dbState.users = {};
  dbState.users[uid] = currentUser;
  saveDbState();
  
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  localStorage.removeItem(LOGGED_OUT_KEY);
  triggerAuthChange();
  
  return Promise.resolve({ user: currentUser });
};

export const updateProfile = (user, profileData) => {
  return Promise.resolve();
};

export const signOut = () => {
  // Completely disabled and dummy - keeps Jaiprakash Parthasarathy logged in
  return Promise.resolve();
};

export const sendPasswordResetEmail = (authInstance, email) => {
  return Promise.resolve();
};

export const onAuthStateChanged = (authInstance, callback) => {
  return mockAuth.onAuthStateChanged(callback);
};

// 3. firebase/database
export const getDatabase = () => ({ name: '[MockRealtimeDatabase]' });

export const ref = (dbInstance, path = '') => {
  return { path };
};

export const onValue = (dbRef, callback) => {
  const path = dbRef.path;
  // Trigger callback immediately
  callback(getSnapshotAtPath(path));
  // Subscribe to subsequent changes
  return pubSub.subscribe(path, callback);
};

export const get = (dbRef) => {
  const path = dbRef.path;
  return Promise.resolve(getSnapshotAtPath(path));
};

export const set = (dbRef, value) => {
  const path = dbRef.path;
  setSnapshotAtPath(path, value);
  return Promise.resolve();
};

export const update = (dbRef, values) => {
  const path = dbRef.path;
  updateSnapshotAtPath(path, values);
  return Promise.resolve();
};

export const remove = (dbRef) => {
  const path = dbRef.path;
  setSnapshotAtPath(path, null);
  return Promise.resolve();
};

export const push = (dbRef) => {
  const newKey = 'mock_' + Math.random().toString(36).substring(2, 15);
  return {
    path: `${dbRef.path}/${newKey}`,
    key: newKey
  };
};

export const serverTimestamp = () => new Date().toISOString();

// 4. firebase/firestore
export const getFirestore = () => ({ name: '[MockFirestore]' });
export const collection = (firestoreInstance, name) => ({ firestoreInstance, name });
export const addDoc = (coll, data) => {
  console.log("Mock Firestore addDoc:", coll, data);
  // Store firestore contact/feedback logs locally
  try {
    if (!isAdminPanel) {
      const feedbackList = JSON.parse(localStorage.getItem('neram_firestore_feedback') || '[]');
      feedbackList.push(data);
      localStorage.setItem('neram_firestore_feedback', JSON.stringify(feedbackList));
    }
  } catch (e) {}
  return Promise.resolve({ id: 'doc_' + Math.random().toString(36).substring(2, 15) });
};

// 5. firebase/storage
export const getStorage = () => ({ name: '[MockStorage]' });

// Query & Filter Exports for Realtime Database
export const query = (dbRef, ...filters) => dbRef;
export const orderByKey = () => ({ name: 'orderByKey' });
export const startAt = (value) => ({ name: 'startAt', value });
export const endAt = (value) => ({ name: 'endAt', value });

