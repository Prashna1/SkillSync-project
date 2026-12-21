// ========================================
// STUDENT REGISTRATION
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