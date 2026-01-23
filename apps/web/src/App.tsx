import LandingPage from "./pages/landing-page";
import { Route, Routes } from "react-router-dom";
import AuthProvider from "./context/auth-provider.tsx";
import ProtectedRoute from "./components/protected-route.tsx";
import ChatPage from "./pages/chat-page.tsx";
import SignInPage from "./pages/signin-page.tsx";
import SignUpPage from "./pages/signup-page.tsx";
import AboutPage from "./pages/about-page.tsx";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/get-started" element={<SignUpPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/chat"
          element={
            // <ProtectedRoute>
              <ChatPage />
            // </ProtectedRoute>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;
