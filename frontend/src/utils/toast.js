// Lightweight event-driven Toast Notification manager

const listeners = new Set();
let toastIdCounter = 1;

export function showToast(message, type = "info", duration = 3800) {
  const id = toastIdCounter++;
  const toast = { id, message, type, duration };
  listeners.forEach((listener) => listener(toast));
  return id;
}

export function subscribeToToasts(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}
