async function creatOrder(productId, userId, quantity, totalAmount) {
  const response = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, userId, quantity, totalAmount }),
  });

  if (!response.ok) throw new Error("Sorry. Couldn't place the order");

  return response.json();
}

function showPaymentConfirmation(product) {
  return new Promise((resolve) => {
    const dialog = document.getElementById("paymentDialog");
    const qtyInput = document.getElementById("paymentQuantity");
    const total = document.getElementById("paymentTotal");
    const paymentTitle = document.getElementById("paymentTitle");
    const paymentPrice = document.getElementById("paymentPrice");

    paymentTitle.textContent = product.title;
    paymentPrice.textContent = `$${product.price}`;
    qtyInput.max = product.stock;
    qtyInput.value = 1;
    total.textContent = `$${product.price}`;
    qtyInput.oninput = () => {
      total.textContent = `$${product.price * qtyInput.value}`;
    };

    dialog.returnValue = "";
    dialog.onclose = () => {
      resolve(dialog.returnValue === "confirm" ? Number(qtyInput.value) : null);
    };
    dialog.showModal();
  });
}

async function handlePurchase(productId) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return null;
  }

  const response = await fetch(`${API_URL}/products/${productId}`);
  const product = await response.json();

  if (product.sellerId === user.id) {
    throw new Error("You cant buy your own product!");
  }

  if (product.stock < 1) {
    throw new Error("This product is out od stock");
  }

  const quantity = await showPaymentConfirmation(product);
  if (!quantity) return null;

  const order = await creatOrder(
    product.id,
    user.id,
    quantity,
    product.price * quantity,
  );

  await updateProduct(product.id, { stock: product.stock - quantity });
  return order;
}
async function getOrderHistory(userId) {
  const response = await fetch(
    `${API_URL}/orders?userId=${userId}&_expand=product&_sort=id&_order=desc`,
  );
  if (!response.ok) throw new Error("Could not load orders");
  return response.json();
}

async function getProductOrders(producId) {
  const response = await fetch(
    `${API_URL}/orders?productId=${producId}&_sort=is&_order=desc`,
  );
  if (!response.ok) throw new Error("Could not load orders");
  return response.json();
}
