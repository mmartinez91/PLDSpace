// Simple event bus for scroll synchronization
const listeners = new Set();

export const scrollStore = {
    subscribe(callback) {
        listeners.add(callback);
        return () => listeners.delete(callback);
    },

    update(progress, label) {
        listeners.forEach(cb => cb(progress, label));
    }
};
