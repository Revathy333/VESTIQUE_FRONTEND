import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyB0UXF6pXrdwZXMEDCZ4ZXINPPtTBHksw8",
  authDomain: "vestique-7eb09.firebaseapp.com",
  projectId: "vestique-7eb09",
  storageBucket: "vestique-7eb09.firebasestorage.app",
  messagingSenderId: "794679254617",
  appId: "1:794679254617:web:d657be918c8a40346f9b48",
  measurementId: "G-Q9CEL9MFN9",
};

const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

const VAPID_KEY =
  "BP4e6jLo-h1diy9LGodX48YVkPcQOGOyKWCiU3LjxlYRBqdrdZEBkEdaWjshG1GBNG6O6N2HSMLhA644G6bObCE";
  

// Request permission and get FCM token
export const requestNotificationPermission = async () => {
  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      console.log("Notification permission denied");
      return null;
    }

    // Register service worker explicitly
    const registration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js"
    );

    const token = await getToken(messaging, {
      serviceWorkerRegistration: registration,
    });

    console.log("FCM Token:", token);
    return token;
  } catch (err) {
    console.error("FCM token error:", err);
    return null;
  }
};
// Listen for foreground messages
export const onForegroundMessage = (callback) => {
  return onMessage(messaging, callback);
};

export { messaging };