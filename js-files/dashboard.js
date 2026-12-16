const curretUser = checkRoleAccess("admin");
const message = document.getElementById("message");
const usersBody = document.getElementById("usersBody");
const productsBody = document.getElementById("productsBody");
const ordersBody = document.getElementById("ordersBody");

let allUsers = [];

function appendCells(row, values) {
  values.forEach((value) => {
    const cell = document.createElement("td");
    cell.className = "px-4 py-3 border-t border-gray-200";
    cell.textContent = value;
    row.appendChild(cell);
  });
}

function creatActionCell(html) {
  const cell = document.createElement("td");
  cell.className = "px-4 py-3 border-t border-gray-200";
  cell.innerHTML = html;
  return cell;
}

function createBadgeCell(text, badgeClass) {
  const cell = document.createElement("td");
  cell.className = "px-4 py-3 border-t border-gray-200";
  const badge = document.createElement("span");
  badge.textContent = text;
  badge.className = `rounded-full px-3 py-1 text-xs font-semibold ${badgeClass}`;
  cell.appendChild(badge);
  return cell;
}

function userName(id) {
  const user = allUsers.find((u) => u.id === id);
  return user ? user.name : `User #${id}`;
}

function renderUsersTable() {
  usersBody.innerHTML = "";

  allUsers.forEach((user) => {
    const row = document.createElement("tr");
    row.className = "transition hover:bg-gray-50";

    appendCells(row, [user.id, user.name, user.email]);

    row.appendChild(
      createBadgeCell(
        user.role,
        user.role === "admin"
          ? "bg-brand/10 text-brand"
          : "bg-gray-100 text-gray-600",
      ),
    );
    row.appendChild(
      createBadgeCell(
        user.isActive ? "Active" : "Banned",
        user.isActive
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700",
      ),
    );

    let actions = "";
    if (user.role !== "admin") {
      actions = user.isActive
        ? `<button data-id="${user.id}" class="ban-btn rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700">Ban</button>`
        : `<button data-id="${user.id}" class="unban-btn rounded-lg bg-soft/30 px-3 py-1.5 text-xs font-medium text-brand transition hover:bg-soft/50">Unban</button>`;
    }
    row.appendChild(creatActionCell(actions));
    usersBody.appendChild(row);
  });
}

function renderProductsTable(products) {
  productsBody.innerHTML = "";

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.className = "transition hover:bg-gray-50";

    const imageCell = document.createElement("td");
    imageCell.className = "px-4 py-3 border-t border-gray-200";
    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.title;
      img.className =
        "h-12 w-12 rounded-lg border border-gray-200 bg-white object-contain p-1";
      imageCell.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.textContent = "No image";
      placeholder.className =
        "flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100 text-center text-[10px] leading-tight text-gray-400";
      imageCell.appendChild(placeholder);
    }
    row.appendChild(imageCell);

    appendCells(row, [
      product.title,
      userName(product.sellerId),
      product.category,
      `$${product.price}`,
      product.stock,
    ]);

    row.appendChild(
      createBadgeCell(
        product.isApproved ? "Approved" : "Not approved",
        product.isApproved
          ? "bg-green-100 text-green-700"
          : "bg-amber-100 text-amber-700",
      ),
    );

    const toggleBtn = product.isApproved
      ? `<button data-id="${product.id}" class="reject-btn rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-200">Reject</button>`
      : `<button data-id="${product.id}" class="approve-btn rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-dark">Approve</button>`;

    row.appendChild(
      creatActionCell(`
        <div class="flex gap-2">
          ${toggleBtn}
          <button data-id="${product.id}" class="delete-btn rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-700">Delete</button>
        </div>`),
    );
    productsBody.appendChild(row);
  });
}

function renderOrdersTable(orders) {
  ordersBody.innerHTML = "";

  orders.forEach((order) => {
    const row = document.createElement("tr");
    row.className = "transition hover:bg-gray-50";
    appendCells(row, [
      order.id,
      order.product ? order.product.title : "Product removed",
      userName(order.userId),
      order.quantity,
      `$${order.totalAmount}`,
    ]);
    ordersBody.appendChild(row);
  });
}

async function loadDashboard() {
  if (!curretUser) return;

  try {
    const [users, products, orders] = await Promise.all([
      getAllUsers(),
      getAllProducts(),
      getAllOrders(),
    ]);
    allUsers = users;
    renderUsersTable();
    renderProductsTable(products);
    renderOrdersTable(orders);
  } catch (error) {
    message.textContent = "Couldn't load data. Is the server running?";
  }
}

async function runAction(action, successText) {
  try {
    await action();
    message.textContent = successText;
    await loadDashboard();
  } catch (error) {
    message.textContent = error.message;
  }
}

usersBody.addEventListener("click", (event) => {
  const banBtn = event.target.closest(".ban-btn");
  const unbanBtn = event.target.closest(".unban-btn");

  if (banBtn) runAction(() => banUser(banBtn.dataset.id), "User banned");
  if (unbanBtn)
    runAction(() => unbanUser(unbanBtn.dataset.id), "User unbanned");
});

productsBody.addEventListener("click", (event) => {
  const approveBtn = event.target.closest(".approve-btn");
  const rejectBtn = event.target.closest(".reject-btn");
  const deleteBtn = event.target.closest(".delete-btn");

  if (approveBtn) {
    runAction(() => approveProduct(approveBtn.dataset.id), "Product approved");
  }

  if (rejectBtn) {
    runAction(() => rejectProduct(rejectBtn.dataset.id), "Product rejected");
  }

  if (deleteBtn) {
    if (!confirm("Delete this product permanently?")) return;
    runAction(() => deleteProduct(deleteBtn.dataset.id), "Product deleted");
  }
});

const activeTabClasses = ["border-brand", "font-semibold", "text-brand"];
const inactiveTabClasses = ["border-transparent", "text-gray-500"];

document.getElementById("tabs").addEventListener("click", (event) => {
  const tabBtn = event.target.closest(".tab-btn");
  if (!tabBtn) return;

  document.querySelectorAll(".tab-panel").forEach((panel) => {
    panel.classList.add("hidden");
  });
  document
    .getElementById(`tab-${tabBtn.dataset.tab}`)
    .classList.remove("hidden");

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.remove(...activeTabClasses);
    btn.classList.add(...inactiveTabClasses);
  });
  tabBtn.classList.remove(...inactiveTabClasses);
  tabBtn.classList.add(...activeTabClasses);
});

loadDashboard();
