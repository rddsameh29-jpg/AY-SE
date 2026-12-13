/**
 * ==========================================================================
 * AY SE — Main Shared UI, Navigation, Catalog & Utilities
 * ==========================================================================
 */

(function (global) {
  "use strict";

  var DATA = global.AYSE_DATA;

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * إخفاء شاشة التحميل بسلاسة
   */
  function initPageLoader() {
    var loader = document.getElementById("page-loader");
    if (!loader) return;

    function hideLoader() {
      loader.classList.add("is-hidden");
    }

    if (document.readyState === "complete") {
      setTimeout(hideLoader, 180);
    } else {
      window.addEventListener("load", function () {
        setTimeout(hideLoader, 180);
      });
      setTimeout(hideLoader, 1500);
    }
  }

  /**
   * شريط التنقل المتجاوب وقائمة الموبايل
   */
  function initNavigation() {
    var header = document.getElementById("site-header");
    var toggleBtn = document.getElementById("menu-toggle");
    var navMenu = document.getElementById("nav-links");

    if (header) {
      window.addEventListener("scroll", function () {
        if (window.scrollY > 12) {
          header.classList.add("is-scrolled");
        } else {
          header.classList.remove("is-scrolled");
        }
      }, { passive: true });
    }

    if (toggleBtn && navMenu) {
      function closeMenu() {
        toggleBtn.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      }

      toggleBtn.addEventListener("click", function () {
        var isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
        toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
        navMenu.classList.toggle("is-open", !isExpanded);
      });

      navMenu.addEventListener("click", function (event) {
        if (event.target.closest("a")) {
          closeMenu();
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          closeMenu();
        }
      });

      document.addEventListener("click", function (event) {
        if (!navMenu.contains(event.target) && !toggleBtn.contains(event.target)) {
          closeMenu();
        }
      });
    }
  }

  /**
   * إشعارات Toast تفاعلية
   */
  function showToast(message, type) {
    var container = document.getElementById("toast-container");
    if (!container) {
      container = document.createElement("div");
      container.id = "toast-container";
      container.className = "toast-container";
      container.setAttribute("aria-live", "polite");
      document.body.appendChild(container);
    }

    var toast = document.createElement("div");
    toast.className = "toast" + (type ? " toast-" + type : "");
    toast.setAttribute("role", "status");

    var textSpan = document.createElement("span");
    textSpan.textContent = message;

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "toast-close";
    closeBtn.setAttribute("aria-label", "إغلاق الإشعار");
    closeBtn.textContent = "×";

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    container.appendChild(toast);

    function removeToast() {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }

    closeBtn.addEventListener("click", removeToast);
    setTimeout(removeToast, 3400);
  }

  /**
   * تفعيل تأثير الظهور التدريجي عند التمرير
   */
  function initScrollReveal() {
    var elements = document.querySelectorAll(".reveal");
    if (!elements.length) return;

    if (!("IntersectionObserver" in window)) {
      elements.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /**
   * ربط أزرار السوشيال ميديا بناءً على الإعدادات المركزية
   */
  function initSocialLinks() {
    var waChannelLinks = document.querySelectorAll("[data-whatsapp-channel]");
    waChannelLinks.forEach(function (link) {
      if (DATA.SITE_CONFIG.whatsappChannelUrl) {
        link.href = DATA.SITE_CONFIG.whatsappChannelUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      }
    });

    var ytLinks = document.querySelectorAll("[data-youtube-channel]");
    ytLinks.forEach(function (link) {
      var ytUrl = (DATA.SITE_CONFIG.youtubeUrl || "").trim();
      if (ytUrl) {
        link.href = ytUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      } else {
        link.href = "#community";
        link.addEventListener("click", function (event) {
          event.preventDefault();
          showToast("سيتم إضافة رابط قناة اليوتيوب قريباً من إعدادات SITE_CONFIG.youtubeUrl.", "info");
        });
      }
    });
  }

  /**
   * التحقق من تفعيل جلسة الأدمن الحالية
   */
  function isAdminSessionActive() {
    try {
      return sessionStorage.getItem("ayse_admin_session_v3") === "1";
    } catch (e) {
      return false;
    }
  }

  /**
   * إنشاء كارت منتج قياسي قابل لإعادة الاستخدام
   */
  function createProductCardHTML(product) {
    var category = DATA.getCategoryById(product.category);
    var categoryName = category ? category.name : "منتج";
    var adminBtn = isAdminSessionActive()
      ? '<button type="button" class="quick-edit-badge" data-quick-edit="' + escapeHtml(product.id) + '">تعديل سريع</button>'
      : "";

    return (
      '<article class="product-card" data-product-id="' + escapeHtml(product.id) + '">' +
        '<div class="product-media">' +
          '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" decoding="async">' +
          '<span class="product-category-tag">' + escapeHtml(categoryName) + "</span>" +
          (product.featured ? '<span class="product-featured-tag">مميز</span>' : "") +
          adminBtn +
        "</div>" +
        '<div class="product-body">' +
          '<h3 class="product-title">' + escapeHtml(product.name) + "</h3>" +
          '<p class="product-desc">' + escapeHtml(product.description) + "</p>" +
          '<div class="product-price-row">' +
            '<div class="product-price">' +
              Number(product.price).toLocaleString("en-US") +
              '<span class="product-currency">' + escapeHtml(DATA.SITE_CONFIG.currencyLabel) + "</span>" +
            "</div>" +
            '<span class="product-stock">' + (product.inStock ? "متوفر للطلب" : "غير متوفر حالياً") + "</span>" +
          "</div>" +
          '<div class="product-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-add-to-cart="' + escapeHtml(product.id) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
              "<span>أضف للسلة</span>" +
            "</button>" +
            '<a href="reservation.html?product=' + encodeURIComponent(product.id) + '" class="btn btn-outline btn-sm">' +
              "<span>احجز المنتج</span>" +
            "</a>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  /**
   * تفعيل زر إضافة المنتج للسلة على مستوى الصفحة
   */
  function initGlobalCartButtons() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-add-to-cart]");
      if (!btn || !global.AYSE_CART) return;

      var productId = btn.getAttribute("data-add-to-cart");
      var product = DATA.getProductById(productId);
      if (!product) return;

      global.AYSE_CART.addItem(productId, 1);
      showToast("تمت إضافة «" + product.name + "» إلى عربة التسوق.", "success");
    });
  }

  /**
   * عرض المنتجات المميزة في الصفحة الرئيسية
   */
  function initHomepageFeatured() {
    var grid = document.getElementById("featured-products-grid");
    if (!grid) return;

    var featured = DATA.getFeaturedProducts();
    grid.innerHTML = featured.map(createProductCardHTML).join("");
  }

  /**
   * تهيئة صفحة الأقسام والمنتجات (products.html)
   */
  function initCatalogPage() {
    var categoriesGrid = document.getElementById("categories-grid");
    var productsGrid = document.getElementById("catalog-products-grid");
    if (!categoriesGrid || !productsGrid) return;

    var searchInput = document.getElementById("catalog-search");
    var categorySelect = document.getElementById("catalog-category-filter");
    var sortSelect = document.getElementById("catalog-sort");
    var resultsCountEl = document.getElementById("catalog-results-count");
    var activeFilterLabelEl = document.getElementById("catalog-active-label");
    var emptyStateEl = document.getElementById("catalog-empty-state");
    var resetBtn = document.getElementById("catalog-reset-btn");
    var showAllCatBtn = document.getElementById("show-all-categories-btn");

    var params = new URLSearchParams(window.location.search);
    var initialCategory = params.get("category") || "all";
    if (initialCategory !== "all" && !DATA.getCategoryById(initialCategory)) {
      initialCategory = "all";
    }

    var state = {
      category: initialCategory,
      search: "",
      sort: "default"
    };

    function syncCategoryDropdown() {
      categorySelect.innerHTML = '<option value="all">جميع الأقسام</option>' +
        DATA.CATEGORIES.map(function (cat) {
          return '<option value="' + escapeHtml(cat.id) + '">' + escapeHtml(cat.name) + "</option>";
        }).join("");
      if (state.category !== "all" && !DATA.getCategoryById(state.category)) {
        state.category = "all";
      }
      categorySelect.value = state.category;
    }

    syncCategoryDropdown();

    function renderCategoryCards() {
      categoriesGrid.innerHTML = DATA.CATEGORIES.map(function (cat) {
        var count = DATA.getProductsByCategory(cat.id).length;
        var isActive = state.category === cat.id;
        return (
          '<button type="button" class="category-card' + (isActive ? " is-active" : "") + '" data-category-card="' + escapeHtml(cat.id) + '">' +
            '<div class="category-card-media">' +
              '<img src="' + escapeHtml(cat.image) + '" alt="' + escapeHtml(cat.name) + '" decoding="async">' +
              '<span class="category-count-pill">' + count + " منتجات</span>" +
            "</div>" +
            '<div class="category-card-body">' +
              '<h2 class="category-card-title">' + escapeHtml(cat.name) + "</h2>" +
              '<p class="category-card-desc">' + escapeHtml(cat.description) + "</p>" +
            "</div>" +
          "</button>"
        );
      }).join("");

      if (showAllCatBtn) {
        showAllCatBtn.classList.toggle("btn-primary", state.category === "all");
        showAllCatBtn.classList.toggle("btn-outline", state.category !== "all");
      }
    }

    function applyFiltersAndRender() {
      var list = DATA.getProductsByCategory(state.category);
      var query = state.search.trim().toLowerCase();

      if (query) {
        list = list.filter(function (item) {
          var cat = DATA.getCategoryById(item.category);
          var catName = cat ? cat.name.toLowerCase() : "";
          return (
            item.name.toLowerCase().indexOf(query) !== -1 ||
            item.description.toLowerCase().indexOf(query) !== -1 ||
            catName.indexOf(query) !== -1
          );
        });
      }

      if (state.sort === "price-asc") {
        list.sort(function (a, b) { return a.price - b.price; });
      } else if (state.sort === "price-desc") {
        list.sort(function (a, b) { return b.price - a.price; });
      }

      if (resultsCountEl) {
        resultsCountEl.textContent = "عدد المنتجات المعروضة: " + list.length;
      }

      if (activeFilterLabelEl) {
        var activeCat = DATA.getCategoryById(state.category);
        activeFilterLabelEl.textContent = activeCat ? "القسم الحالي: " + activeCat.name : "القسم الحالي: جميع الأقسام";
      }

      if (!list.length) {
        productsGrid.innerHTML = "";
        if (emptyStateEl) emptyStateEl.hidden = false;
      } else {
        if (emptyStateEl) emptyStateEl.hidden = true;
        productsGrid.innerHTML = list.map(createProductCardHTML).join("");
      }

      renderCategoryCards();
    }

    categoriesGrid.addEventListener("click", function (event) {
      var card = event.target.closest("[data-category-card]");
      if (!card) return;

      var selected = card.getAttribute("data-category-card");
      state.category = state.category === selected ? "all" : selected;
      categorySelect.value = state.category;
      applyFiltersAndRender();

      var controlsEl = document.getElementById("catalog-controls-anchor");
      if (controlsEl) {
        controlsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    if (showAllCatBtn) {
      showAllCatBtn.addEventListener("click", function () {
        state.category = "all";
        categorySelect.value = "all";
        applyFiltersAndRender();
      });
    }

    searchInput.addEventListener("input", function () {
      state.search = searchInput.value;
      applyFiltersAndRender();
    });

    categorySelect.addEventListener("change", function () {
      state.category = categorySelect.value;
      applyFiltersAndRender();
    });

    sortSelect.addEventListener("change", function () {
      state.sort = sortSelect.value;
      applyFiltersAndRender();
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.category = "all";
        state.search = "";
        state.sort = "default";
        searchInput.value = "";
        categorySelect.value = "all";
        sortSelect.value = "default";
        applyFiltersAndRender();
      });
    }

    applyFiltersAndRender();

    window.addEventListener("ayse:data-synced", function () {
      syncCategoryDropdown();
      applyFiltersAndRender();
    });
  }

  /**
   * التحقق من تهيئة رقم الواتساب وتنسيق الرقم المصري تلقائياً
   */
  function getCleanWhatsAppNumber() {
    var raw = (DATA.SITE_CONFIG.whatsappNumber || "").trim();
    var digits = raw.replace(/[^\d]/g, "");
    if (!digits) return "";
    if (digits.indexOf("00") === 0) {
      digits = digits.slice(2);
    }
    if (/^01[0125]\d{8}$/.test(digits)) {
      digits = "2" + digits;
    }
    return digits;
  }

  function isWhatsAppConfigured() {
    var clean = getCleanWhatsAppNumber();
    return clean.length >= 8;
  }

  function buildWhatsAppUrl(message) {
    var cleanNumber = getCleanWhatsAppNumber();
    if (!cleanNumber) return "";
    return "https://wa.me/" + cleanNumber + "?text=" + encodeURIComponent(message);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      var ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch (e) {
      return false;
    }
  }

  /**
   * التحقق من صحة حقول نموذج بيانات العميل
   */
  function validateCustomerFields(fieldIds) {
    var isValid = true;
    var values = {};

    function setFieldError(inputEl, message) {
      var wrapper = inputEl.closest(".form-field");
      var errorEl = wrapper ? wrapper.querySelector(".form-error") : null;
      if (wrapper) {
        wrapper.classList.toggle("has-error", Boolean(message));
      }
      if (errorEl) {
        errorEl.textContent = message || "";
      }
      if (message) {
        isValid = false;
      }
    }

    var nameInput = document.getElementById(fieldIds.name);
    var phoneInput = document.getElementById(fieldIds.phone);
    var addressInput = document.getElementById(fieldIds.address);
    var notesInput = document.getElementById(fieldIds.notes);

    if (nameInput) {
      var nameVal = nameInput.value.trim();
      if (nameVal.length < 3) {
        setFieldError(nameInput, "يرجى إدخال الاسم الكامل (3 أحرف على الأقل).");
      } else {
        setFieldError(nameInput, "");
      }
      values.name = nameVal;
    }

    if (phoneInput) {
      var phoneVal = phoneInput.value.trim();
      var digitsOnly = phoneVal.replace(/[\s\-+()]/g, "");
      if (!/^\d{10,15}$/.test(digitsOnly)) {
        setFieldError(phoneInput, "يرجى إدخال رقم هاتف صحيح مكون من 10 إلى 15 رقماً.");
      } else {
        setFieldError(phoneInput, "");
      }
      values.phone = phoneVal;
    }

    if (addressInput) {
      var addressVal = addressInput.value.trim();
      if (addressVal.length < 8) {
        setFieldError(addressInput, "يرجى إدخال عنوان التوصيل بالتفصيل (المحافظة / المنطقة / الشارع).");
      } else {
        setFieldError(addressInput, "");
      }
      values.address = addressVal;
    }

    if (notesInput) {
      values.notes = notesInput.value.trim();
    }

    return {
      isValid: isValid,
      values: values
    };
  }

  /**
   * تطبيق التعديلات المحفوظة للعلامة التجارية والصور والنصوص على كل الصفحات
   */
  function applyDynamicBranding() {
    var cfg = DATA.SITE_CONFIG;

    document.querySelectorAll("[data-brand-logo]").forEach(function (img) {
      if (cfg.logoPath) img.src = cfg.logoPath;
    });

    document.querySelectorAll("[data-profile-image]").forEach(function (img) {
      if (cfg.profileImagePath) img.src = cfg.profileImagePath;
    });

    document.querySelectorAll("[data-brand-name]").forEach(function (el) {
      if (cfg.brandName) el.textContent = cfg.brandName;
    });

    document.querySelectorAll("[data-owner-name]").forEach(function (el) {
      if (cfg.ownerName) el.textContent = cfg.ownerName;
    });

    document.querySelectorAll("[data-owner-en]").forEach(function (el) {
      if (cfg.ownerNameEn) el.textContent = cfg.ownerNameEn;
    });

    var heroBadgeEl = document.getElementById("hero-badge-text");
    if (heroBadgeEl && cfg.heroBadge) heroBadgeEl.textContent = cfg.heroBadge;

    var heroTitleEl = document.getElementById("hero-title");
    if (heroTitleEl && cfg.heroTitle) heroTitleEl.textContent = cfg.heroTitle;

    var heroBrandLineEl = document.getElementById("hero-brand-line");
    if (heroBrandLineEl && cfg.heroBrandLine) heroBrandLineEl.textContent = cfg.heroBrandLine;

    var heroDescEl = document.getElementById("hero-description");
    if (heroDescEl && cfg.heroDescription) heroDescEl.textContent = cfg.heroDescription;

    // إضافة روابط السوشيال الاختيارية في الفوتر إذا تم إدخالها في لوحة الأدمن
    var extraLinks = [
      { key: "instagramUrl", label: "إنستغرام" },
      { key: "facebookUrl", label: "فيسبوك" },
      { key: "tiktokUrl", label: "تيك توك" }
    ];
    document.querySelectorAll(".site-footer .footer-grid > div:last-child .footer-links").forEach(function (ul) {
      ul.querySelectorAll("[data-dynamic-social]").forEach(function (el) { el.remove(); });
      extraLinks.forEach(function (item) {
        var url = (cfg[item.key] || "").trim();
        if (!url) return;
        var li = document.createElement("li");
        li.setAttribute("data-dynamic-social", item.key);
        var a = document.createElement("a");
        a.href = url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = item.label;
        li.appendChild(a);
        ul.appendChild(li);
      });
    });
  }

  /**
   * شريط الأدمن السريع ونافذة التعديل الفوري على بطاقات المنتجات
   */
  function initAdminFloatingBar() {
    var existing = document.getElementById("admin-floating-bar");
    if (existing) existing.remove();

    if (!isAdminSessionActive() || document.getElementById("admin-page-root")) return;

    var bar = document.createElement("div");
    bar.id = "admin-floating-bar";
    bar.className = "admin-floating-bar";
    bar.innerHTML =
      '<span>وضع الأدمن نشط</span>' +
      '<a href="admin.html" class="btn btn-primary btn-sm">لوحة الأدمن</a>' +
      '<button type="button" id="floating-admin-logout" class="btn btn-outline btn-sm">خروج</button>';
    document.body.appendChild(bar);

    document.getElementById("floating-admin-logout").addEventListener("click", function () {
      sessionStorage.removeItem("ayse_admin_session_v3");
      bar.remove();
      document.querySelectorAll("[data-quick-edit]").forEach(function (b) { b.remove(); });
      showToast("تم الخروج من وضع الأدمن.", "info");
    });
  }

  function compressQuickImage(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type.startsWith("image/")) {
        reject(new Error("يرجى اختيار صورة صالحة."));
        return;
      }
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          var maxSide = 680;
          var w = img.width;
          var h = img.height;
          if (w > maxSide || h > maxSide) {
            if (w >= h) { h = Math.round((h * maxSide) / w); w = maxSide; }
            else { w = Math.round((w * maxSide) / h); h = maxSide; }
          }
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = function () { reject(new Error("تعذر قراءة الصورة.")); };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function initQuickEditModal() {
    document.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-quick-edit]");
      if (!btn || !isAdminSessionActive()) return;
      var pid = btn.getAttribute("data-quick-edit");
      var product = DATA.getProductById(pid);
      if (!product) return;

      var oldModal = document.getElementById("quick-edit-modal");
      if (oldModal) oldModal.remove();

      var modal = document.createElement("div");
      modal.id = "quick-edit-modal";
      modal.className = "quick-edit-backdrop";
      modal.innerHTML =
        '<div class="quick-edit-dialog" role="dialog" aria-modal="true" aria-label="تعديل سريع للمنتج">' +
          '<div class="panel-title">' +
            '<span>تعديل سريع: ' + escapeHtml(product.name) + "</span>" +
            '<button type="button" id="qe-close" class="toast-close" aria-label="إغلاق">×</button>' +
          "</div>" +
          '<form id="qe-form" class="form-stack">' +
            '<div class="form-field">' +
              '<label class="form-label" for="qe-name">اسم المنتج</label>' +
              '<input id="qe-name" type="text" class="form-control" value="' + escapeHtml(product.name) + '" required>' +
            "</div>" +
            '<div class="form-field">' +
              '<label class="form-label" for="qe-price">السعر (ج.م)</label>' +
              '<input id="qe-price" type="number" min="1" step="1" class="form-control" value="' + Number(product.price) + '" required>' +
            "</div>" +
            '<div class="form-field">' +
              '<label class="form-label" for="qe-desc">الوصف</label>' +
              '<textarea id="qe-desc" class="form-control" required>' + escapeHtml(product.description) + "</textarea>" +
            "</div>" +
            '<div class="form-field">' +
              '<label class="form-label">صورة المنتج</label>' +
              '<div class="admin-image-preview-row">' +
                '<img id="qe-preview" src="' + escapeHtml(product.image) + '" alt="" class="admin-thumb">' +
                '<label class="btn btn-outline btn-sm" for="qe-file" style="cursor:pointer;">' +
                  "اختيار صورة جديدة" +
                  '<input id="qe-file" type="file" accept="image/*" hidden>' +
                "</label>" +
              "</div>" +
            "</div>" +
            '<div class="summary-action-row">' +
              '<button type="submit" class="btn btn-primary">حفظ التعديل فوراً</button>' +
              '<a href="admin.html" class="btn btn-outline">فتح لوحة الأدمن الكاملة</a>' +
            "</div>" +
          "</form>" +
        "</div>";

      document.body.appendChild(modal);

      var nextImage = product.image;
      document.getElementById("qe-close").addEventListener("click", function () { modal.remove(); });
      modal.addEventListener("click", function (e) { if (e.target === modal) modal.remove(); });

      document.getElementById("qe-file").addEventListener("change", function (e) {
        var file = e.target.files && e.target.files[0];
        if (!file) return;
        compressQuickImage(file).then(function (dataUrl) {
          nextImage = dataUrl;
          document.getElementById("qe-preview").src = dataUrl;
        }).catch(function (err) {
          showToast(err.message, "error");
        });
      });

      document.getElementById("qe-form").addEventListener("submit", function (e) {
        e.preventDefault();
        var nextName = document.getElementById("qe-name").value.trim();
        var nextPrice = Number(document.getElementById("qe-price").value);
        var nextDesc = document.getElementById("qe-desc").value.trim();
        if (!nextName || !nextPrice || nextPrice <= 0 || !nextDesc) {
          showToast("يرجى إدخال البيانات بشكل صحيح.", "error");
          return;
        }
        var updatedList = DATA.PRODUCTS.map(function (item) {
          if (item.id === pid) {
            return Object.assign({}, item, {
              name: nextName,
              price: nextPrice,
              description: nextDesc,
              image: nextImage
            });
          }
          return item;
        });
        DATA.saveOverrides(DATA.SITE_CONFIG, DATA.CATEGORIES, updatedList);
        if (DATA.SITE_CONFIG.cloudSyncUrl && DATA.pushToCloud) {
          DATA.pushToCloud().catch(function () { /* ignore background cloud error */ });
        }
        initHomepageFeatured();
        if (document.getElementById("catalog-products-grid")) {
          var searchEl = document.getElementById("catalog-search");
          if (searchEl) searchEl.dispatchEvent(new Event("input"));
        }
        modal.remove();
        showToast("تم تعديل المنتج وحفظه فوراً.", "success");
      });
    });
  }

  /**
   * اختصار سري لصاحب الموقع فقط لفتح لوحة الأدمن دون إظهار أي زر للزوار
   * (Alt + Shift + A أو الضغط 5 مرات متتالية على شريط الحقوق أسفل الصفحة)
   */
  function initSecretAdminTrigger() {
    if (document.getElementById("admin-page-root")) return;

    document.addEventListener("keydown", function (event) {
      if (event.altKey && event.shiftKey && (event.key === "A" || event.key === "a" || event.code === "KeyA")) {
        window.location.href = "admin.html";
      }
    });

    var footerBottom = document.querySelector(".footer-bottom");
    if (footerBottom) {
      var tapCount = 0;
      var tapTimer = null;
      var holdTimer = null;

      footerBottom.addEventListener("click", function () {
        tapCount += 1;
        clearTimeout(tapTimer);
        if (tapCount >= 5) {
          tapCount = 0;
          window.location.href = "admin.html";
          return;
        }
        tapTimer = setTimeout(function () {
          tapCount = 0;
        }, 2200);
      });

      function startHold() {
        clearTimeout(holdTimer);
        holdTimer = setTimeout(function () {
          window.location.href = "admin.html";
        }, 1500);
      }

      function cancelHold() {
        clearTimeout(holdTimer);
      }

      footerBottom.addEventListener("touchstart", startHold, { passive: true });
      footerBottom.addEventListener("touchend", cancelHold);
      footerBottom.addEventListener("touchcancel", cancelHold);
      footerBottom.addEventListener("touchmove", cancelHold);
    }
  }

  /**
   * مكون اختيار طريقة الدفع القابل لإعادة الاستخدام (فودافون كاش / اتصالات كاش / عند التوصيل)
   */
  function initPaymentSelector(containerId, infoBoxId, radioName) {
    var container = document.getElementById(containerId);
    var infoBox = document.getElementById(infoBoxId);
    if (!container) {
      return {
        getSelectedMethod: function () {
          return { code: "cod", label: "الدفع عند التوصيل", walletNumber: "" };
        }
      };
    }

    var cfg = DATA.SITE_CONFIG;
    var methods = [
      {
        code: "vodafone_cash",
        label: "فودافون كاش",
        sub: "تحويل فوري عبر محفظة فودافون كاش",
        badgeClass: "pay-badge-vf",
        badgeText: "VF Cash",
        wallet: (cfg.vodafoneCashNumber || "").trim()
      },
      {
        code: "etisalat_cash",
        label: "اتصالات كاش",
        sub: "تحويل فوري عبر محفظة اتصالات كاش",
        badgeClass: "pay-badge-et",
        badgeText: "e& Cash",
        wallet: (cfg.etisalatCashNumber || "").trim()
      }
    ];

    if (cfg.codEnabled !== false) {
      methods.push({
        code: "cod",
        label: "الدفع عند التوصيل",
        sub: "ادفع نقداً للمندوب عند استلام طلبك",
        badgeClass: "pay-badge-cod",
        badgeText: "COD",
        wallet: ""
      });
    }

    var defaultCode = cfg.codEnabled !== false ? "cod" : "vodafone_cash";

    container.innerHTML = methods.map(function (m) {
      var checkedAttr = m.code === defaultCode ? " checked" : "";
      return (
        '<label class="payment-option' + (m.code === defaultCode ? " is-selected" : "") + '" data-pay-card="' + escapeHtml(m.code) + '">' +
          '<input type="radio" name="' + escapeHtml(radioName) + '" value="' + escapeHtml(m.code) + '"' + checkedAttr + ">" +
          '<div class="payment-option-body">' +
            '<div class="payment-option-top">' +
              '<span class="payment-option-title">' + escapeHtml(m.label) + "</span>" +
              '<span class="payment-badge ' + escapeHtml(m.badgeClass) + '">' + escapeHtml(m.badgeText) + "</span>" +
            "</div>" +
            '<span class="payment-option-sub">' + escapeHtml(m.sub) + "</span>" +
          "</div>" +
        "</label>"
      );
    }).join("");

    function getSelected() {
      var checked = container.querySelector('input[name="' + radioName + '"]:checked');
      var code = checked ? checked.value : defaultCode;
      return methods.find(function (m) { return m.code === code; }) || methods[0];
    }

    function updateInfoBox() {
      var sel = getSelected();
      container.querySelectorAll("[data-pay-card]").forEach(function (card) {
        card.classList.toggle("is-selected", card.getAttribute("data-pay-card") === sel.code);
      });

      if (!infoBox) return;

      if (sel.code === "cod") {
        infoBox.className = "payment-info-box";
        infoBox.innerHTML =
          "<p>سيتم تحصيل قيمة الطلب نقداً عند الاستلام بعد تأكيد تفاصيل الشحن معك عبر واتساب.</p>";
        return;
      }

      if (sel.wallet) {
        var cleanWallet = sel.wallet.replace(/[^\d]/g, "");
        var dialHref = sel.code === "vodafone_cash"
          ? "tel:*9*7*" + cleanWallet + "%23"
          : "tel:*777%23";
        var dialLabel = sel.code === "vodafone_cash"
          ? "تحويل سريع (*9*)"
          : "كود التحويل (*777#)";

        infoBox.className = "payment-info-box is-wallet";
        infoBox.innerHTML =
          '<div class="wallet-box-row">' +
            '<div>' +
              "<strong>رقم محفظة " + escapeHtml(sel.label) + ":</strong> " +
              '<span class="wallet-number" dir="ltr">' + escapeHtml(sel.wallet) + "</span>" +
            "</div>" +
            '<div class="summary-action-row">' +
              '<button type="button" class="btn btn-outline btn-sm" data-copy-wallet="' + escapeHtml(sel.wallet) + '">نسخ الرقم</button>' +
              '<a href="' + escapeHtml(dialHref) + '" class="btn btn-secondary btn-sm">' + escapeHtml(dialLabel) + "</a>" +
            "</div>" +
          "</div>" +
          "<p>1) حوّل المبلغ على الرقم بالأعلى، 2) اضغط زر إرسال الطلب على واتساب وأرفق صورة التحويل.</p>";
      } else {
        infoBox.className = "payment-info-box is-wallet";
        infoBox.innerHTML =
          "<p>اخترت الدفع عبر <strong>" + escapeHtml(sel.label) + "</strong>. سيتم إرسال رقم المحفظة لك مباشرة على واتساب فور إرسال الطلب.</p>";
      }
    }

    container.addEventListener("change", updateInfoBox);
    if (infoBox) {
      infoBox.addEventListener("click", function (event) {
        var copyBtn = event.target.closest("[data-copy-wallet]");
        if (!copyBtn) return;
        var num = copyBtn.getAttribute("data-copy-wallet");
        copyTextToClipboard(num).then(function (ok) {
          if (ok) showToast("تم نسخ رقم المحفظة: " + num, "success");
        });
      });
    }

    updateInfoBox();

    return {
      getSelectedMethod: function () {
        var sel = getSelected();
        return {
          code: sel.code,
          label: sel.label,
          walletNumber: sel.wallet
        };
      }
    };
  }

  /**
   * تهيئة السنة في الفوتر إن وجدت
   */
  function initFooterYear() {
    var yearEls = document.querySelectorAll("[data-current-year]");
    var year = new Date().getFullYear();
    yearEls.forEach(function (el) {
      el.textContent = String(year);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPageLoader();
    applyDynamicBranding();
    initNavigation();
    initSocialLinks();
    initGlobalCartButtons();
    initHomepageFeatured();
    initCatalogPage();
    initAdminFloatingBar();
    initQuickEditModal();
    initSecretAdminTrigger();
    initScrollReveal();
    initFooterYear();

    if (DATA.syncFromCloud) {
      DATA.syncFromCloud();
    }

    window.addEventListener("ayse:data-synced", function () {
      applyDynamicBranding();
      initSocialLinks();
      initHomepageFeatured();
    });
  });

  global.AYSE_UI = {
    escapeHtml: escapeHtml,
    showToast: showToast,
    applyDynamicBranding: applyDynamicBranding,
    initAdminFloatingBar: initAdminFloatingBar,
    createProductCardHTML: createProductCardHTML,
    isWhatsAppConfigured: isWhatsAppConfigured,
    buildWhatsAppUrl: buildWhatsAppUrl,
    copyTextToClipboard: copyTextToClipboard,
    validateCustomerFields: validateCustomerFields,
    initPaymentSelector: initPaymentSelector
  };
})(window);
