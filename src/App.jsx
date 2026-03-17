import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Register from "./services/components/Register";
import VerifyEmail from "./services/components/VerifyEmail";
import Homepage from "./services/components/HomePage";
import Login from "./services/components/Login";
import Dashboard from "./services/components/Dashboard";
import ProtectedRoute from "./services/components/ProtectedRoute";
import { GoogleOAuthProvider } from "@react-oauth/google";
import ChangePassword from "./services/components/ChangePassword";
import ForgotPassword from "./services/components/ForgotPassword";
import ResetPassword from "./services/components/ResetPassword";
import TwoFactorAuth from "./services/components/TwoFactorAuth";
import TwoFASetup from "./services/components/TwoFASetup";
import AdminPanel from "./services/components/admin/AdminPanel";
import ChatPage from "./services/components/chat/ChatPage";
import AIAssistant from "./services/components/aiService/AIAssistant";
import Feed from "./services/components/feed/Feed";
import LegalPage from "./services/components/LegalPage";
import GeneralReviews from "./services/components/reviews/GeneralReviews";
// import ProfileReviews from "./services/components/reviews/ProfileReviews";
import ProfileGate from "./services/components/ProfileGate";
import WriteReviewGate from "./services/components/reviews/WriteReviewGate";
import MyMentionedReviews from "./services/components/reviews/MyMentionedReviews";
import DesignerProfile from "./services/components/reviews/DesignerProfile";
import DesignersAndTailors from "./services/components/professionals/DesignersAndTailors";
import useFCMToken from "./hooks/useFCMToken";


const GOOGLE_CLIENT_ID =
  "285991177500-quptek5a5aeo0u5m63fc57r035hno52p.apps.googleusercontent.com";

function App() {
  useFCMToken(); 
  return (
    <Router>
      <div className="App">
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
          <Routes>
            <Route path="/reviews" element={<GeneralReviews />} />
            {/* <Route path="/profile/:userId" element={<ProfileReviews />} /> */}
            <Route path="/profile/:userId" element={<DesignerProfile />} />
            <Route path="/profile-gate" element={<ProfileGate />} />
            <Route path="/write-review-gate" element={<WriteReviewGate />} />
            {/* ──────────────────────────────────────────────────── */}
            <Route path="/" element={<Homepage />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-2fa" element={<TwoFactorAuth />} />
            <Route path="/legal" element={<LegalPage />} />
            {/* ── Admin Panel (self-contained auth) ──────────────────── */}
            <Route path="/admin-panel" element={<AdminPanel />} />
            <Route path="/admin-panel/*" element={<AdminPanel />} />
            <Route path="/professionals" element={<DesignersAndTailors />} />
            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            {/* Change Password Route */}
            <Route
              path="/change-password"
              element={
                <ProtectedRoute>
                  <ChangePassword />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feed"
              element={
                <ProtectedRoute>
                  <Feed />
                </ProtectedRoute>
              }
            />
            <Route
              path="/2fa/setup"
              element={
                <ProtectedRoute>
                  <TwoFASetup />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <ProtectedRoute>
                  <ChatPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-mentioned-reviews"
              element={
                <ProtectedRoute>
                  <MyMentionedReviews />
                </ProtectedRoute>
              }
            />
            {/* Catch all - redirect to homepage */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </GoogleOAuthProvider>
        {/* Floating AI Assistant */}
        <AIAssistant />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={true}
          closeOnClick
          pauseOnHover
          theme="dark"
        />
      </div>
    </Router>
  );
}

export default App;
