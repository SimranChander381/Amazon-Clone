/* =========================
   AMAZON CLONE – script.js
   ========================= */

(() => {
  "use strict";

  // ------- Helpers -------
  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  // ------- Elements -------
  const navbar = $(".navbar");
  const searchContainer = $(".nav-search");
  const searchSelect = $(".search-select");
  const searchInput = $(".search-input");
  const searchIcon = $(".search-icon");
  const panelAll = $(".panel-all");
  const panelOps = $(".panel-ops");
  const heroMsgLink = $(".hero-msg a");
  const backToTop = $(".foot-panel1");
  const navCart = $(".nav-cart");
  const seeMoreButtons = $$(".shop-section .box .box-content p"); // "See More" in each card
  const boxes = $$(".shop-section .box");

  // ------- State (Local Storage) -------
  const STORAGE_KEY_COUNT = "amz_cart_count_v1";
  const STORAGE_KEY_ITEMS = "amz_cart_items_v1";

  const getCartCount = () => Number(localStorage.getItem(STORAGE_KEY_COUNT) || 0);
  const setCartCount = (n) => localStorage.setItem(STORAGE_KEY_COUNT, String(n));

  const getCartItems = () => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_ITEMS) || "{}");
    } catch {
      return {};
    }
  };
  const setCartItems = (obj) => localStorage.setItem(STORAGE_KEY_ITEMS, JSON.stringify(obj));

  // ------- UI: Cart Badge -------
  const ensureCartBadge = () => {
    let badge = $(".cart-badge", navCart);
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "cart-badge";
      Object.assign(badge.style, {
        display: "inline-block",
        minWidth: "18px",
        padding: "0 6px",
        marginLeft: "6px",
        borderRadius: "10px",
        fontSize: "12px",
        lineHeight: "18px",
        textAlign: "center",
        background: "#f08804",
        color: "#111",
        fontWeight: "700",
      });
      navCart.appendChild(badge);
    }
    badge.textContent = getCartCount();
  };

  // ------- Toast (lightweight) -------
  const showToast = (msg = "Action completed") => {
    let toast = $("#amz-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "amz-toast";
      Object.assign(toast.style, {
        position: "fixed",
        bottom: "24px",
        left: "50%",
        transform: "translateX(-50%)",
        background: "#111",
        color: "#fff",
        padding: "10px 16px",
        borderRadius: "8px",
        boxShadow: "0 6px 20px rgba(0,0,0,.2)",
        zIndex: 9999,
        opacity: 0,
        transition: "opacity .25s ease",
        pointerEvents: "none",
      });
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    requestAnimationFrame(() => (toast.style.opacity = 1));
    setTimeout(() => (toast.style.opacity = 0), 1400);
  };

  // ------- Search Handlers -------
  const doSearch = () => {
    const category = (searchSelect && searchSelect.value) || "All";
    const query = (searchInput && searchInput.value.trim()) || "";
    if (!query) {
      showToast("Type something to search 🔎");
      searchInput?.focus();
      return;
    }
    showToast(`Searching ${category}: "${query}"`);
    // Demo behavior: in real site, navigate to results page
    // location.href = `/search?cat=${encodeURIComponent(category)}&q=${encodeURIComponent(query)}`
  };

  searchIcon?.addEventListener("click", doSearch);
  searchInput?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      doSearch();
    }
  });

  // Keyboard shortcuts: "/" to focus search, "Escape" to blur
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && document.activeElement !== searchInput) {
      e.preventDefault();
      searchInput?.focus();
    } else if (e.key === "Escape" && document.activeElement === searchInput) {
      searchInput?.blur();
    }
  });

  // ------- Cart Logic -------
  const addToCart = (productName) => {
    const current = getCartCount() + 1;
    setCartCount(current);

    const items = getCartItems();
    items[productName] = (items[productName] || 0) + 1;
    setCartItems(items);

    ensureCartBadge();
    showToast(`Added to cart: ${productName} 🛒`);
  };

  // Attach "Add to cart" on each card's "See More"
  seeMoreButtons.forEach((btn) => {
    btn.style.cursor = "pointer";
    btn.setAttribute("role", "button");
    btn.setAttribute("tabindex", "0");
    btn.addEventListener("click", () => {
      const card = btn.closest(".box-content");
      const title = $("h2", card)?.textContent?.trim() || "Item";
      addToCart(title);
    });
    btn.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        btn.click();
      }
    });
  });

  // Click on cart opens a basic summary (demo)
  navCart?.addEventListener("click", () => {
    const items = getCartItems();
    const lines = Object.entries(items).map(([name, qty]) => `• ${name} × ${qty}`);
    alert(lines.length ? `Your Cart:\n\n${lines.join("\n")}` : "Your cart is empty.");
  });

  // ------- Back to Top -------
  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // ------- Sticky Navbar Shadow on Scroll -------
  const setNavbarShadow = () => {
    if (!navbar) return;
    if (window.scrollY > 10) {
      navbar.style.boxShadow = "0 4px 14px rgba(0,0,0,.15)";
    } else {
      navbar.style.boxShadow = "none";
    }
  };
  window.addEventListener("scroll", setNavbarShadow);
  setNavbarShadow();

  // ------- Panel "All" Toggle (mobile-ish) -------
  // Collapses/expands the panel options as a simple behavior
  if (panelAll && panelOps) {
    panelAll.style.cursor = "pointer";
    panelAll.addEventListener("click", () => {
      const isHidden = panelOps.style.display === "none";
      panelOps.style.display = isHidden ? "flex" : "none";
    });

    // Start visible on wide screens, collapsed on small screens
    const mq = window.matchMedia("(max-width: 768px)");
    const applyPanelMode = () => {
      panelOps.style.display = mq.matches ? "none" : "flex";
    };
    mq.addEventListener("change", applyPanelMode);
    applyPanelMode();
  }

  // Make panel items clickable (demo navigation)
  $$(".panel-ops p").forEach((p) => {
    p.style.cursor = "pointer";
    p.addEventListener("click", () => {
      showToast(`Opening: ${p.textContent.trim()}`);
      // location.href = `/${p.textContent.trim().toLowerCase().replace(/\s+/g, "-")}`
    });
  });

  // ------- Hero Message Link -------
  heroMsgLink?.addEventListener("click", () => {
    // Demo: actually navigate to amazon.in
    window.location.href = "https://www.amazon.in/";
  });

  // ------- Hover Effects for Cards (JS-applied for graceful fallback) -------
  boxes.forEach((box) => {
    box.style.transition = "transform .18s ease, box-shadow .18s ease";
    box.addEventListener("mouseenter", () => {
      box.style.transform = "translateY(-4px)";
      box.style.boxShadow = "0 10px 22px rgba(0,0,0,.08)";
    });
    box.addEventListener("mouseleave", () => {
      box.style.transform = "translateY(0)";
      box.style.boxShadow = "none";
    });
  });

  // ------- Initialize Cart Badge on load -------
  ensureCartBadge();

  // ------- Optional: Simulate categories in <select> -------
  if (searchSelect && searchSelect.options.length <= 1) {
    ["All", "Electronics", "Fashion", "Beauty", "Home", "Kids", "Pets", "Health"].forEach(
      (cat) => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat;
        searchSelect.appendChild(opt);
      }
    );
  }
})();
