const currentUser = checkRoleAccess("user");
const message = document.getElementById("message");
const productsBody = document.getElementById("productsBody");
const productForm = document.getElementById("productForm");

const maxImageSize = 500 * 1024;
let myProducts = [];

function renderMyProducts(products) {
  productsBody.innerHTML = "";

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.className = "transition hover:bg-gray-50";

    const cellClass = "px-4 py-3 border-t border-gray-200";

    const imageCell = document.createElement("td");
    imageCell.className = cellClass;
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

    const values = [
      [product.title, "font-medium text-brand"],
      [product.category, "capitalize"],
      [`$${product.price}`, "font-semibold"],
      [product.stock, ""],
    ];
    values.forEach(([value, extraClass]) => {
      const cell = document.createElement("td");
      cell.className = `${cellClass} ${extraClass}`;
      cell.textContent = value;
      row.appendChild(cell);
    });

    const statusCell = document.createElement("td");
    statusCell.className = cellClass;
    const badge = document.createElement("span");
    badge.textContent = product.isApproved ? "Approved" : "Pending";
    badge.className = product.isApproved
      ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"
      : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700";
    statusCell.appendChild(badge);
    row.appendChild(statusCell);

    const actionCell = document.createElement("td");
    actionCell.className = cellClass;
    actionCell.innerHTML = `
      <div class="flex gap-2">
        <button data-id="${product.id}" class="edit-btn rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white transition hover:bg-brand-dark">Edit</button>
        <button data-id="${product.id}" class="orders-btn rounded-lg bg-soft/30 px-3 py-1.5 text-xs font-medium text-brand transition hover:bg-soft/50">Orders</button>
      </div>`;
    row.appendChild(actionCell);

    productsBody.appendChild(row);
  });
}

async function loadMyProducts() {
  if (!currentUser) return;

  try {
    const products = await getMyProducts(currentUser.id);
    myProducts = products;
    renderMyProducts(products);
    if (products.length === 0) {
      message.textContent = "You haven't added any products yet.";
    }
  } catch (error) {
    message.textContent =
      "Could not load your products. Is the server running?";
  }
}

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const imageFile = document.getElementById("image").files[0];
  if (imageFile && imageFile.size > maxImageSize) {
    message.textContent = "Image is too large (max 500 KB)";
    return;
  }
  try {
    const image = imageFile ? await fileToBase64(imageFile) : "";

    await creatProducts({
      title: document.getElementById("title").value.trim(),
      description: document.getElementById("description").value.trim(),
      category: document.getElementById("category").value,
      price: Number(document.getElementById("price").value),
      stock: Number(document.getElementById("stock").value),
      image,
      sellerId: currentUser.id,
    });
    productForm.reset();
    await loadMyProducts();
    message.textContent =
      "Product added. It will appear on the home page once an admin approves it.";
  } catch (error) {
    message.textContent = error.message;
  }
});

const editDialog = document.getElementById("editDialog");
const editForm = document.getElementById("editForm");
const editMessage = document.getElementById("editMessage");
const ordersDialog = document.getElementById("ordersDialog");
let editingId = null;

function openEditingDialog(id) {
  const product = myProducts.find((p) => p.id === id);
  if (!product) return;

  editingId = id;
  editMessage.textContent = "";
  document.getElementById("editTitle").value = product.title;
  document.getElementById("editDescription").value = product.description;
  document.getElementById("editCategory").value = product.category;
  document.getElementById("editPrice").value = product.price;
  document.getElementById("editStock").value = product.stock;
  document.getElementById("editImage").value = "";
  editDialog.showModal();
}

async function openOrdersDialog(id) {
  const product = myProducts.find((p) => p.id === id);
  if (!product) return;

  const body = document.getElementById("productOrdersBody");
  const info = document.getElementById("ordersDialogMessage");
  document.getElementById("ordersDialogTitle").textContent =
    `Orders for ${product.title}`;
  body.innerHTML = "";
  info.innerHTML = "";
  ordersDialog.showModal();

  try {
    const orders = await getProductOrders(id);
    if (orders.length === 0) {
      info.textContent = "No orders for this product yet.";
      return;
    }
    orders.forEach((order) => {
      const row = document.createElement("tr");
      [
        order.id,
        `User #${order.userId}`,
        order.quantity,
        `$${order.totalAmount}`,
      ].forEach((value) => {
        const cell = document.createElement("td");
        cell.className = "px-3 py-2 border-t border-gray-200";
        cell.textContent = value;
        row.appendChild(cell);
      });
      body.appendChild(row);
    });
  } catch (error) {
    info.textContent = "Could not load orders.";
  }
}

productsBody.addEventListener("click", (event) => {
  const editBtn = event.target.closest(".edit-btn");
  const ordersBtn = event.target.closest(".orders-btn");

  if (editBtn) openEditingDialog(Number(editBtn.dataset.id));
  if (ordersBtn) openOrdersDialog(Number(ordersBtn.dataset.id));
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const imageFile = document.getElementById("editImage").files[0];
  if (imageFile && imageFile.size > maxImageSize) {
    editMessage.textContent = "Image is too large (max 500 KB)";
    return;
  }

  try {
    const updates = {
      title: document.getElementById("editTitle").value.trim(),
      description: document.getElementById("editDescription").value.trim(),
      category: document.getElementById("editCategory").value,
      price: Number(document.getElementById("editPrice").value),
      stock: Number(document.getElementById("editStock").value),
    };
    if (imageFile) updates.image = await fileToBase64(imageFile);

    await updateProduct(editingId, updates);
    editDialog.close();
    await loadMyProducts();
    message.textContent = "Product updated.";
  } catch (error) {
    editMessage.textContent = "Could not update the product";
  }
});

document
  .getElementById("cancelEdit")
  .addEventListener("click", () => editDialog.close());
document
  .getElementById("closeOrders")
  .addEventListener("click", () => ordersDialog.close());
loadMyProducts();
