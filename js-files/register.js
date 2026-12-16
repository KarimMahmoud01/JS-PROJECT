const registerForm = document.getElementById("registerForm");
const message = document.getElementById("message");

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  if (password !== confirmPassword) {
    message.textContent = "Passwords don't match";
    return;
  }

  try {
    await registerUser(name, email, password);
    await loginUser(email, password);
    window.location.href = "index.html";
  } catch (error) {
    message.textContent = error.message;
  }
});
