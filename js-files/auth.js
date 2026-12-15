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

async function loginUser(email, password) {
  const response = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data);

  if (data.user.isActive === false) {
    throw new Error("This account has been banned!");
  } else {
    localStorage.setItem("session", JSON.stringify(data));
    return data;
  }
}
function getCurrentUser() {
  const session = localStorage.getItem("session");
  if (session) return JSON.parse(session).user;
  else return null;
}

function logoutUser() {
  localStorage.removeItem("session");
  window.location.href = "index.html";
}

function checkRoleAccess(requiredRole) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return null;
  }

  if (user.role !== requiredRole) {
    window.location.href = "index.html";
    return null;
  }
  return user;
}
