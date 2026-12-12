const API_URL = "http://localhost:3000";

async function updateProduct(id, updates) {
  const response = await fetch(`${API_URL}/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  });
  if (!response.ok) throw new Error("Sorry. Couldn't update the product");
  return response.json();
}
