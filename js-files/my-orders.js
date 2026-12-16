const currentUser = checkRoleAccess("user");
const message = document.getElementById("message");
const ordersBody = document.getElementById("ordersBody");

function renderOrders(orders) {
  ordersBody.innerHTML = "";
  message.textContent = "";

  if (orders.length === 0) {
    message.textContent = "You haven't placed any orders yet.";
    return;
  }

  orders.forEach((order) => {
    const row = document.createElement("tr");
    const values = [
      order.id,
      order.product ? order.product.title : "Product removed",
      order.quantity,
      ,
      `$${order.totalAmount}`,
    ];

    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.className = "px-4 py-3 border-t border-gray-200";
      cell.textContent = value;
      row.appendChild(cell);
    });

    ordersBody.appendChild(row);
  });
}

async function loadOrders() {
  if (!currentUser) return;

  try {
    renderOrders(await getOrderHistory(currentUser.id));
  } catch (error) {
    message.textContent = "Could not load orders. Is the server running?";
  }
}

loadOrders();
