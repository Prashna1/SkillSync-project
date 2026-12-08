const API_BASE_URL = "http://localhost:5000/api/students";

// Save the JWT token in the browser's localStorage
export function saveToken(token) {
  localStorage.setItem("skillsync_token", token);
}

// Read the JWT token from localStorage
export function getToken() {
  return localStorage.getItem("skillsync_token");
}

// Remove the JWT token when logging out
export function clearToken() {
  localStorage.removeItem("skillsync_token");
}

// Helper function that sends requests to the backend
// and automatically attaches the JWT token if the user is logged in
async function apiRequest(endpoint, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}

// Register a new student
export function registerStudent({ name, email, password }) {
  return apiRequest("/register", {
    method: "POST",
    body: JSON.stringify({ name, email, password }),
  });
}

// Log in a student and automatically save the returned JWT token
export async function loginStudent({ email, password }) {
  const data = await apiRequest("/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });

  if (data.token) {
    saveToken(data.token);
  }

  return data;
}

// Fetch the logged-in student's profile (JWT token is attached automatically)
export function getStudentProfile() {
  return apiRequest("/profile", {
    method: "GET",
  });
}
