// Offline mock stubs for Firebase
// The application now runs fully offline using localStorage

export const auth = {
  currentUser: {
    uid: "offline-user-id",
    displayName: "Jaiprakash Parthasarathy",
    email: "jaiprakashpartha@gmail.com",
    role: "admin",
    photoURL: null
  }
};

export const db = {};         // Bypassed for local updates
export const firestore = {};  // Bypassed for local updates
export const googleProvider = {};

export const loginGuest = () => Promise.resolve({
  user: auth.currentUser
});