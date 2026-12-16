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

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Couldn't read the image"));
    reader.readAsDataURL(file);
  });
}

async function creatProducts(productData) {
  const response = await fetch(`${API_URL}/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...productData, isApproved: false }),
  });
  if (!response.ok) throw new Error("Couldn't create the product");
  return response.json();
}

async function getMyProducts(sellerId) {
  const response = await fetch(
    `${API_URL}/products?sellerId=${sellerId}&_sort=id&_order=desc`,
  );
  if (!response.ok) throw new Error("Couldn't load your products");
  return response.json();
}
