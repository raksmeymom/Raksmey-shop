// js/cart.js — Shopping cart logic

const Cart = (() => {
  let items = []; // { product, qty }

  function getItem(id) {
    return items.find((i) => i.product.id === id);
  }

  function add(product) {
    const existing = getItem(product.id);
    if (existing) {
      existing.qty++;
    } else {
      items.push({ product, qty: 1 });
    }
    render();
    openSidebar();
    animateCartBtn();
  }

  function remove(id) {
    items = items.filter((i) => i.product.id !== id);
    render();
  }

  function updateQty(id, delta) {
    const existing = getItem(id);
    if (!existing) return;
    existing.qty += delta;
    if (existing.qty <= 0) remove(id);
    else render();
  }

  function total() {
    return items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  }

  function count() {
    return items.reduce((sum, i) => sum + i.qty, 0);
  }

  function render() {
    const container = document.getElementById("cartItems");
    const footer = document.getElementById("cartFooter");
    const totalEl = document.getElementById("cartTotal");
    const countEl = document.getElementById("cartCount");

    countEl.textContent = count();
    countEl.style.animation = "none";
    requestAnimationFrame(() => {
      countEl.style.animation = "pulse .4s ease";
    });

    if (items.length === 0) {
      container.innerHTML =
        '<p class="empty-cart">Your cart is empty \uD83C\uDF31</p>';
      footer.style.display = "none";
      return;
    }

    footer.style.display = "block";
    totalEl.textContent = "$" + total().toFixed(2);

    container.innerHTML = items
      .map(
        ({ product: p, qty }) => `
      <div class="cart-item" data-id="${p.id}">
        <div class="ci-img-wrap" style="background:${p.bgColor}">
          <img src="${p.image}" alt="${p.name}" class="ci-img"
            onerror="this.style.display='none';this.parentNode.style.fontSize='1.8rem';this.parentNode.textContent='${p.emoji}'"/>
        </div>
        <div class="ci-info">
          <div class="ci-name">${p.name}</div>
          <div class="ci-price">$${(p.price * qty).toFixed(2)}</div>
        </div>
        <div class="ci-controls">
          <button class="ci-btn" onclick="Cart.updateQty(${p.id}, -1)">&#8722;</button>
          <span class="ci-qty">${qty}</span>
          <button class="ci-btn" onclick="Cart.updateQty(${p.id}, +1)">+</button>
        </div>
      </div>
    `,
      )
      .join("");
  }

  function openSidebar() {
    document.getElementById("cartSidebar").classList.add("open");
    document.getElementById("cartOverlay").classList.add("active");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    document.getElementById("cartSidebar").classList.remove("open");
    document.getElementById("cartOverlay").classList.remove("active");
    document.body.style.overflow = "";
  }

  function animateCartBtn() {
    const btn = document.getElementById("cartBtn");
    btn.style.animation = "none";
    requestAnimationFrame(() => {
      btn.style.animation = "pulse .4s ease";
    });
  }

  return { add, remove, updateQty, openSidebar, closeSidebar };
})();
