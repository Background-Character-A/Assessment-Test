const ordersWrap = document.getElementById("ordersWrap");
const adminSub = document.getElementById("adminSub");
const refreshBtn = document.getElementById("refreshBtn");
const toast = document.getElementById("toast");

const peso = (n) => "&#8369;" + n.toLocaleString("en-PH");

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  setTimeout(() => { toast.hidden = true; }, 2200);
}

function fmtDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString("en-PH", {
    month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit"
  });
}

function render(orders) {
  if (!orders.length) {
    adminSub.textContent = "No orders yet. Share the QR code and wait for the first ticket.";
    ordersWrap.innerHTML = `
      <div class="empty">
        <div class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/></svg>
        </div>
        <h3 class="empty-title">No orders yet</h3>
        <p class="empty-sub">The first ticket shows up here as soon as someone orders.</p>
      </div>`;
    return;
  }

  const totalCount = orders.length;
  const revenue = orders.reduce((a, o) => a + Number(o.total_amount), 0);
  adminSub.textContent = totalCount + (totalCount === 1 ? " order" : " orders") + " \u00b7 " + peso(Math.round(revenue)) + " in sales";

  ordersWrap.innerHTML = "";
  orders.forEach((o) => {
    const card = document.createElement("article");
    card.className = "order-card";

    const head = document.createElement("header");
    head.className = "order-head";
    head.innerHTML = `
      <span class="order-num">#${String(o.order_id).padStart(4, "0")}</span>
      <span class="order-when">${fmtDate(o.order_date)}</span>`;

    const body = document.createElement("div");
    body.className = "order-body";

    const whom = document.createElement("p");
    whom.className = "order-name";
    whom.textContent = o.customer_name;
    whom.setAttribute("aria-label", "Customer " + o.customer_name);

    const ticket = document.createElement("div");
    ticket.className = "ticket";
    o.items.forEach((it) => {
      const row = document.createElement("div");
      row.className = "ticket-row";
      row.innerHTML = `
        <span class="ticket-name">${it.product_name}</span>
        <span class="ticket-line" aria-hidden="true"></span>
        <span class="ticket-qty">${it.quantity}&times;</span>
        <span class="ticket-price">${peso(it.line_total)}</span>`;
      ticket.appendChild(row);
    });

    const totals = document.createElement("div");
    totals.className = "order-total";
    totals.innerHTML = `<span>Total</span><span>${peso(o.total_amount)}</span>`;

    body.append(whom, ticket, totals);
    card.append(head, body);
    ordersWrap.appendChild(card);
  });
}

async function fetchOrders() {
  try {
    const res = await fetch("api/orders.php", { cache: "no-store" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Bad response");
    render(Array.isArray(data) ? data : []);
    refreshBtn.textContent = "Refresh";
    refreshBtn.disabled = false;
  } catch (err) {
    adminSub.textContent = "Couldn't reach the kitchen server \u2014 PHP + MySQL running?";
    ordersWrap.innerHTML = "";
    refreshBtn.textContent = "Retry";
    refreshBtn.disabled = false;
    showToast("Failed to load orders");
  }
}

refreshBtn.addEventListener("click", () => {
  refreshBtn.disabled = true;
  refreshBtn.textContent = "Loading\u2026";
  fetchOrders();
});

fetchOrders();
setInterval(fetchOrders, 30000);