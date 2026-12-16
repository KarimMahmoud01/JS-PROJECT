const message = document.getElementById("message");
const grid = document.getElementById("productsGrid");
const successDialog = document.getElementById("successDialog");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderProductsList(products) {
  grid.innerHTML = "";
  message.innerHTML = "";

  if (products.length === 0) {
    message.textContent = "No products found";
    return;
  }

  products.forEach((product) => {
    const title = escapeHtml(product.title);
    const imageHtml = product.image
      ? `<img src="${escapeHtml(product.image)}" alt="${title}" class="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105" />`
      : `<span class="text-sm text-gray-400">No image</span>`;

    const card = document.createElement("div");
    card.className =
      "group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:shadow-lg";
    card.innerHTML = `
      <div class="flex h-48 items-center justify-center bg-white">
        ${imageHtml}
      </div>

      <div class="flex flex-1 flex-col p-4">
        <span class="text-xs font-semibold uppercase tracking-wide text-accent">
          ${escapeHtml(product.category)}
        </span>
        <h3 class="mt-1 truncate text-base font-medium text-brand">${title}</h3>
        <p class="mt-1 line-clamp-2 text-sm text-gray-500">
          ${escapeHtml(product.description)}
        </p>

        <div class="mt-3 flex items-center justify-between">
          <span class="text-lg font-bold text-gray-900">$${product.price}</span>
          <span class="text-xs text-gray-500">Stock: ${product.stock}</span>
        </div>

        <div class="mt-auto pt-4">
          <button
            data-id="${product.id}"
            ${product.stock > 0 ? "" : "disabled"}
            class="buy-btn w-full rounded-lg bg-soft py-2.5 font-medium text-brand-dark transition duration-200 hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400">
            ${product.stock > 0 ? "Buy now" : "Out of stock"}
          </button>
        </div>
      </div>`;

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
