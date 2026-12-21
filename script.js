// ==============================
// ZYPTOL HOME - JAVASCRIPT
// ==============================

const $id = (id) => document.getElementById(id);
const WA_NUMBER = "918979060374";
const CONFIG = window.ZYPTOL_CONFIG;
let activeCoupon = "";

// ---------- PRODUCT CATALOG (read from the Shop section) ----------
const catalog = {};
document.querySelectorAll("#shop .product-card").forEach((card) => {
  const name = card.querySelector(".add-to-cart").dataset.product;
  catalog[name] = {
    name,
    img: card.querySelector("img").getAttribute("src"),
    category: card.querySelector(".product-category").textContent,
    price: CONFIG.products[name]?.price || 0,
    desc: card.querySelector(".product-info > p:not(.product-category)").textContent
  };
});

// ---------- REFILL POUCHES (also sold from the cart) ----------
const refillFiles = { "Floor Cleaner": "floor", "Toilet Cleaner": "toilet", "Dishwash Gel": "dishwash", "Glass Cleaner": "glass", "Hand Wash": "handwash" };
const refillNames = [];
Object.keys(refillFiles).forEach((base) => {
  const name = base + " Refill Pouch";
  refillNames.push(name);
  catalog[name] = { name, img: "images/refill-" + refillFiles[base] + ".webp", category: "REFILL POUCH", price: CONFIG.products[base]?.refillPrice || 0, desc: "Refill your existing " + base + " bottle. Reuse and refill." };
});

document.querySelectorAll("[data-price-product]").forEach((el) => { const p = catalog[el.dataset.priceProduct]; if (p) el.textContent = "₹" + p.price; });

// ---------- CART STATE ----------
let cart = [];
try { cart = JSON.parse(localStorage.getItem("zyptolCart") || "[]").filter((i) => catalog[i.name]); } catch (e) { cart = []; }
const saveCart = () => { try { localStorage.setItem("zyptolCart", JSON.stringify(cart)); } catch (e) {} };
const totalItems = () => cart.reduce((n, i) => n + i.qty, 0);

function addToCart(name) {
  const found = cart.find((i) => i.name === name);
  if (found) found.qty++; else cart.push({ name, qty: 1 });
  renderCart();
  const btn = $id("open-cart");
  btn.classList.remove("bump"); void btn.offsetWidth; btn.classList.add("bump");
}
function changeQty(name, delta) {
  const item = cart.find((i) => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.name !== name);
  renderCart();
}
function removeFromCart(name) { cart = cart.filter((i) => i.name !== name); renderCart(); }

const rupee = (amount) => "₹" + Math.round(amount).toLocaleString("en-IN");

function calculateTotals() {
  const subtotal = cart.reduce((sum, item) => sum + (catalog[item.name]?.price || 0) * item.qty, 0);
  const coupon = CONFIG.coupons[activeCoupon];
  let couponDiscount = 0;
  if (coupon && subtotal >= coupon.minOrder) {
    couponDiscount = coupon.type === "percent" ? subtotal * coupon.value / 100 : coupon.value;
    couponDiscount = Math.min(couponDiscount, subtotal);
  }
  const method = $id("payment-method").value;
  const eligibleAmount = subtotal - couponDiscount;
  let paymentAdjustment = 0;
  if (method === "UPI") paymentAdjustment = -(eligibleAmount * (CONFIG.payment.UPI.discount || 0));
  if (method === "Credit") paymentAdjustment = eligibleAmount * (CONFIG.payment.Credit.surcharge || 0);
  const delivery = subtotal >= CONFIG.freeDeliveryThreshold ? 0 : (subtotal > 0 ? CONFIG.deliveryFee : 0);
  const grandTotal = Math.max(0, eligibleAmount + paymentAdjustment + delivery);
  $id("subtotal").textContent = rupee(subtotal);
  $id("coupon-discount").textContent = "−" + rupee(couponDiscount);
  $id("payment-adjustment").textContent = (paymentAdjustment < 0 ? "−" : "+") + rupee(Math.abs(paymentAdjustment));
  $id("delivery-fee").textContent = rupee(delivery);
  $id("grand-total").textContent = rupee(grandTotal);
  return { subtotal, couponDiscount, paymentAdjustment, delivery, grandTotal };
}

function renderCart() {
  const n = totalItems();
  $id("cart-count").textContent = n;
  $id("mobile-cart-count").textContent = n;
  $id("cart-head-count").textContent = "(" + n + ")";
  $id("cart-total-items").textContent = n;
  $id("cart-foot").hidden = n === 0;

  const box = $id("cart-items");
  if (cart.length === 0) {
    box.innerHTML = '<div class="cart-empty"><p>Your cart is empty.</p><button type="button" class="primary-button" id="cart-browse">Browse Products</button></div>';
  } else {
    box.innerHTML = cart.map((i) => {
      const p = catalog[i.name];
      return '<div class="cart-item">' +
        '<img src="' + p.img + '" alt="' + p.name + '">' +
        '<div><h3>' + p.name + '</h3><small>' + p.category + '</small>' +
        '<div class="qty"><button type="button" data-act="dec" data-name="' + p.name + '" aria-label="Decrease">&minus;</button>' +
        '<span>' + i.qty + '</span>' +
        '<button type="button" data-act="inc" data-name="' + p.name + '" aria-label="Increase">+</button></div></div>' +
        '<button type="button" class="remove-item" data-act="remove" data-name="' + p.name + '">Remove</button></div>';
    }).join("");
  }

  const totals = calculateTotals();
  const method = $id("payment-method").value;
  const paymentLabel = method === "UPI" ? "UPI Discount" : method === "Credit" ? "Credit Card Surcharge" : "Payment Adjustment";
  const paymentValue = (totals.paymentAdjustment < 0 ? "−" : "+") + rupee(Math.abs(totals.paymentAdjustment));
  const orderLines = cart.map((item, index) => {
    const product = catalog[item.name];
    return [
      (index + 1) + ". *" + item.name + "*",
      "   ├ Quantity: " + item.qty,
      "   ├ Unit Price: " + rupee(product.price),
      "   └ Amount: *" + rupee(product.price * item.qty) + "*"
    ].join("\n");
  }).join("\n\n");
  const separator = "━━━━━━━━━━━━━━━━━━━━";
  const msg = [
    "🧾 *ZYPTOL HOME*\n       *ORDER SUMMARY*\n" + separator,
    "Hello Zyptol Home! 🌿\n\nI would like to place the following order:",
    "🛍️ *ORDER DETAILS*\n\n" + orderLines,
    separator + "\n💰 *BILL SUMMARY*\n" + separator + "\n\n" +
      "Subtotal: " + rupee(totals.subtotal) + "\n" +
      "Coupon: " + (activeCoupon || "None") + "\n" +
      "Coupon Discount: −" + rupee(totals.couponDiscount),
    "💳 *PAYMENT DETAILS*\n\n" +
      "Payment Method: " + method + "\n" +
      paymentLabel + ": " + paymentValue + "\n" +
      "Delivery Charges: +" + rupee(totals.delivery),
    separator + "\n✅ *TOTAL AMOUNT PAYABLE*\n             *" + rupee(totals.grandTotal) + "*\n" + separator,
    "Thank you for choosing *Zyptol Home!* 🌱\nWe appreciate your order. 💚"
  ].join("\n\n");
  $id("cart-order").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);
  saveCart();
}

function syncScroll() {
  const open = $id("cart-drawer").classList.contains("open") || !$id("collection-overlay").hidden || !$id("combo-overlay").hidden;
  document.body.classList.toggle("no-scroll", open);
}

// ---------- OPEN / CLOSE CART ----------
function openCart() {
  $id("cart-overlay").hidden = false;
  $id("cart-drawer").classList.add("open");
  $id("cart-drawer").setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}
function closeCart() {
  $id("cart-overlay").hidden = true;
  $id("cart-drawer").classList.remove("open");
  $id("cart-drawer").setAttribute("aria-hidden", "true");
  syncScroll();
}
$id("open-cart").addEventListener("click", openCart);
$id("open-cart-mobile").addEventListener("click", openCart);
$id("cart-close").addEventListener("click", closeCart);
$id("cart-overlay").addEventListener("click", closeCart);
$id("cart-clear").addEventListener("click", () => { cart = []; renderCart(); });
$id("apply-coupon").addEventListener("click", () => {
  const code = $id("coupon-code").value.trim().toUpperCase();
  const coupon = CONFIG.coupons[code];
  const subtotal = cart.reduce((sum, item) => sum + (catalog[item.name]?.price || 0) * item.qty, 0);
  if (!code) {
    activeCoupon = "";
    $id("coupon-message").textContent = "Enter a coupon code.";
  } else if (!coupon) {
    activeCoupon = "";
    $id("coupon-message").textContent = "Invalid coupon code.";
  } else if (subtotal < coupon.minOrder) {
    activeCoupon = "";
    $id("coupon-message").textContent = "This coupon requires a minimum order of " + rupee(coupon.minOrder) + ".";
  } else {
    activeCoupon = code;
    $id("coupon-message").textContent = coupon.description + " applied!";
  }
  renderCart();
});
$id("payment-method").addEventListener("change", renderCart);
$id("coupon-code").addEventListener("input", () => {
  if (activeCoupon && $id("coupon-code").value.trim().toUpperCase() !== activeCoupon) {
    activeCoupon = "";
    $id("coupon-message").textContent = "";
    renderCart();
  }
});

$id("cart-items").addEventListener("click", (e) => {
  if (e.target.id === "cart-browse") { closeCart(); $id("shop").scrollIntoView({ behavior: "smooth" }); return; }
  const b = e.target.closest("[data-act]");
  if (!b) return;
  if (b.dataset.act === "inc") changeQty(b.dataset.name, 1);
  if (b.dataset.act === "dec") changeQty(b.dataset.name, -1);
  if (b.dataset.act === "remove") removeFromCart(b.dataset.name);
});

// ---------- ADD TO CART BUTTONS (page + popup) ----------
document.addEventListener("click", (e) => {
  const button = e.target.closest(".add-to-cart");
  if (!button) return;
  addToCart(button.dataset.product);
  const original = "Add to Cart";
  button.textContent = "Added ✓";
  button.classList.add("added");
  setTimeout(() => { button.textContent = original; button.classList.remove("added"); }, 1200);
});

// ---------- ROOM / CONCERN POPUPS ----------
const collections = {
  kitchen:  { eyebrow: "SHOP BY ROOM", title: "Kitchen", sub: "Essentials for a fresh, clean kitchen.", items: ["Dishwash Gel", "Hand Wash", "Floor Cleaner"] },
  bathroom: { eyebrow: "SHOP BY ROOM", title: "Bathroom", sub: "Everything for a clean, fresh bathroom.", items: ["Toilet Cleaner", "Hand Wash", "Glass Cleaner", "Floor Cleaner"] },
  living:   { eyebrow: "SHOP BY ROOM", title: "Living Room", sub: "Keep your living space bright and tidy.", items: ["Floor Cleaner", "Glass Cleaner"] },
  grease:   { eyebrow: "SHOP BY CONCERN", title: "Grease & Kitchen Mess", sub: "Made for everyday kitchen cleaning.", items: ["Dishwash Gel", "Floor Cleaner"] },
  stains:   { eyebrow: "SHOP BY CONCERN", title: "Everyday Stains", sub: "For the stains that show up every day.", items: ["Toilet Cleaner", "Floor Cleaner", "Dishwash Gel"] },
  dust:     { eyebrow: "SHOP BY CONCERN", title: "Dust & Surfaces", sub: "For clear glass and clean surfaces.", items: ["Glass Cleaner", "Floor Cleaner"] },
  refills:  { eyebrow: "REFILL. REUSE. REPEAT.", title: "Refill Pouches", sub: "Refill your existing bottle from a Zyptol Home pouch.", items: refillNames },
  daily:    { eyebrow: "SHOP BY CONCERN", title: "Daily Home Cleaning", sub: "The full everyday collection.", items: ["Dishwash Gel", "Hand Wash", "Glass Cleaner", "Toilet Cleaner", "Floor Cleaner"] }
};

// Show the real product count on every room / concern tab
const countLabel = (n) => n + (n === 1 ? " product" : " products");
document.querySelectorAll("[data-collection]").forEach((el) => {
  const c = collections[el.dataset.collection];
  const tag = el.querySelector("span");
  if (!c || !tag) return;
  tag.textContent = el.classList.contains("room-card")
    ? countLabel(c.items.length) + " · Explore →"
    : countLabel(c.items.length) + " →";
});

function openCollection(key) {
  const c = collections[key];
  if (!c) return;
  $id("collection-eyebrow").textContent = c.eyebrow + " · " + countLabel(c.items.length).toUpperCase();
  $id("collection-title").textContent = c.title;
  $id("collection-sub").textContent = c.sub;
  $id("collection-grid").className = "collection-grid" + (c.items.length === 5 ? " five" : "");
  $id("collection-grid").innerHTML = c.items.map((name) => {
    const p = catalog[name];
    return '<article class="product-card"><img src="' + p.img + '" alt="' + p.name + '">' +
      '<div class="product-info"><p class="product-category">' + p.category + '</p><h3>' + p.name + '</h3><p>' + p.desc + '</p>' +
      '<div class="product-bottom"><span>₹' + p.price + '</span><button class="add-to-cart" data-product="' + p.name + '">Add to Cart</button></div></div></article>';
  }).join("");
  $id("collection-overlay").hidden = false;
  document.body.classList.add("no-scroll");
}
function closeCollection() {
  $id("collection-overlay").hidden = true;
  syncScroll();
}
document.querySelectorAll("[data-collection]").forEach((el) => {
  el.addEventListener("click", (e) => { e.preventDefault(); openCollection(el.dataset.collection); });
});
$id("collection-close").addEventListener("click", closeCollection);
$id("collection-overlay").addEventListener("click", (e) => { if (e.target.id === "collection-overlay") closeCollection(); });
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if ($id("cart-drawer").classList.contains("open")) closeCart();
  else if (!$id("combo-overlay").hidden) closeCombo();
  else closeCollection();
});

// ---------- REFILL BUTTON ----------
$id("open-refills").addEventListener("click", (e) => { e.preventDefault(); openCollection("refills"); });

// ---------- COMBO BUILDER ----------
const comboNames = Object.keys(refillFiles);
let combo = {};
const comboTotal = () => Object.values(combo).reduce((a, b) => a + b, 0);

function renderCombo() {
  $id("combo-grid").innerHTML = comboNames.map((name) => {
    const p = catalog[name], q = combo[name] || 0;
    return '<article class="combo-card' + (q ? " selected" : "") + '"><img src="' + p.img + '" alt="' + p.name + '">' +
      '<div class="product-info"><p class="product-category">' + p.category + '</p><h3>' + p.name + '</h3>' +
      '<div class="qty"><button type="button" data-cact="dec" data-name="' + p.name + '" aria-label="Decrease">&minus;</button><span>' + q + '</span>' +
      '<button type="button" data-cact="inc" data-name="' + p.name + '" aria-label="Increase">+</button></div></div></article>';
  }).join("");
  const n = comboTotal();
  $id("combo-count").textContent = n + (n === 1 ? " item selected" : " items selected");
  $id("combo-add").disabled = n < 2;
  const offer = document.querySelector(".combo-offer");
  $id("combo-offer").textContent = offer ? "Combo offer: " + offer.textContent.trim() : "";
}
function openCombo(preselect) {
  if (preselect && !combo[preselect]) combo[preselect] = 1;
  renderCombo();
  $id("combo-overlay").hidden = false;
  syncScroll();
}
function closeCombo() { $id("combo-overlay").hidden = true; syncScroll(); }

$id("open-combo").addEventListener("click", (e) => { e.preventDefault(); openCombo(); });
document.querySelectorAll(".combo-add").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    openCombo(el.closest(".product-card").querySelector(".add-to-cart").dataset.product);
  });
});
$id("combo-grid").addEventListener("click", (e) => {
  const b = e.target.closest("[data-cact]");
  if (!b) return;
  const name = b.dataset.name;
  combo[name] = Math.max(0, (combo[name] || 0) + (b.dataset.cact === "inc" ? 1 : -1));
  if (!combo[name]) delete combo[name];
  renderCombo();
});
$id("combo-add").addEventListener("click", () => {
  Object.keys(combo).forEach((name) => { for (let i = 0; i < combo[name]; i++) addToCart(name); });
  combo = {};
  closeCombo();
  openCart();
});
$id("combo-close").addEventListener("click", closeCombo);
$id("combo-overlay").addEventListener("click", (e) => { if (e.target.id === "combo-overlay") closeCombo(); });

renderCart();


// SMOOTH SCROLL FOR NAVIGATION
document.querySelectorAll('a[href^="#"]').forEach((link) => {

  link.addEventListener("click", (event) => {

    const targetId = link.getAttribute("href");

    if (targetId.length > 1) {

      const target = document.querySelector(targetId);

      if (target) {
        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth"
        });

      }

    }

  });

});


// ==============================
// WHATSAPP CONTACT + LAUNCH COUNTDOWN
// ==============================
document.querySelectorAll(".wa-link").forEach((el) => {
  el.href = "https://wa.me/" + WA_NUMBER + "?text=" +
    encodeURIComponent("Hello Zyptol Home! I would like to know more about your products. Please share more details.");
  el.target = "_blank";
  el.rel = "noopener noreferrer";
});
document.getElementById("footerNumber").textContent = "WhatsApp: +91 89790 60374";

const LAUNCH = new Date("2027-01-04T00:00:00+05:30").getTime();
const pad = (n) => String(n).padStart(2, "0");
let timer;
function tick() {
  const remaining = Math.max(0, LAUNCH - Date.now());
  const total = Math.floor(remaining / 1000);
  document.getElementById("days").textContent = pad(Math.floor(total / 86400));
  document.getElementById("hours").textContent = pad(Math.floor((total % 86400) / 3600));
  document.getElementById("minutes").textContent = pad(Math.floor((total % 3600) / 60));
  document.getElementById("seconds").textContent = pad(total % 60);
  if (remaining === 0) {
    clearInterval(timer);
    document.getElementById("cdLabel").textContent = "The wait is over";
    document.getElementById("cdNote").hidden = true;
    document.getElementById("cdLive").hidden = false;
  }
}
tick();
if (Date.now() < LAUNCH) timer = setInterval(tick, 1000);
