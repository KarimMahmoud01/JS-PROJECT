function renderNavbar() {
  const navbar = document.getElementById("navbar");
  const currentUser = getCurrentUser();
  const linkClass =
    "text-sm font-medium text-brand transition hover:text-accent";

  navbar.innerHTML = "";

  if (!currentUser) {
    navbar.innerHTML = `
      <a href="login.html" class="${linkClass}">Login</a>
      <a href="register.html" class="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-brand-dark transition hover:brightness-110">Register</a>`;
    return;
  }

  const nameSpan = document.createElement("span");
  nameSpan.textContent = currentUser.name;
  nameSpan.className =
    "rounded-full bg-soft/30 px-3 py-1 text-sm font-medium text-brand";
  navbar.appendChild(nameSpan);

  if (currentUser.role === "admin") {
    navbar.insertAdjacentHTML(
      "beforeend",
      `<a href="dashboard.html" class="${linkClass}">Dashboard</a>`,
    );
  } else {
    navbar.insertAdjacentHTML(
      "beforeend",
      `<a href="my-products.html" class="${linkClass}">My Products</a>
       <a href="my-orders.html" class="${linkClass}">My Orders</a>`,
    );
  }

  const logoutBtn = document.createElement("button");
  logoutBtn.textContent = "Logout";
  logoutBtn.className =
    "rounded-lg border border-brand px-4 py-2 text-sm font-medium text-brand transition hover:bg-brand hover:text-white";
  logoutBtn.addEventListener("click", logoutUser);
  navbar.appendChild(logoutBtn);
}

renderNavbar();
