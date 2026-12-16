async function getAllUsers() {
  const response = await fetch(`${API_URL}/users`);
  if (!response.ok) throw new Error("Could not load users");
  return response.json();
}

async function updateUser(id, updates) {
  const response = await fetch(`${API_URL}/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error("Could not update the user");
  return response.json();
}

function banUser(id) {
  return updateUser(id, { isActive: false });
}

function unbanUser(id) {
  return updateUser(id, { isActive: true });
}

async function getAllProducts() {
  const response = await fetch(`${API_URL}/products?_sort=id&_order=desc`);
  if (!response.ok) throw new Error("Could not load products");
  return response.json();
}

function approveProduct(id) {
  return updateProduct(id, { isApproved: true });
}

function rejectProduct(id) {
  return updateProduct(id, { isApproved: false });
}

async function deleteProduct(id) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Couldn't delete this product");
}

async function getAllOrders() {
  const response = await fetch(
    `${API_URL}/orders?_expand=product&_sort=id&_order=desc`,
  );
  if (!response.ok) throw new Error("Couldn't load orders");
  return response.json();
}
