function renderNavbar() {
  const navbar = document.getElementById("navbar");

  const currentUser = getCurrentUser();

  navbar.innerHTML = "";
  if (!currentUser) {
    navbar.innerHTML = `<a href = "login.html">Login</a>
    <a href = "register.html">Register</a>`;
    return;
  }

  const nameSpan = document.createElement("span");
  nameSpan.textContent = currentUser.name;
  navbar.appendChild(nameSpan);

  if (currentUser.role === "admin") {
    navbar.insertAdjacentHTML(
      "beforeend",
      '<a href = "dashboard.html">Dashboard</a>',
    );
  } else {
    navbar.insertAdjacentHTML(
      "beforeend",
      `<a href = "my-products.html">My Products</a> <a href = "my-orders.html">My Orders</a>`,
    );
  }

  const logoutBtn = document.createElement("button");
  logoutBtn.textContent = "Logout";
  logoutBtn.addEventListener("click", logoutUser);
  navbar.appendChild(logoutBtn);
}

renderNavbar();
