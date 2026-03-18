// src/api/requests.js
const API_BASE = "http://localhost:5000/api/requests";

// ✅ Get all requests
export async function getAllRequests() {
  const res = await fetch(API_BASE);
  if (!res.ok) throw new Error("Failed to fetch requests");
  return res.json();
}

// ✅ Create new request
export async function createRequest(values) {
  const formData = new FormData();
  formData.append("title", values.title);
  formData.append("description", values.description);
  formData.append("createdById", "USER123"); // demo user id
  formData.append("createrRole", 1);

  if (values.file && values.file[0]) {
    formData.append("file", values.file[0].originFileObj);
  }

  const res = await fetch(API_BASE, {
    method: "POST",
    body: formData,
  });

  return res.json();
}
