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

function userName(id) {
  const user = allUsers.find((u) => u.id === id);
  return user ? user.name : `User #${id}`;
}

function renderUsersTable() {
  usersBody.innerHTML = "";

  allUsers.forEach((user) => {
    const row = document.createElement("tr");
    appendCells(row, [
      user.id,
      user.name,
      user.email,
      user.role,
      user.isActive ? "Active" : "Banned",
    ]);

    let actions = "";
    if (user.role !== "admin") {
      actions = user.isActive
        ? `<button data-id="${user.id}" class="ban-btn px-3 py-1 rounded bg-red-600 text-white text-sm">Ban</button>`
        : `<button data-id="${user.id}" class="unban-btn px-3 py-1 rounded bg-gray-100 text-sm">Unban</button>`;
    }
    row.appendChild(creatActionCell(actions));
    usersBody.appendChild(row);
  });
}

function renderProductsTable(products) {
  productsBody.innerHTML = "";
  products.forEach((product) => {
    const row = document.createElement("tr");
    const imageCell = document.createElement("td");
    imageCell.className = "px-4 py-3 border-t border-gray-200";
    if (product.image) {
      const img = document.createElement("img");
      img.src = product.image;
      img.alt = product.title;
      img.className = "h-12 w-12 object-cover rounded";
      imageCell.appendChild(img);
    }
    row.appendChild(imageCell);

    appendCells(row, [
      product.title,
      userName(product.sellerId),
      product.category,
      `$${product.price}`,
      product.stock,
      product.isApproved ? "Approved" : "Not approved",
    ]);

    const toggleBtn = product.isApproved
      ? `<button data-id="${product.id}" class="reject-btn px-3 py-1 rounded bg-gray-100 text-sm">Reject</button>`
      : `<button data-id="${product.id}" class="approve-btn px-3 py-1 rounded bg-blue-600 text-white text-sm">Approve</button>`;

    row.appendChild(
      creatActionCell(`
        <div class="flex gap-2">
          ${toggleBtn}
          <button data-id="${product.id}" class="delete-btn px-3 py-1 rounded bg-red-600 text-white text-sm">Delete</button>
        </div>`),
    );
    productsBody.appendChild(row);
  });
}

function renderOrdersTable(orders) {
  ordersBody.innerHTML = "";

  orders.forEach((order) => {
    const row = document.createElement("tr");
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
    btn.classList.remove("font-bold", "border-b-2", "border-blue-600");
  });
  tabBtn.classList.add("font-bold", "border-b-2", "border-blue-600");
});

loadDashboard();
