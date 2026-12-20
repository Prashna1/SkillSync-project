
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { clearToken, getStudentProfile } from "../services/api";

function AdminDashboard() {
    const navigate = useNavigate();

    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdmin = async () => {
            try {
                const response = await getStudentProfile();

                if (response.success && response.student) {
                    if (response.student.role !== "Admin") {
                        navigate("/dashboard");
                        return;
                    }

                    setAdmin(response.student);
                } else {
                    navigate("/login");
                }
            } catch (error) {
                navigate("/login");
            } finally {
                setLoading(false);
            }
        };

        fetchAdmin();
    }, [navigate]);

    const handleLogout = () => {
        clearToken();
        navigate("/login");
    };

    if (loading) {
        return <h2>Loading Admin Dashboard...</h2>;
    }

    if (!admin) return null;

    return (
        <div className="auth-wrapper">
            <div className="auth-card">

                <h1>Admin Dashboard</h1>

                <p className="auth-subtitle">
                    Welcome, {admin.name}!
                </p>

                <p><strong>Email:</strong> {admin.email}</p>
                <p><strong>Role:</strong> {admin.role}</p>

                <hr />

                <h2>Internship Management</h2>

                <button
                    className="btn btn-primary btn-full"
                    onClick={() => navigate("/admin/internships")}
                >
                    Manage Internships
                </button>

                <hr />

                <h2>Application Management</h2>

                <p className="auth-subtitle">
                    View student applications and manage their status.
                </p>

                <button
                    className="btn btn-primary btn-full"
                    onClick={() => navigate("/admin/applications")}
                >
                    Manage Applications
                </button>

                <hr />

                <button
                    className="btn btn-full"
                    onClick={handleLogout}
                >
                    Log Out
                </button>

            </div>
        </div>
    );
}

export default AdminDashboard;
