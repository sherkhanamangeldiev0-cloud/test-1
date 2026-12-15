const $ = (s) => document.querySelector(s);
const modal = $("dialog"),
  query = $("#query"),
  sort = $("#sort");
const icons = {
  heart: "M12 21 3 12C-3 4 7 0 12 6C17 0 27 4 21 12Z",
  search: "M17 17 22 22M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0",
  bag: "M4 7H20L21 22H3ZM8 9V6a4 4 0 1 1 8 0V9",
};
const icon = (key) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  icons[key] +
  '"/></svg>';
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
const money = (n) => n.toLocaleString("en-US") + " сом";
const product = (id) => products.find((p) => p.id == id);
const photo = (p) =>
  '<div class="photo"><img src="' + p.id + '.webp" alt="' + p.name + '"></div>';
const price = (p) =>
  p.sale
    ? "<b>" + money(p.price) + "</b> <del>" + money(p.price + 2000) + "</del>"
    : money(p.price);
const type = (p) => (p.kids ? "Kids" : "Unisex") + " · " + p.surface;
const options = {
  Surface: ["Firm ground", "Multi-ground", "Turf", "Indoor"],
  Player: ["Men", "Women", "Kids"],
  Collection: ["Vapor", "Superfly", "Phantom", "Tiempo"],
  "Size (EU)": Array.from({ length: 15 }, (_, i) => i + 32),
  Price: ["Under 7,000 сом", "7,000–10,000 сом", "Over 10,000 сом"],
};
let products = [],
  stock = {},
  tab = "All boots",
  slide = 0;
let cart = JSON.parse(localStorage.cart || "{}"),
  saved = JSON.parse(localStorage.saved || "[]");
let token = sessionStorage.token || "";
async function api(route, data) {
  const response = await fetch(
    "/api/" + route,
    data
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: token },
          body: JSON.stringify(data),
        }
      : {},
  );
  const result = await response.json();
  if (!response.ok) throw Error(result.error);
  return result;
}
function show(html) {
  $("#panel").innerHTML = html;
  $("#error").textContent = "";
  modal.showModal();
  modal.scrollTop = 0;
}
modal.onclick = (e) => {
  if (e.target === modal && !modal.matches(":hover")) modal.close();
};
function hero(step = 0) {
  slide = (step + slide + 3) % 3;
  const p = product([7, 10, 8][slide]);
  $("#banner").innerHTML = `
    <img class="boot" alt="${p.name}" src="h${p.id}.webp">
    <div class="kicker">Featured collection</div>
    <h1>Nike ${["Mercurial", "Phantom", "Mercurial"][slide]}<br>${["Superfly 11", "6 High Pro", "Vapor 17"][slide]}</h1>
    <button class="cta" onclick="detail(${p.id})">Shop now <span>→</span></button>
    <div class="dots row">${[0, 1, 2].map((i) => `<button aria-label="Slide ${i + 1}" class="${slide === i ? "on" : ""}" onclick="hero(${i}-slide)"></button>`).join("")}</div>
    <div class="row controls"><button aria-label="Previous" onclick="hero(-1)">←</button><button aria-label="Next" onclick="hero(1)">→</button></div>`;
}
function filters() {
  $("#filters").innerHTML =
    '<div class="row"><strong>Filters</strong><button onclick="choose(\'All boots\')">Clear all</button></div>' +
    Object.entries(options)
      .map(
        (
          [key, values],
          i,
        ) => `<details ${i < 3 ? "open" : ""}><summary>${key}</summary>
    ${values.map((v) => `<label><input type="checkbox" name="${key}" value="${v}">${v}</label>`).join("")}</details>`,
      )
      .join("");
}
function choose(value) {
  tab = value;
  query.value = "";
  filters();
  if (options.Player.includes(value))
    $('#filters input[value="' + value + '"]').checked = true;
  render();
  $("#shop").scrollIntoView();
}
function matches(p, key, v) {
  if (key === "Surface") return p.surface === v;
  if (key === "Player") return p.kids === (v === "Kids");
  if (key === "Collection") return p.name.includes(v);
  if (key === "Price")
    return options.Price[p.price < 7000 ? 0 : p.price <= 10000 ? 1 : 2] === v;
  return stock[p.id + "-" + v] > 0;
}
function render() {
  $("#nav").innerHTML = ["All boots", "Men", "Women", "Kids", "New", "Sale"]
    .map(
      (v) =>
        `<button class="${tab === v ? "active" : ""}" onclick="choose('${v}')">${v}</button>`,
    )
    .join("");
  const selected = Object.keys(options).map((k) => [
    k,
    Array.from(
      document.querySelectorAll('input[name="' + k + '"]:checked'),
      (el) => el.value,
    ),
  ]);
  let list = products.filter(
    (p) =>
      (tab === "Wishlist"
        ? saved.includes(p.id)
        : tab === "Sale"
          ? p.sale
          : tab === "New"
            ? p.id >= 17
            : true) &&
      (p.name + " " + type(p))
        .toLowerCase()
        .includes(query.value.trim().toLowerCase()) &&
      selected.every(
        ([k, vs]) => !vs.length || vs.some((v) => matches(p, k, v)),
      ),
  );
  if (sort.selectedIndex)
    list.sort(
      (a, b) =>
        [0, a.price - b.price, b.price - a.price, b.id - a.id][
          sort.selectedIndex
        ],
    );
  $(".title h2").textContent =
    tab === "Wishlist"
      ? tab
      : tab === "Sale"
        ? "Sale boots"
        : tab === "New"
          ? "New arrivals"
          : "Football boots";
  $("#count").textContent = list.length + " products";
  $("#grid").innerHTML =
    list
      .map(
        (p) => `<article>
    <button class="product" onclick="detail(${p.id})">${photo(p)}
    ${p.sale ? '<span class="tag">Sale</span>' : p.id >= 17 ? '<span class="tag new">New</span>' : ""}
    <strong>${p.name}</strong><small>${type(p)}</small>${price(p)}</button>
    <button class="fav ${saved.includes(p.id) ? "saved" : ""}" aria-label="Save ${p.name}" aria-pressed="${saved.includes(p.id)}" onclick="favorite(${p.id})">${icon("heart")}</button>
    </article>`,
      )
      .join("") ||
    '<div style="grid-column:1/-1">No boots here yet. <button onclick="choose(\'All boots\')"><b>View all boots</b></button></div>';
  $(".bag").dataset.count = Object.values(cart).reduce((a, b) => a + b, 0);
}
function favorite(id) {
  saved = saved.includes(id) ? saved.filter((i) => i !== id) : [...saved, id];
  localStorage.saved = JSON.stringify(saved);
  render();
}
$("#filters").onchange = () => {
  if (options.Player.includes(tab)) tab = "All boots";
  render();
};
sort.onchange = render;
query.oninput = render;
query.onkeydown = (e) => {
  if (e.key === "Enter") $("#shop").scrollIntoView();
};
function detail(id, size) {
  const p = product(id),
    sku = id + "-" + size;
  const sizes = Object.keys(stock)
    .filter((k) => k.startsWith(id + "-"))
    .map((k) => Number(k.split("-")[1]))
    .sort((a, b) => a - b);
  show(`${photo(p)}<h2>${p.name}</h2>${price(p)}
    <p>${type(p)} · Designed for ${["dry natural grass", "natural and artificial grass", "short artificial turf", "smooth indoor courts"][options.Surface.indexOf(p.surface)]}.</p>
    <strong>Select EU size</strong><div class="sizes">${sizes.map((s) => `<button class="${size === s ? "chosen" : ""}" ${stock[id + "-" + s] > (cart[id + "-" + s] || 0) ? "" : "disabled"} onclick="detail(${id},${s})">${s}</button>`).join("")}</div>
    <details><summary>Size guide</summary><p>Measure heel to longest toe while standing. Approximate foot lengths in cm. Choose the larger size between measurements.</p>
    ${sizes.map((s) => "EU " + s + " · " + ((s * 2) / 3 - 1.5).toFixed(1) + " cm").join("<br>")}</details>
    <button class="primary" ${size ? "" : "disabled"} onclick="changeQty('${sku}',1)">Add to bag</button>`);
}
function changeQty(sku, n) {
  const qty = (cart[sku] || 0) + n;
  if (qty <= 0) delete cart[sku];
  else if (qty <= stock[sku]) cart[sku] = qty;
  localStorage.cart = JSON.stringify(cart);
  render();
  bag();
}
const subtotal = () =>
  Object.entries(cart).reduce(
    (a, [sku, n]) => a + n * product(sku.split("-")[0]).price,
    0,
  );
const total = () => subtotal() + (subtotal() >= 10000 ? 0 : 300);
const totals = () =>
  `<p>Subtotal · ${money(subtotal())}<br>Delivery · ${subtotal() >= 10000 ? "Free" : "300 сом"}</p><strong>Total · ${money(total())}</strong>`;
function bag() {
  show(
    "<h2>Shopping bag</h2>" +
      (subtotal()
        ? Object.entries(cart)
            .map(([sku, n]) => {
              const [id, size] = sku.split("-"),
                p = product(id);
              return `<div class="row line"><img src="${id}.webp" alt=""><div>${p.name}<small>EU ${size} · ${money(p.price * n)}</small>
    <button aria-label="Decrease" onclick="changeQty('${sku}',-1)">−</button> ${n}
    <button aria-label="Increase" ${n >= stock[sku] ? "disabled" : ""} onclick="changeQty('${sku}',1)">+</button>
    ${n > stock[sku] ? "<b>Only " + stock[sku] + " left</b>" : ""}</div><button onclick="changeQty('${sku}',-${n})">Remove</button></div>`;
            })
            .join("") +
          totals() +
          '<button class="primary" onclick="checkout()">Checkout</button>'
        : "<p>Your bag is empty.</p>") +
      '<button onclick="modal.close()">Continue shopping</button>',
  );
}
function form(route, fields, label) {
  return `<form onsubmit="submitForm(event,'${route}')">${fields.map(([name, title, type = "text"]) => `<label>${title}<input required maxlength="150" name="${name}" type="${type}"></label>`).join("")}<button class="primary">${label}</button></form>`;
}
function checkout() {
  show(
    '<h2>Checkout</h2><button onclick="bag()">Edit bag</button>' +
      totals() +
      "<p>Cash on delivery · Bishkek only</p>" +
      form(
        "orders",
        [
          ["name", "Full name"],
          ["phone", "Phone (digits only)", "tel"],
          ["address", "Street, building and apartment"],
        ],
        "Place order",
      ),
  );
}
async function submitForm(event, route) {
  event.preventDefault();
  const btn = event.target.querySelector("button");
  btn.disabled = true;
  const data = Object.fromEntries(new FormData(event.target));
  if (route === "orders") Object.assign(data, { items: cart, total: total() });
  try {
    const result = await api(route, data);
    if (route === "orders") {
      cart = {};
      localStorage.cart = "{}";
      localStorage.last = result.ref;
      render();
      show(
        `<h2>Order received</h2><p>Save your tracking code<br><strong>${result.ref}</strong></p>Pay ${money(result.total)} on delivery.<button class="primary" onclick="track()">Track order</button>`,
      );
    } else if (route === "track") {
      show(
        "<h2>Order status</h2>" + result.status + " · " + money(result.total),
      );
    } else {
      sessionStorage.token = token = result.token;
      account();
    }
  } catch (err) {
    $("#error").textContent = err.message;
  } finally {
    btn.disabled = false;
    if (route === "orders") {
      stock = await api("stock");
      render();
    }
  }
}
function track() {
  show(
    "<h2>Track order</h2>" +
      form("track", [["ref", "Tracking code"]], "Check status"),
  );
  $("input[name=ref]").value = localStorage.last || "";
}
async function account(register = false) {
  if (token) {
    try {
      const info = await api("history", {});
      show(
        '<h2>My orders</h2><p id="email"></p>' +
          (info.orders
            .map(
              ([ref, sum, status, date]) =>
                `<p>${date.slice(0, 10)} · ${status}<br>${ref} · ${money(sum)}</p>`,
            )
            .join("") || "<p>No orders yet.</p>") +
          '<button onclick="logout()">Sign out</button>',
      );
      $("#email").textContent = info.email;
      return;
    } catch {
      token = "";
    }
  }
  const label = register ? "Create account" : "Sign in";
  show(
    "<h2>" +
      label +
      "</h2>" +
      form(
        register ? "register" : "login",
        [
          ...(register ? [["name", "Full name"]] : []),
          ["email", "Email", "email"],
          ["password", "Password (8+ characters)", "password"],
        ],
        label,
      ) +
      `<button onclick="account(${!register})">${register ? "Sign in" : "Create account"}</button>`,
  );
}
async function logout() {
  await api("logout", {});
  sessionStorage.token = token = "";
  modal.close();
}
function help() {
  show(
    '<h2>Delivery & returns</h2><p>Delivery within Bishkek costs 300 сом and is free from 10,000 сом. Pay the courier in cash. Keep your tracking code to check order status.</p><p>Try boots indoors. To request a return within 14 days, keep the original box and order code and contact the courier using the number on your delivery receipt.</p><p>We store your delivery details to fulfill orders. Your bag and wishlist stay on this browser.</p><button onclick="track()">Track order</button>',
  );
}
async function start() {
  products = await (await fetch("catalog.json")).json();
  hero();
  filters();
  render();
  stock = await api("stock");
  render();
  if (location.hash === "#account") account();
}
start().catch(() =>
  show(
    '<h2>Store offline</h2><p>Could not load inventory.</p><button onclick="location.reload()">Retry</button>',
  ),
);
