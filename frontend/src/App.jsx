import "./App.css";
import { Routes, Route, useLocation } from "react-router-dom";

// Components
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Stats from "./components/Stats";

// Existing Pages
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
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

// Skill Assessment Pages
import SkillAssessmentPage from "./pages/skillAssessment/SkillAssessmentPage";
import QuizPage from "./pages/skillAssessment/QuizPage";
import QuizResultPage from "./pages/skillAssessment/QuizResultPage";

function App() {
    const location = useLocation();

    const sidebarPages = [
        "/dashboard",
        "/profile",
        "/skill-assessment"
    ];

    const hideNavbar =
        sidebarPages.includes(location.pathname) ||
        location.pathname === "/skill-assessment/result" ||
        location.pathname.startsWith("/skill-assessment/result/");

    return (
        <>
            {!hideNavbar && <Navbar />}

            <main>
                <Routes>

                    {/* HOME PAGE */}
                    <Route
                        path="/"
                        element={
                            <>
                                <Hero />
                                <Stats />
                            </>
                        }
                    />

                    {/* AUTHENTICATION PAGES */}
                    <Route
                        path="/register"
                        element={<RegisterPage />}
                    />

                    <Route
                        path="/login"
                        element={<LoginPage />}
                    />

                    <Route
                        path="/forgot-password"
                        element={<ForgotPasswordPage />}
                    />

                    <Route
                        path="/reset-password"
                        element={<ResetPasswordPage />}
                    />

                    {/* STUDENT PAGES */}
                    <Route
                        path="/profile"
                        element={<ProfilePage />}
                    />

                    <Route
                        path="/dashboard"
                        element={<DashboardPage />}
                    />

                    <Route
                        path="/my-applications"
                        element={<MyApplications />}
                    />

                    <Route
                        path="/my-saved-internships"
                        element={<MySavedInternships />}
                    />

                    {/* SKILL ASSESSMENT PAGES */}
                    <Route
                        path="/skill-assessment"
                        element={<SkillAssessmentPage />}
                    />

                    <Route
                        path="/skill-assessment/quiz"
                        element={<QuizPage />}
                    />

                    <Route
                        path="/skill-assessment/result"
                        element={<QuizResultPage />}
                    />

                    <Route
                        path="/skill-assessment/result/:attemptId"
                        element={<QuizResultPage />}
                    />

                    {/* INTERNSHIP PAGES */}
                    <Route
                        path="/internships"
                        element={<InternshipsPage />}
                    />

                    <Route
                        path="/internships/:id"
                        element={<InternshipDetailsPage />}
                    />

                    {/* ADMIN PAGES */}
                    <Route
                        path="/admin"
                        element={<AdminDashboard />}
                    />

                    <Route
                        path="/admin/internships"
                        element={<AdminInternships />}
                    />

                    <Route
                        path="/admin/applications"
                        element={<AdminApplications />}
                    />

                    {/* OTHER PAGES */}
                    <Route
                        path="/terms"
                        element={<TermsPage />}
                    />

                    {/* 404 PAGE */}
                    <Route
                        path="*"
                        element={
                            <div
                                style={{
                                    textAlign: "center",
                                    padding: "60px"
                                }}
                            >
                                <h1>404 - Page Not Found</h1>

                                <p>
                                    The page you are looking for
                                    does not exist.
                                </p>
                            </div>
                        }
                    />

                </Routes>
            </main>
        </>
    );
}

export default App;