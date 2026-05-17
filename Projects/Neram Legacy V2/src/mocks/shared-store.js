import rtdbData from '../../rtdb.json';

const STORAGE_KEY = 'neram_legacy_mock_db';

// Initialize default DB state
const defaultDbState = rtdbData;

// Retrieve dbState from LocalStorage
let dbState = {};
try {
  const stored = localStorage.getItem(STORAGE_KEY);
  let needsPurge = false;
  
  if (stored) {
    dbState = JSON.parse(stored);
    // Scan cached database for any remaining mobile/phone keys
    if (dbState.users) {
      Object.keys(dbState.users).forEach(uid => {
        const u = dbState.users[uid];
        if (u.mobile || u.phone || u.phoneNumber || (u.email && !u.email.includes("xxxx"))) {
          needsPurge = true;
        }
      });
    }
    // Also purge if academic_hierarchy key is missing in the local storage cache
    if (!dbState.academic_hierarchy) {
      needsPurge = true;
    }
  }
  
  if (!stored || needsPurge) {
    console.log("Cached database contained mobile numbers. Purging and loading sanitized database...");
    dbState = { ...rtdbData };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dbState));
  }
} catch (e) {
  dbState = { ...rtdbData };
}

// Guarantee that Jaiprakash's student profile is pre-seeded in dbState.users
if (!dbState.users) dbState.users = {};
dbState.users["o9zVO06rkgOK5XSw8MIIYxGnJpt2"] = {
  uid: "o9zVO06rkgOK5XSw8MIIYxGnJpt2",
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
  photoURL: "https://lh3.googleusercontent.com/a/default-user=s96-c",
  providerData: [{ providerId: 'google.com' }]
};

// Force persist to localStorage
try {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(dbState));
} catch (e) {}

// Function to save dbState
export function saveDbState() {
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
    // Notify exact path, parent paths, and child paths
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

// Helper to read nested paths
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
  return {
    exists: () => current !== undefined && current !== null,
    val: () => (current === undefined ? null : current),
    key: parts[parts.length - 1] || null
  };
}

// Helper to write/set nested paths
export function setSnapshotAtPath(path, value) {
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
    current[parts[parts.length - 1]] = value;
  }
  
  saveDbState();
  pubSub.publish(path);
}

// Helper to update keys at a path
export function updateSnapshotAtPath(path, values) {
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

// --- MOCK AUTHENTICATION ENGINE ---
const AUTH_USER_KEY = 'neram_legacy_auth_user';

let currentUser = null;
try {
  const storedUser = localStorage.getItem(AUTH_USER_KEY);
  if (storedUser) {
    const parsed = JSON.parse(storedUser);
    if (parsed && parsed.uid === "o9zVO06rkgOK5XSw8MIIYxGnJpt2") {
      currentUser = parsed;
    } else {
      localStorage.removeItem(AUTH_USER_KEY);
      currentUser = dbState.users["o9zVO06rkgOK5XSw8MIIYxGnJpt2"] || Object.values(dbState.users)[0];
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    }
  } else {
    // Automatically log in as default local admin (Jaiprakash P - ECE A)
    currentUser = dbState.users["o9zVO06rkgOK5XSw8MIIYxGnJpt2"] || Object.values(dbState.users)[0];
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
  }
} catch (e) {
  currentUser = dbState.users["o9zVO06rkgOK5XSw8MIIYxGnJpt2"] || Object.values(dbState.users)[0];
}

const authListeners = [];

export const mockAuth = {
  get currentUser() {
    return currentUser;
  },
  onAuthStateChanged(callback) {
    authListeners.push(callback);
    // Fire immediately
    callback(currentUser);
    return () => {
      const idx = authListeners.indexOf(callback);
      if (idx !== -1) authListeners.splice(idx, 1);
    };
  },
  signInAnonymously() {
    currentUser = {
      uid: "guest-user-id",
      email: "guest@neram.com",
      displayName: "Guest Student",
      isAnonymous: true
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    authListeners.forEach(cb => cb(currentUser));
    return Promise.resolve({ user: currentUser });
  },
  signInWithPopup() {
    currentUser = dbState.users["o9zVO06rkgOK5XSw8MIIYxGnJpt2"] || Object.values(dbState.users)[0];
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    authListeners.forEach(cb => cb(currentUser));
    return Promise.resolve({ user: currentUser });
  },
  signInWithEmailAndPassword(email, password) {
    currentUser = dbState.users["o9zVO06rkgOK5XSw8MIIYxGnJpt2"] || Object.values(dbState.users)[0];
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    authListeners.forEach(cb => cb(currentUser));
    return Promise.resolve({ user: currentUser });
  },
  signOut() {
    currentUser = null;
    localStorage.removeItem(AUTH_USER_KEY);
    const adminUid = "o9zVO06rkgOK5XSw8MIIYxGnJpt2";
    // Re-log in as local admin so they don't get stuck on login page
    currentUser = dbState.users[adminUid] || Object.values(dbState.users)[0];
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(currentUser));
    authListeners.forEach(cb => cb(currentUser));
    return Promise.resolve();
  }
};
