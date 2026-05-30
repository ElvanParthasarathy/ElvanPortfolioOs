import { 
  getSnapshotAtPath, 
  setSnapshotAtPath, 
  updateSnapshotAtPath, 
  pubSub 
} from './shared-store';

export const getDatabase = () => ({ name: '[MockRealtimeDatabase]' });

export function ref(db, path = '') {
  return { path };
}

export function onValue(dbRef, callback) {
  const path = dbRef.path;
  // Trigger callback immediately with current snapshot
  callback(getSnapshotAtPath(path));
  // Subscribe to changes at the path
  return pubSub.subscribe(path, callback);
}

export function get(dbRef) {
  const path = dbRef.path;
  return Promise.resolve(getSnapshotAtPath(path));
}

export function set(dbRef, value) {
  const path = dbRef.path;
  setSnapshotAtPath(path, value);
  return Promise.resolve();
}

export function update(dbRef, values) {
  const path = dbRef.path;
  updateSnapshotAtPath(path, values);
  return Promise.resolve();
}

export function remove(dbRef) {
  const path = dbRef.path;
  setSnapshotAtPath(path, null);
  return Promise.resolve();
}

export function serverTimestamp() {
  return new Date().toISOString();
}
