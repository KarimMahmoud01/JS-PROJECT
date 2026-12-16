const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  try {
    const session = await loginUser(email, password);
    window.location.href =
      session.user.role === "admin" ? "dashboard.html" : "index.html";
  } catch (error) {
    message.textContent = error.message;
  }
});
