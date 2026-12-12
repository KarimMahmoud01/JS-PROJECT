const loginForm = document.getElementById("loginForm");
const message = document.getElementById("message");

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  try {
    await loginUser(email, password);
    window.location.href = "index.html";
  } catch (error) {
    message.textContent = error.message;
  }
});
