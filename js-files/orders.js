async function creatOrder(productId, userId, quantity, totalAmount) {
  const response = await fetch(`${API_URL}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, userId, quantity, totalAmount }),
  });

  if (!response.ok) throw new Error("Sorry. Couldn't place the order");

  return response.json();
}
