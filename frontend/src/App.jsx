
import "./App.css";
import { Routes, Route } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";

// Pages
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ProfilePage from "./pages/ProfilePage";
import DashboardPage from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import AdminInternships from "./pages/AdminInternships";
import AdminApplications from "./pages/AdminApplications";
import InternshipsPage from "./pages/InternshipsPage";
import InternshipDetailsPage from "./pages/InternshipDetailsPage";
import MyApplications from "./pages/MyApplications";
import MySavedInternships from "./pages/MySavedInternships";
import TermsPage from "./pages/TermsPage";

function App() {
  return (
    <>
      <Navbar />

      <main>
        <Routes>
          {/* Home */}
          <Route
            path="/"
            element={
              <>
                <Hero />
                <Stats />
              </>
            }
          />

          {/* Authentication */}
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Student Pages */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route
            path="/my-applications"
            element={<MyApplications />}
          />

          <Route
            path="/my-saved-internships"
            element={<MySavedInternships />}
          />

          {/* Internship Pages */}
          <Route path="/internships" element={<InternshipsPage />} />
          <Route
            path="/internships/:id"
            element={<InternshipDetailsPage />}
          />

          {/* Admin Pages */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route
            path="/admin/internships"
            element={<AdminInternships />}
          />
          <Route
            path="/admin/applications"
            element={<AdminApplications />}
          />

          {/* Other Pages */}
          <Route path="/terms" element={<TermsPage />} />

          {/* 404 */}
          <Route
            path="*"
            element={
              <div style={{ textAlign: "center", padding: "60px" }}>
                <h1>404 - Page Not Found</h1>
                <p>The page you are looking for does not exist.</p>
              </div>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;
