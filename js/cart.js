const summaryBody = document.getElementById("summaryBody");
const summaryFoot = document.getElementById("summaryFoot");
const summaryTotals = document.getElementById("summaryTotals");
const summaryTotal = document.getElementById("summaryTotal");
const orderForm = document.getElementById("orderForm");
const custName = document.getElementById("custName");
const submitBtn = document.getElementById("submitBtn");
const formError = document.getElementById("formError");
const success = document.getElementById("success");
const successName = document.getElementById("successName");
const successId = document.getElementById("successId");
const toast = document.getElementById("toast");

let cart = {};
let total = 0;
let submitting = false;

try {
  cart = JSON.parse(localStorage.getItem("umay-cart") || "{}");
} catch {
  cart = {};
}

const itemById = (id) => getMenu().find((d) => d.id === id);
const validEntries = () =>
  Object.entries(cart).filter(([id]) => itemById(+id)).map(([id, qty]) => [Number(id), qty]);

function showError(msg) {
  formError.textContent = msg;
  formError.hidden = false;
}

function renderSummary() {
  const entries = validEntries();

  if (entries.length === 0) {
    summaryBody.innerHTML = `
      <div class="empty">
        <div class="empty-icon" aria-hidden="true">${MOTIFS.plate}</div>
        <h3 class="empty-title">Your tray is empty</h3>
        <p class="empty-sub">Head back to the menu and pick something tasty.</p>
        <a class="empty-btn" href="index.html">Browse the menu</a>
      </div>`;
    summaryFoot.hidden = true;
    submitBtn.disabled = true;
    return;
  }

  summaryFoot.hidden = false;
  submitBtn.disabled = false;

  total = entries.reduce((sum, [id, qty]) => sum + itemById(id).price * qty, 0);
  summaryTotal.innerHTML = peso(total);

  summaryBody.innerHTML = '<div class="ticket"></div>';
  const ticket = summaryBody.firstChild;

  const head = document.createElement("div");
  head.className = "ticket-row";
  head.innerHTML = `<span class="ticket-name">Item</span><span class="ticket-line" aria-hidden="true"></span><span class="ticket-price">&#8369;</span>`;
  ticket.appendChild(head);

  entries.forEach(([id, qty]) => {
    const dish = itemById(id);
    const row = document.createElement("div");
    row.className = "ticket-row";
    row.innerHTML = `
      <span class="ticket-name">${dish.name}</span>
      <span class="ticket-line" aria-hidden="true"></span>
      <span class="ticket-qty">${qty}&times;</span>
      <span class="ticket-price">${peso(dish.price * qty)}</span>`;
    ticket.appendChild(row);
  });

  summaryTotals.innerHTML = `
    <div class="totals-row"><span>Subtotal</span><span>${peso(total)}</span></div>
    <div class="totals-row"><span>Pickup ready</span><span>~20 min</span></div>`;
}

orderForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (submitting) return;

  const name = custName.value.trim();
  if (name === "") {
    showError("Tell us your name so the counter can call you.");
    custName.focus();
    return;
  }

  const entries = validEntries();
  if (entries.length === 0) {
    showError("Your tray is empty — nothing to order.");
    return;
  }

  formError.hidden = true;
  submitting = true;
  submitBtn.disabled = true;
  submitBtn.textContent = "Sending order\u2026";

  try {
    const res = await fetch("api/orders.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer_name: name,
        items: entries.map(([product_id, quantity]) => ({ product_id, quantity }))
      })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "The kitchen server said no.");

    cart = {};
    try { localStorage.setItem("umay-cart", JSON.stringify(cart)); } catch {}

    document.querySelector(".checkout").hidden = true;
    successName.textContent = name;
    successId.textContent = "UMAY-" + String(data.order_id).padStart(4, "0");
    success.hidden = false;
  } catch (err) {
    showError("Couldn't reach the kitchen server. Is PHP + MySQL running? (" + err.message + ")");
    submitting = false;
    submitBtn.disabled = false;
    submitBtn.textContent = "Place order";
  }
});

renderSummary();
loadProducts().then(renderSummary);