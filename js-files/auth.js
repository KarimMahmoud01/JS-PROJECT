async function registerUser(name, email, password) {
  const response = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      password,
      role: "user",
      isActive: true,
    }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data);

  return data;
}
