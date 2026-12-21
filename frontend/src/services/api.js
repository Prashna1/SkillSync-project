
const API_BASE_URL = "http://localhost:5000/api/students";
const INTERNSHIP_API_URL = "http://localhost:5000/api/internships";
const APPLICATION_API_URL = "http://localhost:5000/api/applications";
const SAVED_INTERNSHIP_API_URL = "http://localhost:5000/api/saved-internships";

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
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

// ========================================
// STUDENT REGISTRATION WITH PROFILE PICTURE
// ========================================

export async function registerStudent(studentData) {
  const formData = new FormData();

  formData.append("name", studentData.name);
  formData.append("email", studentData.email);
  formData.append("password", studentData.password);
  formData.append("profile_picture", studentData.profile_picture);

  const response = await fetch(`${API_BASE_URL}/register`, {
    method: "POST",
    body: formData,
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
    body: JSON.stringify(loginData),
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
    method: "GET",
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
      ...options.headers,
    },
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
    method: "GET",
  });
}

// ========================================
// GET SINGLE INTERNSHIP
// ========================================

export async function getInternshipById(id) {
  return internshipRequest(`/${id}`, {
    method: "GET",
  });
}

// ========================================
// CREATE INTERNSHIP (ADMIN)
// ========================================

export async function createInternship(internship) {
  return internshipRequest("/", {
    method: "POST",
    body: JSON.stringify(internship),
  });
}

// ========================================
// UPDATE INTERNSHIP (ADMIN)
// ========================================

export async function updateInternship(id, internship) {
  return internshipRequest(`/${id}`, {
    method: "PUT",
    body: JSON.stringify(internship),
  });
}

// ========================================
// DELETE INTERNSHIP (ADMIN)
// ========================================

export async function deleteInternship(id) {
  return internshipRequest(`/${id}`, {
    method: "DELETE",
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
      ...options.headers,
    },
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
      cover_letter: coverLetter,
    }),
  });
}

// ========================================
// GET MY APPLICATIONS (STUDENT)
// ========================================

export async function getMyApplications() {
  return applicationRequest("/my-applications", {
    method: "GET",
  });
}

// ========================================
// GET ALL APPLICATIONS (ADMIN)
// ========================================

export async function getAllApplications() {
  return applicationRequest("/all", {
    method: "GET",
  });
}

// ========================================
// UPDATE APPLICATION STATUS (ADMIN)
// ========================================

export async function updateApplicationStatus(applicationId, status) {
  return applicationRequest(`/${applicationId}/status`, {
    method: "PUT",
    body: JSON.stringify({
      status,
    }),
  });
}

// ========================================
// WITHDRAW APPLICATION (STUDENT)
// ========================================

export async function withdrawApplication(applicationId) {
  return applicationRequest(`/${applicationId}/withdraw`, {
    method: "DELETE",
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
      ...options.headers,
    },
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
    method: "POST",
  });
}

// ========================================
// GET MY SAVED INTERNSHIPS (STUDENT)
// ========================================

export async function getMySavedInternships() {
  return savedInternshipRequest("/", {
    method: "GET",
  });
}

// ========================================
// REMOVE SAVED INTERNSHIP (STUDENT)
// ========================================

export async function removeSavedInternship(internshipId) {
  return savedInternshipRequest(`/${internshipId}`, {
    method: "DELETE",
  });
}
