const message = document.getElementById("message");
const grid = document.getElementById("productsGrid");
const successDialog = document.getElementById("successDialog");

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
    card.innerHTML = `
  <div class="bg-white rounded-xl shadow-sm hover:shadow-lg 
              transition duration-300 overflow-hidden border border-gray-100">

    <div class="h-48 bg-gray-100 overflow-hidden">
      <img
        src="${product.image}"
        alt="${product.title}"
        class="w-full h-full object-cover hover:scale-105 transition duration-300"
      />
    </div>

    <div class="p-4">
      <span class="text-xs font-semibold uppercase tracking-wide text-blue-600">
        ${product.category}
      </span>

      <h3 class="text-lg font-semibold text-gray-800 mt-2 truncate">
        ${product.title}
      </h3>

      <p class="text-sm text-gray-500 mt-2 line-clamp-2">
        ${product.description}
      </p>

      <div class="flex items-center justify-between mt-4">
        <span class="text-xl font-bold text-gray-900">
          $${product.price}
        </span>

        <span class="text-xs text-gray-500">
          Stock: ${product.stock}
        </span>
      </div>

      <button
  data-id="${product.id}"
  ${product.stock > 0 ? "" : "disabled"}
  class="buy-btn w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white
         font-medium py-2.5 rounded-lg transition duration-200
         disabled:bg-gray-300 disabled:cursor-not-allowed">
  ${product.stock > 0 ? "Buy now" : "Out of stock"}
</button>
    </div>
  </div>
`;

    grid.appendChild(card);
  });
}

const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const clearFilters = document.getElementById("clearFilters");

async function updateProducts() {
  try {
    const products = await getProducts(
      categoryFilter.value,
      sortSelect.value,
      searchInput.value.trim(),
    );

    renderProductsList(products);
  } catch {
    message.textContent = "Could not load products. Is the server running?";
  }
}

async function getProducts(category = "", sortBy = "", query = "") {
  const params = new URLSearchParams({ isApproved: true });

  if (category) params.append("category", category);
  if (query) params.append("q", query);

  if (sortBy === "price-asc") {
    params.append("_sort", "price");
    params.append("_order", "asc");
  } else if (sortBy === "price-desc") {
    params.append("_sort", "price");
    params.append("_order", "desc");
  }
  const response = await fetch(`${API_URL}/products?${params}`);
  return response.json();
}

searchInput.addEventListener("input", updateProducts);
categoryFilter.addEventListener("change", updateProducts);
sortSelect.addEventListener("change", updateProducts);
clearFilters.addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "";
  sortSelect.value = "";
  updateProducts();
});

grid.addEventListener("click", async (event) => {
  const button = event.target.closest(".buy-btn");
  if (!button) return;

  try {
    const order = await handlePurchase(button.dataset.id);
    if (order) {
      await updateProducts();
      document.getElementById("successOrderId").textContent = order.id;
      document.getElementById("successQuantity").textContent = order.quantity;
      document.getElementById("successTotal").textContent =
        `$${order.totalAmount}`;
      successDialog.showModal();
    }
  } catch (error) {
    message.textContent = error.message;
  }
});

document
  .getElementById("closeSuccess")
  .addEventListener("click", () => successDialog.close());
updateProducts();
