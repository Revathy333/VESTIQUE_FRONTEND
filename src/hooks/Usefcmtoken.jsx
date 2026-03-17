// useFCMToken.js
// Place in: src/hooks/useFCMToken.js

import { useEffect } from "react";
import { requestNotificationPermission, onForegroundMessage } from "../Firebase";
import { toast } from "react-toastify";
import api from "../services/api"; // your axios instance

const useFCMToken = () => {
  useEffect(() => {
    const setup = async () => {
      const token = localStorage.getItem("accessToken");
      if (!token) return; // not logged in

      const fcmToken = await requestNotificationPermission();
      if (!fcmToken) return;

      // Save token to backend
      try {
        await api.post("/notifications/save-token/", { fcm_token: fcmToken });
        console.log("FCM token saved to backend");
      } catch (err) {
        console.error("Failed to save FCM token:", err);
      }
    };

    setup();

    // Listen for foreground notifications — show as toast
    const unsubscribe = onForegroundMessage((payload) => {
      const { title, body } = payload.notification || {};
      toast.info(`🔔 ${title}: ${body}`, { autoClose: 5000 });
    });

    return () => unsubscribe?.();
  }, []);
};

export default useFCMToken;