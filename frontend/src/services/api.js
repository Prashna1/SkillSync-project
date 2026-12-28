
const API_BASE_URL = "http://localhost:5000/api/students";
const INTERNSHIP_API_URL = "http://localhost:5000/api/internships";
const APPLICATION_API_URL = "http://localhost:5000/api/applications";
const SAVED_INTERNSHIP_API_URL = "http://localhost:5000/api/saved-internships";
const QUIZ_API_URL = "http://localhost:5000/api/quiz";

const TOKEN_KEY = "skillsync_token";

// ========================================
// AUTHENTICATION TOKEN FUNCTIONS
// ========================================

export function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
}

// ========================================
// COMMON API REQUEST FUNCTION
// ========================================

async function apiRequest(endpoint, options = {}) {
    const token = getToken();

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

// ========================================
// STUDENT REGISTRATION
// ========================================

export async function registerStudent(studentData) {
    const formData = new FormData();

    formData.append("name", studentData.name);
    formData.append("email", studentData.email);
    formData.append("password", studentData.password);

    if (studentData.profile_picture) {
        formData.append("profile_picture", studentData.profile_picture);
    }

    const response = await fetch(`${API_BASE_URL}/register`, {
        method: "POST",
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
    }

    return data;
}

// ========================================
// STUDENT LOGIN
// ========================================

export async function loginStudent(loginData) {
    const data = await apiRequest("/login", {
        method: "POST",
        body: JSON.stringify(loginData)
    });

    if (data.token) {
        saveToken(data.token);
    }

    return data;
}

// ========================================
// GET STUDENT PROFILE
// ========================================

export async function getStudentProfile() {
    return apiRequest("/profile", {
        method: "GET"
    });
}

// ========================================
// UPDATE STUDENT PROFILE
// ========================================

export async function updateStudentProfile(profileData) {
    const formData = new FormData();

    formData.append("name", profileData.name);
    formData.append("email", profileData.email);

    if (profileData.profile_picture) {
        formData.append("profile_picture", profileData.profile_picture);
    }

    const token = getToken();

    const response = await fetch(`${API_BASE_URL}/profile`, {
        method: "PUT",
        headers: {
            ...(token && { Authorization: `Bearer ${token}` })
        },
        body: formData
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Profile update failed.");
    }

    return data;
}

// ========================================
// DELETE STUDENT ACCOUNT
// ========================================

export async function deleteStudentAccount() {
    return apiRequest("/profile", {
        method: "DELETE"
    });
}

// ========================================
// LOGOUT
// ========================================

export function logoutStudent() {
    clearToken();
}

// ========================================
// INTERNSHIP API REQUEST FUNCTION
// ========================================

async function internshipRequest(endpoint, options = {}) {
    const token = getToken();

    const response = await fetch(`${INTERNSHIP_API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Internship request failed.");
    }

    return data;
}

// ========================================
// GET ALL INTERNSHIPS
// ========================================

export async function getAllInternships() {
    return internshipRequest("/", {
        method: "GET"
    });
}

// ========================================
// GET SINGLE INTERNSHIP
// ========================================

export async function getInternshipById(id) {
    return internshipRequest(`/${id}`, {
        method: "GET"
    });
}

// ========================================
// CREATE INTERNSHIP (ADMIN)
// ========================================

export async function createInternship(internship) {
    return internshipRequest("/", {
        method: "POST",
        body: JSON.stringify(internship)
    });
}

// ========================================
// UPDATE INTERNSHIP (ADMIN)
// ========================================

export async function updateInternship(id, internship) {
    return internshipRequest(`/${id}`, {
        method: "PUT",
        body: JSON.stringify(internship)
    });
}

// ========================================
// DELETE INTERNSHIP (ADMIN)
// ========================================

export async function deleteInternship(id) {
    return internshipRequest(`/${id}`, {
        method: "DELETE"
    });
}

// ========================================
// APPLICATION API REQUEST FUNCTION
// ========================================

async function applicationRequest(endpoint, options = {}) {
    const token = getToken();

    const response = await fetch(`${APPLICATION_API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Application request failed.");
    }

    return data;
}

// ========================================
// APPLY FOR INTERNSHIP (STUDENT)
// ========================================

export async function applyForInternship(internshipId, coverLetter) {
    return applicationRequest(`/apply/${internshipId}`, {
        method: "POST",
        body: JSON.stringify({
            cover_letter: coverLetter
        })
    });
}

// ========================================
// GET MY APPLICATIONS (STUDENT)
// ========================================

export async function getMyApplications() {
    return applicationRequest("/my-applications", {
        method: "GET"
    });
}

// ========================================
// GET ALL APPLICATIONS (ADMIN)
// ========================================

export async function getAllApplications() {
    return applicationRequest("/all", {
        method: "GET"
    });
}

// ========================================
// UPDATE APPLICATION STATUS (ADMIN)
// ========================================

export async function updateApplicationStatus(applicationId, status) {
    return applicationRequest(`/${applicationId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status })
    });
}

// ========================================
// WITHDRAW APPLICATION (STUDENT)
// ========================================

export async function withdrawApplication(applicationId) {
    return applicationRequest(`/${applicationId}/withdraw`, {
        method: "DELETE"
    });
}

// ========================================
// SAVED INTERNSHIP API REQUEST FUNCTION
// ========================================

async function savedInternshipRequest(endpoint, options = {}) {
    const token = getToken();

    const response = await fetch(`${SAVED_INTERNSHIP_API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Saved internship request failed.");
    }

    return data;
}

// ========================================
// SAVE INTERNSHIP (STUDENT)
// ========================================

export async function saveInternship(internshipId) {
    return savedInternshipRequest(`/${internshipId}`, {
        method: "POST"
    });
}

// ========================================
// GET MY SAVED INTERNSHIPS (STUDENT)
// ========================================

export async function getMySavedInternships() {
    return savedInternshipRequest("/", {
        method: "GET"
    });
}

// ========================================
// REMOVE SAVED INTERNSHIP (STUDENT)
// ========================================

export async function removeSavedInternship(internshipId) {
    return savedInternshipRequest(`/${internshipId}`, {
        method: "DELETE"
    });
}

// ========================================
// FORGOT PASSWORD
// ========================================

export async function forgotPassword(email) {
    return apiRequest("/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
    });
}

// ========================================
// RESET PASSWORD
// ========================================

export async function resetPassword(token, password) {
    return apiRequest("/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, password })
    });
}

// ========================================
// SKILL ASSESSMENT API REQUEST FUNCTION
// ========================================

async function quizRequest(endpoint, options = {}) {
    const token = getToken();

    const response = await fetch(`${QUIZ_API_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Skill assessment request failed."
        );
    }

    return data;
}

// ========================================
// GET ASSESSMENT QUESTIONS
// ========================================

export async function getQuizQuestions() {
    return quizRequest("/questions", {
        method: "GET"
    });
}

// ========================================
// START ASSESSMENT ATTEMPT
// ========================================

export async function startQuizAttempt() {
    return quizRequest("/start", {
        method: "POST"
    });
}

// ========================================
// SUBMIT ASSESSMENT ANSWERS
// Supports manual and automatic submission
// ========================================

export async function submitQuizAttempt(
    attemptId,
    answers,
    automatic = false
) {
    return quizRequest("/submit", {
        method: "POST",
        body: JSON.stringify({
            attempt_id: attemptId,
            answers,
            automatic
        })
    });
}

// ========================================
// GET SUBMITTED ASSESSMENT RESULT
// ========================================

export async function getQuizResult(attemptId) {
    return quizRequest(`/result/${attemptId}`, {
        method: "GET"
    });
}
