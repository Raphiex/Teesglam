document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "2347054698415";

  /* =========================================================
     0. MOBILE NAVIGATION TOGGLE
  ========================================================= */
  const menuToggleBtn = document.getElementById("menuToggleBtn");
  const mainNav = document.getElementById("mainNav");

  function setMenuState(open) {
    if (!mainNav || !menuToggleBtn) return;
    mainNav.classList.toggle("open", open);
    menuToggleBtn.setAttribute("aria-expanded", String(open));
  }

  menuToggleBtn?.addEventListener("click", () => {
    const isOpen = !mainNav?.classList.contains("open");
    setMenuState(isOpen);
  });

  mainNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });

  /* =========================================================
     1. SHOP VARIANTS, SEARCH, CATEGORY FILTER & CART
  ========================================================= */
  let cart = JSON.parse(localStorage.getItem("teesglam_cart")) || [];

  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const openCartBtn = document.getElementById("openCartBtn");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const cartItemsEl = document.getElementById("cartItems");
  const cartCountEl = document.getElementById("cartCount");
  const cartSubtotalEl = document.getElementById("cartSubtotal");
  const proceedCheckoutBtn = document.getElementById("proceedCheckoutBtn");

  const checkoutModal = document.getElementById("checkoutModal");
  const closeCheckoutBtn = document.getElementById("closeCheckoutBtn");
  const deliveryZone = document.getElementById("deliveryZone");
  const paymentStructure = document.getElementById("paymentStructure");
  const modalSubtotal = document.getElementById("modalSubtotal");
  const modalDelivery = document.getElementById("modalDelivery");
  const modalGrandTotal = document.getElementById("modalGrandTotal");
  const checkoutForm = document.getElementById("checkoutForm");

  const shopSearchInput = document.getElementById("shopSearchInput");
  const shopEmptyResult = document.getElementById("shopEmptyResult");
  let activeCategoryFilter = "all";

  const formatNGN = (num) => "₦" + Math.round(Number(num)).toLocaleString("en-NG");

  function toggleCart(open) {
    if (!cartDrawer || !cartBackdrop) return;
    if (open) setMenuState(false);
    cartDrawer.classList.toggle("open", open);
    cartBackdrop.classList.toggle("open", open);
    cartDrawer.setAttribute("aria-hidden", String(!open));
  }

  function closeCheckoutModal() {
    if (!checkoutModal) return;
    checkoutModal.classList.remove("open");
    checkoutModal.setAttribute("aria-hidden", "true");
  }

  openCartBtn?.addEventListener("click", () => toggleCart(true));
  closeCartBtn?.addEventListener("click", () => toggleCart(false));
  cartBackdrop?.addEventListener("click", () => toggleCart(false));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      toggleCart(false);
      closeCheckoutModal();
      setMenuState(false);
    }
  });

  function renderCartItems() {
    if (!cartItemsEl) return;

    if (cart.length === 0) {
      cartItemsEl.innerHTML = `<p class="cart-empty">Your selection bag is currently empty.</p>`;
      return;
    }

    cartItemsEl.innerHTML = cart
      .map(
        (item, idx) => `
      <div class="cart-item">
        <img src="${item.img}" alt="${item.name}" />
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          ${item.variant ? `<span class="cart-item-variant">${item.variant}</span>` : ""}
          <span class="cart-item-price">${formatNGN(item.price)}</span>
          <div class="cart-qty-controls">
            <button type="button" class="qty-btn" data-action="dec" data-idx="${idx}" aria-label="Decrease quantity">−</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-action="inc" data-idx="${idx}" aria-label="Increase quantity">+</button>
            <button type="button" class="remove-item" data-action="rem" data-idx="${idx}">Remove</button>
          </div>
        </div>
      </div>
    `
      )
      .join("");
  }

  function saveAndRenderCart() {
    localStorage.setItem("teesglam_cart", JSON.stringify(cart));
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

    if (cartCountEl) cartCountEl.textContent = String(totalQty);
    if (cartSubtotalEl) cartSubtotalEl.textContent = formatNGN(subtotal);
    if (proceedCheckoutBtn) proceedCheckoutBtn.disabled = cart.length === 0;

    renderCartItems();
  }

  // Sync size & finish variant selectors with live price and cart button dataset
  function syncProductVariants(card) {
    const basePrice = Number(card.dataset.basePrice || 0);
    const sizeSelect = card.querySelector(".variant-size");
    const finishSelect = card.querySelector(".variant-finish");
    const priceEl = card.querySelector(".product-price");
    const addBtn = card.querySelector(".add-to-cart");

    const sizeMult = sizeSelect ? Number(sizeSelect.value) : 1;
    const finishMult = finishSelect ? Number(finishSelect.value) : 1;
    const computedPrice = Math.round(basePrice * sizeMult * finishMult);

    const sizeLabel = sizeSelect?.options[sizeSelect.selectedIndex]?.dataset.label || "";
    const finishLabel = finishSelect?.options[finishSelect.selectedIndex]?.dataset.label || "";
    const variantSummary = [sizeLabel, finishLabel].filter(Boolean).join(" • ");

    if (priceEl) priceEl.textContent = formatNGN(computedPrice);
    if (addBtn) {
      const baseId = addBtn.dataset.baseId || addBtn.dataset.id;
      addBtn.dataset.baseId = baseId;
      addBtn.dataset.id = `${baseId}-${sizeSelect?.selectedIndex ?? 0}-${finishSelect?.selectedIndex ?? 0}`;
      addBtn.dataset.price = String(computedPrice);
      addBtn.dataset.variant = variantSummary;
    }
  }

  document.querySelectorAll(".product-card").forEach((card) => {
    syncProductVariants(card);
    card.querySelectorAll(".variant-select").forEach((sel) => {
      sel.addEventListener("change", () => syncProductVariants(card));
    });
  });

  // Combined Category + Search Filtering
  function applyShopFilters() {
    const query = (shopSearchInput?.value || "").trim().toLowerCase();
    let visibleCount = 0;

    document.querySelectorAll(".product-card").forEach((card) => {
      const matchesCat = activeCategoryFilter === "all" || card.dataset.category === activeCategoryFilter;
      const searchableText = card.textContent.toLowerCase();
      const matchesSearch = !query || searchableText.includes(query);
      const show = matchesCat && matchesSearch;

      card.classList.toggle("hidden", !show);
      if (show) visibleCount += 1;
    });

    if (shopEmptyResult) {
      shopEmptyResult.style.display = visibleCount === 0 ? "block" : "none";
    }
  }

  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeCategoryFilter = pill.dataset.filter;
      applyShopFilters();
    });
  });

  shopSearchInput?.addEventListener("input", applyShopFilters);

  document.querySelectorAll(".add-to-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      const { id, name, price, img, variant } = btn.dataset;
      const existing = cart.find((item) => item.id === id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({
          id,
          name,
          variant: variant || "",
          price: Number(price),
          img,
          qty: 1
        });
      }
      saveAndRenderCart();
      toggleCart(true);
    });
  });

  cartItemsEl?.addEventListener("click", (e) => {
    const target = e.target.closest("button");
    if (!target) return;
    const idx = Number(target.dataset.idx);
    const action = target.dataset.action;
    if (Number.isNaN(idx) || !action || !cart[idx]) return;

    if (action === "inc") cart[idx].qty += 1;
    if (action === "dec") {
      cart[idx].qty -= 1;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
    }
    if (action === "rem") cart.splice(idx, 1);
    saveAndRenderCart();
  });

  // Checkout Modal Totals (100% Full Order Summary or 60% Fabrication Deposit Breakdown)
  function getOrderFinancials() {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const shipping = deliveryZone ? Number(deliveryZone.value) : 0;
    const fullOrderTotal = subtotal + shipping;
    const ratio = paymentStructure ? Number(paymentStructure.value) : 1;
    const payableNow = Math.round(fullOrderTotal * ratio);
    const balanceOnDelivery = fullOrderTotal - payableNow;
    return { subtotal, shipping, fullOrderTotal, ratio, payableNow, balanceOnDelivery };
  }

  function updateCheckoutTotals() {
    const { subtotal, shipping, payableNow, balanceOnDelivery } = getOrderFinancials();
    if (modalSubtotal) modalSubtotal.textContent = formatNGN(subtotal);
    if (modalDelivery) modalDelivery.textContent = formatNGN(shipping);
    if (modalGrandTotal) {
      modalGrandTotal.textContent =
        balanceOnDelivery > 0
          ? `${formatNGN(payableNow)} (Bal: ${formatNGN(balanceOnDelivery)})`
          : formatNGN(payableNow);
    }
  }

  proceedCheckoutBtn?.addEventListener("click", () => {
    toggleCart(false);
    updateCheckoutTotals();
    if (checkoutModal) {
      checkoutModal.classList.add("open");
      checkoutModal.setAttribute("aria-hidden", "false");
    }
  });

  closeCheckoutBtn?.addEventListener("click", closeCheckoutModal);

  checkoutModal?.addEventListener("click", (e) => {
    if (e.target === checkoutModal) closeCheckoutModal();
  });

  deliveryZone?.addEventListener("change", updateCheckoutTotals);
  paymentStructure?.addEventListener("change", updateCheckoutTotals);

  // Order Placement via WhatsApp (Backend-Free)
  checkoutForm?.addEventListener("submit", (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your selection bag is empty. Please add at least one item first.");
      return;
    }

    const { subtotal, shipping, fullOrderTotal, ratio, payableNow, balanceOnDelivery } = getOrderFinancials();
    const name = document.getElementById("custName")?.value.trim() || "";
    const email = document.getElementById("custEmail")?.value.trim() || "";
    const phone = document.getElementById("custPhone")?.value.trim() || "";
    const address = document.getElementById("custAddress")?.value.trim() || "";
    const notes = document.getElementById("custNotes")?.value.trim() || "";
    const deliveryLabel = deliveryZone?.options[deliveryZone.selectedIndex]?.text || "";
    const planLabel = ratio < 1 ? "60% Fabrication Deposit Breakdown" : "100% Full Order";
    const orderRef = "TG-ORD-" + Date.now().toString().slice(-6);

    const itemsText = cart
      .map(
        (i, idx) =>
          `${idx + 1}. ${i.name}${i.variant ? ` (${i.variant})` : ""} x${i.qty} — ${formatNGN(i.price * i.qty)}`
      )
      .join("%0A");

    let summaryLines =
      `*Items Subtotal:* ${formatNGN(subtotal)}%0A` +
      `*Delivery (${encodeURIComponent(deliveryLabel)}):* ${formatNGN(shipping)}%0A` +
      `*Estimated Total:* ${formatNGN(fullOrderTotal)}%0A` +
      `*Plan:* ${encodeURIComponent(planLabel)}`;

    if (ratio < 1) {
      summaryLines += `%0A*60% Initial Allocation:* ${formatNGN(payableNow)}%0A*Remaining Balance:* ${formatNGN(balanceOnDelivery)}`;
    }

    const waMsg =
      `Hello Teesglam Homes & Interiors, I would like to place an order:%0A%0A` +
      `*Order Ref:* ${orderRef}%0A` +
      `*Items:*%0A${itemsText}%0A%0A` +
      `${summaryLines}%0A%0A` +
      `*Customer:* ${encodeURIComponent(name)}%0A` +
      `*Phone:* ${encodeURIComponent(phone)}%0A` +
      `*Email:* ${encodeURIComponent(email)}%0A` +
      `*Delivery Address:* ${encodeURIComponent(address)}` +
      (notes ? `%0A*Notes:* ${encodeURIComponent(notes)}` : "");

    cart = [];
    saveAndRenderCart();
    checkoutForm.reset();
    closeCheckoutModal();

    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${waMsg}`, "_blank", "noopener");
  });

  saveAndRenderCart();

  /* =========================================================
     2. INTERACTIVE PROJECT COST ESTIMATOR
  ========================================================= */
  const spaceType = document.getElementById("spaceType");
  const areaRange = document.getElementById("areaRange");
  const areaDisplay = document.getElementById("areaDisplay");
  const scopeType = document.getElementById("scopeType");
  const tierBtns = document.querySelectorAll(".tier-btn");
  const currBtns = document.querySelectorAll(".currency-toggle button");
  const priceOutput = document.getElementById("priceOutput");
  const designFee = document.getElementById("designFee");
  const furnishFee = document.getElementById("furnishFee");
  const stylingFee = document.getElementById("stylingFee");
  const whatsappQuoteBtn = document.getElementById("whatsappQuoteBtn");

  const baseRatesNGN = {
    living: 135000,
    bedroom: 120000,
    kitchen: 185000,
    fullhome: 110000,
    commercial: 150000
  };

  const NGN_TO_USD = 1550;
  let activeTier = 1.45;
  let activeCurrency = "NGN";

  function formatCompact(val, curr) {
    if (curr === "NGN") {
      if (val >= 1000000) return `₦${(val / 1000000).toFixed(1)}M`;
      return `₦${Math.round(val / 1000)}K`;
    } else {
      const usd = val / NGN_TO_USD;
      if (usd >= 1000) return `$${(usd / 1000).toFixed(1)}K`;
      return `$${Math.round(usd)}`;
    }
  }

  function updateEstimate() {
    if (!areaRange || !spaceType || !scopeType) return;
    const sqm = Number(areaRange.value);
    const sqft = Math.round(sqm * 10.7639);
    if (areaDisplay) areaDisplay.textContent = `${sqm} sqm (${sqft.toLocaleString()} sq ft)`;

    const rate = baseRatesNGN[spaceType.value] || 110000;
    const scope = Number(scopeType.value);
    const lowEstimate = sqm * rate * activeTier * scope;
    const highEstimate = lowEstimate * 1.2;

    if (priceOutput) {
      priceOutput.textContent = `${formatCompact(lowEstimate, activeCurrency)} – ${formatCompact(highEstimate, activeCurrency)}`;
    }
    if (designFee) designFee.textContent = formatCompact(lowEstimate * 0.15, activeCurrency);
    if (furnishFee) furnishFee.textContent = formatCompact(lowEstimate * 0.65, activeCurrency);
    if (stylingFee) stylingFee.textContent = formatCompact(lowEstimate * 0.20, activeCurrency);

    if (whatsappQuoteBtn) {
      const spaceLabel = spaceType.options[spaceType.selectedIndex]?.text || spaceType.value;
      const quoteMsg = `Hello Teesglam Homes & Interiors, I generated an estimate on your site:%0A• Space: ${encodeURIComponent(spaceLabel)}%0A• Area: ${sqm} sqm%0A• Estimated Range: ${encodeURIComponent(priceOutput?.textContent || "")}`;
      whatsappQuoteBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${quoteMsg}`;
    }
  }

  tierBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tierBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTier = Number(btn.dataset.tier);
      updateEstimate();
    });
  });

  currBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCurrency = btn.dataset.curr;
      updateEstimate();
    });
  });

  spaceType?.addEventListener("change", updateEstimate);
  areaRange?.addEventListener("input", updateEstimate);
  scopeType?.addEventListener("change", updateEstimate);
  updateEstimate();

  /* =========================================================
     3. CONSULTATION BOOKING FORM
  ========================================================= */
  const bookingForm = document.getElementById("bookingForm");
  const formFeedback = document.getElementById("formFeedback");

  bookingForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const inputs = bookingForm.querySelectorAll("input, textarea");
    const [fullName, email, location, notes] = Array.from(inputs).map((el) => el.value.trim());

    if (formFeedback) formFeedback.style.display = "block";
    const msg = `Hello Teesglam Homes & Interiors, I'd like to request a consultation:%0A• Name: ${encodeURIComponent(fullName)}%0A• Email: ${encodeURIComponent(email)}%0A• Location: ${encodeURIComponent(location)}%0A• Project Details: ${encodeURIComponent(notes)}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, "_blank", "noopener");
  });
});