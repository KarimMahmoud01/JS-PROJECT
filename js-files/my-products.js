const currentUser = checkRoleAccess("user");
const message = document.getElementById("message");
const productsBody = document.getElementById("productsBody");
const productForm = document.getElementById("productForm");

const maxImageSize = 500 * 1024;

function renderMyProducts(products) {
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

    const values = [
      product.title,
      product.category,
      `$${product.price}`,
      product.stock,
      product.isApproved ? "Approved" : "Pending",
    ];
    values.forEach((value) => {
      const cell = document.createElement("td");
      cell.className = "px-4 py-3 border-t border-gray-200";
      cell.textContent = value;
      row.appendChild(cell);
    });
    productsBody.appendChild(row);
  });
}

async function loadMyProducts() {
  if (!currentUser) return;

  try {
    const products = await getMyProducts(currentUser.id);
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

loadMyProducts();
