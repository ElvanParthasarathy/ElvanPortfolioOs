import { mockAuth } from './shared-store';

export const getAuth = () => mockAuth;

export class GoogleAuthProvider {
  constructor() {
    this.providerId = 'google.com';
  }
}

export const EmailAuthProvider = {
  credential(email, password) {
    return { email, password, providerId: 'password' };
  }
};

export const onAuthStateChanged = (auth, callback) => {
  return auth.onAuthStateChanged(callback);
};

export const signInAnonymously = (auth) => {
  return auth.signInAnonymously();
};

export const signInWithPopup = (auth, provider) => {
  return auth.signInWithPopup();
};

export const signInWithEmailAndPassword = (auth, email, password) => {
  return auth.signInWithEmailAndPassword(email, password);
};

export const signOut = (auth) => {
  return auth.signOut();
};

export const sendPasswordResetEmail = (auth, email) => {
  console.log("[MockAuth] Password reset email sent to:", email);
  return Promise.resolve();
};

export const createUserWithEmailAndPassword = (auth, email, password) => {
  const newUser = {
    uid: `user_${Math.random().toString(36).substr(2, 9)}`,
    email: email,
    displayName: "",
    photoURL: "https://lh3.googleusercontent.com/a/default-user=s96-c",
    role: "student",
    batch: "",
    department: "",
    section: "",
    providerData: [{ providerId: 'password' }]
  };
  return Promise.resolve({ user: newUser });
};

export const updateProfile = (user, profile) => {
  if (user) {
    user.displayName = profile.displayName || user.displayName;
  }
  return Promise.resolve();
};

export const reauthenticateWithCredential = (user, credential) => {
  console.log("[MockAuth] Reauthenticated user:", user.email);
  return Promise.resolve();
};

export const updatePassword = (user, newPassword) => {
  console.log("[MockAuth] Password updated successfully for:", user.email);
  return Promise.resolve();
};

export const unlink = (user, providerId) => {
  if (user && user.providerData) {
    user.providerData = user.providerData.filter(p => p.providerId !== providerId);
  }
  console.log(`[MockAuth] Unlinked ${providerId} from user:`, user.email);
  return Promise.resolve();
};

export const linkWithPopup = (user, provider) => {
  if (user && user.providerData) {
    const providerId = provider.providerId || 'google.com';
    if (!user.providerData.some(p => p.providerId === providerId)) {
      user.providerData.push({ providerId });
    }
  }
  console.log(`[MockAuth] Linked provider to user:`, user.email);
  return Promise.resolve();
};

export const deleteUser = (user) => {
  console.log("[MockAuth] Deleted user account:", user.email);
  return mockAuth.signOut();
};
