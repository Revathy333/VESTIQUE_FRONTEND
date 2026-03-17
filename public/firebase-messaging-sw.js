// firebase-messaging-sw.js
// Place this file in your React project's PUBLIC folder: public/firebase-messaging-sw.js


importScripts("https://www.gstatic.com/firebasejs/12.10.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/12.10.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyB0UXF6pXrdwZXMEDCZ4ZXINPPtTBHksw8",
  authDomain: "vestique-7eb09.firebaseapp.com",
  projectId: "vestique-7eb09",
  storageBucket: "vestique-7eb09.firebasestorage.app",
  messagingSenderId: "794679254617",
  appId: "1:794679254617:web:d657be918c8a40346f9b48",
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log("Background message received:", payload);
  const { title, body, icon } = payload.notification || {};
  self.registration.showNotification(title || "Vestique", {
    body: body || "",
    icon: icon || "/logo.png",
    badge: "/logo.png",
    data: payload.data || {},
  });
});

// Handle notification click — open the app
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.link || "http://localhost:5173";
  event.waitUntil(clients.openWindow(url));
});