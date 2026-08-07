const grid = document.getElementById("grid");
const chips = document.getElementById("chips");
const cartPanel = document.getElementById("cartPanel");
const cartBody = document.getElementById("cartBody");
const cartFoot = document.getElementById("cartFoot");
const cartTotal = document.getElementById("cartTotal");
const cartBadge = document.getElementById("cartBadge");
const bar = document.getElementById("bar");
const barCount = document.getElementById("barCount");
const barAmount = document.getElementById("barAmount");
const toast = document.getElementById("toast");
const backdrop = document.getElementById("backdrop");

let cart = {};
let activeCat = "All";
let toastTimer = null;

try {
  cart = JSON.parse(localStorage.getItem("umay-cart") || "{}");
} catch {
  cart = {};
}

const save = () => {
  try { localStorage.setItem("umay-cart", JSON.stringify(cart)); } catch {}
};

const itemById = (id) => getMenu().find((d) => d.id === id);
const validEntries = () =>
  Object.entries(cart).filter(([id]) => itemById(+id)).map(([id, qty]) => [Number(id), qty]);
const cartCount = () => validEntries().reduce((a, [, qty]) => a + qty, 0);
const cartTotalValue = () =>
  validEntries().reduce((sum, [id, qty]) => sum + itemById(id).price * qty, 0);

function renderChips() {
  const cats = ["All", ...new Set(getMenu().map((d) => d.cat))];
  if (!cats.includes(activeCat)) activeCat = "All";
  chips.innerHTML = "";
  cats.forEach((cat) => {
    const b = document.createElement("button");
    b.className = "chip";
    b.textContent = cat;
    b.setAttribute("aria-pressed", cat === activeCat ? "true" : "false");
    b.addEventListener("click", () => {
      activeCat = cat;
      renderChips();
      renderMenu();
    });
    chips.appendChild(b);
  });
}

function renderMenu() {
  const list = getMenu().filter((d) => activeCat === "All" || d.cat === activeCat);
  grid.innerHTML = "";
  list.forEach((d, i) => {
    const art = document.createElement("article");
    art.className = "dish";
    art.style.animationDelay = Math.min(i * 40, 320) + "ms";

    const tile = document.createElement("div");
    tile.className = "dish-tile";
    tile.style.background = d.tint;
    tile.innerHTML = MOTIFS[d.motif] || MOTIFS.plate;

    const name = document.createElement("h3");
    name.className = "dish-name";
    name.textContent = d.name;

    const desc = document.createElement("p");
    desc.className = "dish-desc";
    desc.textContent = d.desc;

    const price = document.createElement("span");
    price.className = "price";
    price.innerHTML = peso(d.price);

    const btn = document.createElement("button");
    btn.className = "add";
    btn.textContent = "Add";
    btn.addEventListener("click", () => addToCart(d));

    const foot = document.createElement("div");
    foot.className = "dish-foot";
    foot.append(price, btn);

    const body = document.createElement("div");
    body.className = "dish-body";
    body.append(name, desc, foot);

    art.append(tile, body);
    grid.appendChild(art);
  });
}

function renderCart() {
  const entries = validEntries();
  const count = cartCount();
  const total = cartTotalValue();

  cartBadge.hidden = count === 0;
  cartBadge.textContent = count;
  bar.hidden = count === 0;
  barCount.textContent = count + (count === 1 ? " item" : " items");
  barAmount.innerHTML = peso(total);
  cartFoot.hidden = count === 0;
  cartTotal.innerHTML = peso(total);
  cartFoot.querySelector(".totals")?.remove();

  if (count === 0) {
    cartBody.innerHTML = `
      <div class="empty">
        <div class="empty-icon" aria-hidden="true">${MOTIFS.plate}</div>
        <h3 class="empty-title">Your tray is empty</h3>
        <p class="empty-sub">The adobo won't order itself. Go on.</p>
        <button class="empty-btn" id="emptyBtn">Browse the menu</button>
      </div>`;
    document.getElementById("emptyBtn").addEventListener("click", closeCart);
    return;
  }

  cartBody.innerHTML = "";
  const list = document.createElement("div");
  list.className = "cart-list";

  entries.forEach(([id, qty]) => {
    const dish = itemById(id);
    const item = document.createElement("div");
    item.className = "cart-item";
    item.innerHTML = `
      <div class="cart-item-top">
        <span class="cart-item-name">${dish.name}</span>
        <span class="cart-item-unit">${peso(dish.price)} each</span>
      </div>
      <div class="cart-item-bottom">
        <span class="stepper">
          <button class="step-btn" data-id="${dish.id}" data-op="dec" aria-label="Decrease ${dish.name}">&#8722;</button>
          <span class="step-qty" aria-label="Quantity">${qty}</span>
          <button class="step-btn" data-id="${dish.id}" data-op="inc" aria-label="Increase ${dish.name}">+</button>
        </span>
        <button class="remove" data-id="${dish.id}" aria-label="Remove ${dish.name} from order">Remove</button>
      </div>
      <div class="cart-item-line">
        <span class="cart-item-total">${peso(dish.price * qty)}</span>
      </div>`;
    list.appendChild(item);
  });
  cartBody.appendChild(list);

  const totals = document.createElement("div");
  totals.className = "totals";
  totals.innerHTML = `
    <div class="totals-row"><span>Subtotal</span><span>${peso(total)}</span></div>
    <div class="totals-row"><span>Pickup ready</span><span>~20 min</span></div>`;
  cartFoot.insertBefore(totals, cartFoot.querySelector(".cart-total"));
}

function addToCart(dish) {
  cart[dish.id] = (cart[dish.id] || 0) + 1;
  save();
  renderCart();
  showToast(dish.name + " added to your order");
}

function setQty(id, op) {
  const qty = cart[id] || 0;
  if (op === "add") cart[id] = qty + 1;
  else if (qty <= 1) delete cart[id];
  else cart[id] = qty - 1;
  save();
  renderCart();
}

function removeItem(id) {
  delete cart[id];
  save();
  renderCart();
}

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2200);
}

function openCart() {
  renderCart();
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  backdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  backdrop.hidden = true;
  document.body.style.overflow = "";
}

function goToCheckout() {
  const count = cartCount();
  if (count === 0) {
    showToast("Add something to your tray first");
    return;
  }
  window.location.href = "cart.html";
}

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("barBtn").addEventListener("click", openCart);
document.getElementById("cartClose").addEventListener("click", closeCart);
backdrop.addEventListener("click", closeCart);
document.getElementById("checkoutBtn").addEventListener("click", goToCheckout);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && cartPanel.classList.contains("open")) closeCart();
});

cartBody.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  if (btn.classList.contains("step-btn")) {
    setQty(+btn.dataset.id, btn.dataset.op === "inc" ? "add" : "remove");
  } else if (btn.classList.contains("remove")) {
    removeItem(+btn.dataset.id);
  }
});

renderChips();
renderMenu();
renderCart();
loadProducts().then(() => {
  renderChips();
  renderMenu();
  renderCart();
});