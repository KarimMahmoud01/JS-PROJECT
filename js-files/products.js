const API_URL = "http://localhost:3000";

async function getApprovedProducts() {
  const response = await fetch(`${API_URL}/products?isApproved=true`);
  return response.json();
}

const message = document.getElementById("message");
const grid = document.getElementById("productsGrid");

function renderProductsList(products) {
  grid.innerHTML = "";
  message.innerHTML = "";

  if (products.length === 0) {
    message.textContent = "No products found";
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `<h3>${product.title}</h3>
    <img src ="#"/> 
    <p class = "product-description">${product.description}</p>
    <p class = "product-price">$${product.price}</p>
    <p class = "product-stock">${product.stock > 0 ? product.stock : "Out of stock"}</p>
    <button class = "buy-btn">BUY</button>`;

    grid.appendChild(card);
  });
}

async function loadHomePage() {
  try {
    const products = await getApprovedProducts();
    renderProductsList(products);
  } catch {
    document.getElementById("message").textContent =
      "Could not load products. Is the server running?";
  }
}

loadHomePage();
