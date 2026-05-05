// js/app.js — PlantShop main application logic

/* ---- Product Display State ---- */
const INITIAL_VISIBLE = 8;
let showAllProducts = false;
let searchQuery = "";

/* ---- Render Products ---- */
function renderProducts() {
  const grid = document.getElementById("productGrid");
  const seeMoreWrap = document.getElementById("seeMoreWrap");
  const seeMoreBtn = document.getElementById("seeMoreBtn");

  const query = searchQuery.toLowerCase().trim();

  // Each product appears exactly once — search by name only for precise results
  const filtered = query
    ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(query))
    : PRODUCTS;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-search">
        <span class="empty-icon">🌱</span>
        <p>No products found for "<strong>${query}</strong>"</p>
        <small>Try: Broccoli, Avocado, Honey, Mango, Spinach…</small>
      </div>`;
    if (seeMoreWrap) seeMoreWrap.style.display = "none";
    return;
  }

  // When searching show ALL matches. When not searching, respect showAll toggle.
  const toShow =
    query || showAllProducts ? filtered : filtered.slice(0, INITIAL_VISIBLE);

  grid.innerHTML = toShow
    .map(
      (p, i) => `
    <div class="product-card" style="animation: fadeInUp 0.5s ease ${i * 0.06}s both"
         onclick="openProductModal(${p.id})">
      <div class="product-img" style="background:${p.bgColor}">
        <img src="${p.image}" alt="${p.name}" loading="lazy"
          onerror="this.style.display='none';this.parentNode.style.fontSize='4rem';this.parentNode.textContent='${p.emoji}'"/>
      </div>
      <div class="product-info">
        <span class="product-badge badge-${p.badge}">${p.badgeLabel}</span>
        <div class="product-name">${p.name}</div>
        <div class="product-desc">${p.desc}</div>
        <div class="product-footer">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <button class="add-btn"
            onclick="event.stopPropagation(); Cart.add(PRODUCTS.find(x => x.id === ${p.id}))">
            + Cart
          </button>
        </div>
      </div>
    </div>
  `,
    )
    .join("");

  // Show See More only when not searching and there are hidden products
  if (seeMoreWrap) {
    const needsToggle = !query && PRODUCTS.length > INITIAL_VISIBLE;
    seeMoreWrap.style.display = needsToggle ? "flex" : "none";
    if (seeMoreBtn) {
      const remaining = PRODUCTS.length - INITIAL_VISIBLE;
      seeMoreBtn.textContent = showAllProducts
        ? "See Less ↑"
        : `See More Products (+${remaining} more) ↓`;
    }
  }
}

/* ---- Search Bar ---- */
function initSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;

  input.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    showAllProducts = false;
    renderProducts();
  });

  // Clear on Escape key
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      input.value = "";
      searchQuery = "";
      showAllProducts = false;
      renderProducts();
    }
  });
}

/* ---- See More Button ---- */
function initSeeMore() {
  const btn = document.getElementById("seeMoreBtn");
  if (!btn) return;
  btn.addEventListener("click", () => {
    showAllProducts = !showAllProducts;
    renderProducts();
    if (!showAllProducts) {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    }
  });
}

/* ---- Product Detail Modal ---- */
let modalQty = 1;

function openProductModal(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) return;
  modalQty = 1;

  document.getElementById("modalContent").innerHTML = `
    <div class="modal-img-wrap" style="background:${p.bgColor}">
      <img src="${p.image}" alt="${p.name}" class="modal-img"
        onerror="this.style.display='none';this.parentNode.style.fontSize='5rem';this.parentNode.style.display='flex';this.parentNode.style.alignItems='center';this.parentNode.style.justifyContent='center';this.parentNode.textContent='${p.emoji}'"/>
    </div>
    <div class="modal-body">
      <div class="modal-badge">
        <span class="product-badge badge-${p.badge}">${p.badgeLabel}</span>
      </div>
      <h2 class="modal-name">${p.name}</h2>
      <p class="modal-desc">${p.longDesc}</p>
      <div class="modal-meta">
        <span class="meta-pill">&#9878;&#65039; ${p.weight}</span>
        <span class="meta-pill">&#128205; ${p.origin}</span>
        <span class="meta-pill">&#127991;&#65039; ${p.category}</span>
      </div>
      <div class="modal-price-row">
        <span class="modal-price" id="modalPrice">$${p.price.toFixed(2)}</span>
        <div class="modal-qty">
          <button onclick="changeModalQty(-1, ${p.price})">&#8722;</button>
          <span id="modalQtyDisplay">1</span>
          <button onclick="changeModalQty(+1, ${p.price})">+</button>
        </div>
      </div>
      <button class="btn-primary modal-add-btn" onclick="addModalItemToCart(${p.id})">
        &#128722; Add to Cart
      </button>
    </div>
  `;

  document.getElementById("modalOverlay").classList.add("active");
  document.body.style.overflow = "hidden";
}

function changeModalQty(delta, price) {
  modalQty = Math.max(1, modalQty + delta);
  document.getElementById("modalQtyDisplay").textContent = modalQty;
  document.getElementById("modalPrice").textContent =
    "$" + (price * modalQty).toFixed(2);
}

function addModalItemToCart(id) {
  const p = PRODUCTS.find((x) => x.id === id);
  for (let i = 0; i < modalQty; i++) Cart.add(p);
  closeModal();
}

function closeModal() {
  document.getElementById("modalOverlay").classList.remove("active");
  document.body.style.overflow = "";
}

/* ---- Navbar ---- */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navLinks = document.getElementById("nav-links");

  window.addEventListener(
    "scroll",
    () => {
      navbar.classList.toggle("scrolled", window.scrollY > 30);
      highlightNavLink();
    },
    { passive: true },
  );

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("open");
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("open");
      navLinks.classList.remove("open");
    });
  });
}

function highlightNavLink() {
  const scrollY = window.scrollY + 100;
  ["home", "about", "shop", "contact"].forEach((id) => {
    const el = document.getElementById(id);
    const link = document.querySelector(`.nav-link[href="#${id}"]`);
    if (!el || !link) return;
    link.classList.toggle(
      "active",
      scrollY >= el.offsetTop && scrollY < el.offsetTop + el.offsetHeight,
    );
  });
}

/* ---- Scroll Reveal ---- */
function observeReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 },
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

/* ---- Contact Form ---- */
function initContactForm() {
  document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const btn = e.target.querySelector("button");
    btn.textContent = "\u2705 Sent! We\u2019ll be in touch.";
    btn.style.background = "var(--green-mid)";
    setTimeout(() => {
      btn.textContent = "Send Message \u2192";
      btn.style.background = "";
      e.target.reset();
    }, 3000);
  });
}

/* ---- Checkout Success ---- */
function showCheckoutSuccess() {
  Cart.closeSidebar();
  setTimeout(() => {
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.45);animation:fadeIn .3s ease;padding:20px";
    overlay.innerHTML = `
      <div style="background:#faf8f2;border-radius:24px;padding:48px 40px;max-width:420px;width:100%;text-align:center;animation:slideUp .4s cubic-bezier(.4,0,.2,1);box-shadow:0 20px 60px rgba(0,0,0,.2)">
        <div style="font-size:4rem;margin-bottom:16px">\u2705</div>
        <h2 style="font-family:'Playfair Display',serif;font-size:1.8rem;color:#1a2e17;margin-bottom:12px">Order Placed!</h2>
        <p style="color:#7a8c74;line-height:1.7;margin-bottom:28px">Thank you for your order. Your fresh organic goodies are on their way! \uD83C\uDF3F</p>
        <button id="closeSuccess" style="background:#2d5a27;color:#fff;border:none;border-radius:50px;padding:14px 36px;font-family:'DM Sans',sans-serif;font-size:1rem;font-weight:600;cursor:pointer;width:100%">Continue Shopping \u2192</button>
      </div>
    `;
    document.body.appendChild(overlay);
    document.getElementById("closeSuccess").onclick = () => {
      overlay.style.opacity = "0";
      overlay.style.transition = "opacity .2s ease";
      setTimeout(() => overlay.remove(), 200);
    };
  }, 400);
}

/* ---- Init ---- */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  initSearch();
  initSeeMore();
  initNavbar();
  initContactForm();

  document
    .getElementById("cartBtn")
    .addEventListener("click", Cart.openSidebar);
  document
    .getElementById("closeCart")
    .addEventListener("click", Cart.closeSidebar);
  document
    .getElementById("cartOverlay")
    .addEventListener("click", Cart.closeSidebar);
  document
    .getElementById("checkoutBtn")
    .addEventListener("click", showCheckoutSuccess);
  document.getElementById("modalClose").addEventListener("click", closeModal);
  document.getElementById("modalOverlay").addEventListener("click", (e) => {
    if (e.target === document.getElementById("modalOverlay")) closeModal();
  });

  setTimeout(() => {
    document
      .querySelectorAll(".about-card, .stat, .about-text h2, .about-text p")
      .forEach((el) => el.classList.add("reveal"));
    document
      .querySelectorAll(
        ".contact-info h2, .contact-info p, .contact-details div, .contact-form input, .contact-form textarea, .contact-form button",
      )
      .forEach((el) => el.classList.add("reveal"));
    observeReveal();
  }, 100);
});
