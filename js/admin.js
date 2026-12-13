/**
 * ==========================================================================
 * AY SE — Owner Admin Panel Controller (admin.html)
 * ==========================================================================
 * يتيح للمالك إنشاء كلمة مرور أدمن خاصة به، ثم تعديل رقم الموبايل،
 * اللينكات، صور وأسعار المنتجات، الأقسام، والهوية مباشرة من الموقع.
 */

(function (global) {
  "use strict";

  var ADMIN_AUTH_STORAGE_KEY = "ayse_single_admin_v3";
  var ADMIN_SESSION_KEY = "ayse_admin_session_v3";
  var DATA = global.AYSE_DATA;

  /**
   * بيانات دخول الأدمن الوحيدة (رقم واحد + كلمة سر واحدة فقط)
   * عند أول دخول تُحفظ البيانات المدخلة هنا ولا يظهر أي خيار لإنشاء أدمن جديد لأي زائر.
   */
  var SINGLE_ADMIN_AUTH = {
    phone: "",
    passwordHash: ""
  };

  function normalizePhone(raw) {
    var digits = String(raw || "").replace(/[^\d]/g, "");
    if (digits.indexOf("00") === 0) digits = digits.slice(2);
    if (/^201[0125]\d{8}$/.test(digits)) digits = digits.slice(1);
    return digits;
  }

  function hashSecret(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return "ayse_" + (h >>> 0).toString(16);
  }

  function getActiveAuth() {
    if (normalizePhone(SINGLE_ADMIN_AUTH.phone) && SINGLE_ADMIN_AUTH.passwordHash) {
      return {
        phone: normalizePhone(SINGLE_ADMIN_AUTH.phone),
        passwordHash: SINGLE_ADMIN_AUTH.passwordHash
      };
    }
    try {
      var raw = localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && normalizePhone(parsed.phone) && parsed.passwordHash) {
        return {
          phone: normalizePhone(parsed.phone),
          passwordHash: parsed.passwordHash
        };
      }
    } catch (e) {
      return null;
    }
    return null;
  }

  function isAuthConfigured() {
    return Boolean(getActiveAuth());
  }

  function isAdminLoggedIn() {
    try {
      return isAuthConfigured() && sessionStorage.getItem(ADMIN_SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function initAdminPage() {
    var root = document.getElementById("admin-page-root");
    if (!root) return;

    var UI = global.AYSE_UI;
    var loginGate = document.getElementById("admin-login-gate");
    var unconfiguredNotice = document.getElementById("admin-unconfigured-notice");
    var workspace = document.getElementById("admin-workspace");
    var loginForm = document.getElementById("admin-login-form");
    var logoutBtn = document.getElementById("admin-logout-btn");
    var statusEl = document.getElementById("admin-override-status");

    function updateGateVisibility() {
      if (isAdminLoggedIn()) {
        loginGate.hidden = true;
        workspace.hidden = false;
        updateStatusPill();
        var active = getActiveAuth();
        var updPhoneEl = document.getElementById("admin-upd-phone");
        if (active && updPhoneEl) updPhoneEl.value = active.phone;
      } else {
        loginGate.hidden = false;
        workspace.hidden = true;
        if (unconfiguredNotice) {
          unconfiguredNotice.hidden = isAuthConfigured();
        }
      }
    }

    function updateStatusPill() {
      if (!statusEl) return;
      var hasCloud = DATA.isAnyCloudConfigured ? DATA.isAnyCloudConfigured() : Boolean(DATA.SITE_CONFIG.cloudSyncUrl);
      if (hasCloud) {
        statusEl.textContent = "وضع الأدمن نشط — المزامنة لكل الأجهزة مفعلة";
      } else {
        statusEl.textContent = DATA.hasActiveOverrides()
          ? "وضع الأدمن نشط — محفوظ محلياً (فعّل المزامنة لتحديث كل الأجهزة)"
          : "وضع الأدمن نشط";
      }
      var cloudBadge = document.getElementById("admin-cloud-badge");
      if (cloudBadge) {
        cloudBadge.textContent = hasCloud ? "متصل بجميع الأجهزة" : "غير مربوط بعد";
      }
    }

    function persistAndSync(nextConfig, nextCategories, nextProducts, localMessage) {
      DATA.saveOverrides(nextConfig, nextCategories, nextProducts);
      if (UI.applyDynamicBranding) UI.applyDynamicBranding();
      updateStatusPill();

      var cloudReady = DATA.isAnyCloudConfigured ? DATA.isAnyCloudConfigured() : Boolean(DATA.SITE_CONFIG.cloudSyncUrl);
      if (cloudReady) {
        DATA.pushToCloud()
          .then(function (res) {
            if (res && res.pushed) {
              UI.showToast(localMessage + " (وصل التحديث لجميع الأجهزة).", "success");
            } else {
              UI.showToast(localMessage, "success");
            }
          })
          .catch(function () {
            UI.showToast(localMessage + " (تعذرت المزامنة السحابية — تحقق من إعدادات Firebase).", "error");
          });
      } else {
        UI.showToast(localMessage, "success");
      }
    }

    function setFieldErr(input, msg) {
      var wrap = input.closest(".form-field");
      var err = wrap ? wrap.querySelector(".form-error") : null;
      if (wrap) wrap.classList.toggle("has-error", Boolean(msg));
      if (err) err.textContent = msg || "";
    }

    loginForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var phoneInput = document.getElementById("admin-login-phone");
      var passInput = document.getElementById("admin-login-pass");
      var phoneVal = normalizePhone(phoneInput.value);
      var passVal = passInput.value.trim();

      setFieldErr(phoneInput, "");
      setFieldErr(passInput, "");

      var activeAuth = getActiveAuth();

      if (!activeAuth) {
        if (!/^\d{10,15}$/.test(phoneVal)) {
          setFieldErr(phoneInput, "اكتب رقم موبايل صحيح من 10 إلى 15 رقماً.");
          return;
        }
        if (passVal.length < 4) {
          setFieldErr(passInput, "كلمة السر يجب أن تكون 4 أحرف أو أرقام على الأقل.");
          return;
        }

        var bound = { phone: phoneVal, passwordHash: hashSecret(passVal) };
        localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(bound));
        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        loginForm.reset();
        updateGateVisibility();
        if (UI.initAdminFloatingBar) UI.initAdminFloatingBar();
        UI.showToast("تم حفظ رقم الأدمن وكلمة السر والدخول بنجاح!", "success");
        return;
      }

      if (phoneVal === activeAuth.phone && hashSecret(passVal) === activeAuth.passwordHash) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, "1");
        loginForm.reset();
        updateGateVisibility();
        if (UI.initAdminFloatingBar) UI.initAdminFloatingBar();
        UI.showToast("تم تسجيل دخول الأدمن بنجاح.", "success");
      } else {
        setFieldErr(phoneInput, "تأكد من رقم الأدمن الصحيح.");
        setFieldErr(passInput, "تأكد من كلمة السر الصحيحة.");
      }
    });

    document.addEventListener("click", function (event) {
      var toggle = event.target.closest("[data-toggle-pass]");
      if (!toggle) return;
      var targetId = toggle.getAttribute("data-toggle-pass");
      var inputEl = document.getElementById(targetId);
      if (!inputEl) return;
      var showing = inputEl.type === "text";
      inputEl.type = showing ? "password" : "text";
      toggle.textContent = showing ? "إظهار" : "إخفاء";
    });

    logoutBtn.addEventListener("click", function () {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
      updateGateVisibility();
      if (UI.initAdminFloatingBar) UI.initAdminFloatingBar();
      UI.showToast("تم تسجيل الخروج من وضع الأدمن.", "info");
    });

    /**
     * ضغط وتحويل الصورة المختارة من الجهاز لحفظها فوراً داخل المتصفح
     */
    function processImageFile(file, maxDimension) {
      return new Promise(function (resolve, reject) {
        if (!file || !file.type.startsWith("image/")) {
          reject(new Error("يرجى اختيار ملف صورة صالح."));
          return;
        }
        var reader = new FileReader();
        reader.onload = function (ev) {
          var img = new Image();
          img.onload = function () {
            var maxSide = maxDimension || 720;
            var w = img.width;
            var h = img.height;
            if (w > maxSide || h > maxSide) {
              if (w >= h) {
                h = Math.round((h * maxSide) / w);
                w = maxSide;
              } else {
                w = Math.round((w * maxSide) / h);
                h = maxSide;
              }
            }
            var canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            var ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, w, h);
            var outType = file.type === "image/png" ? "image/png" : "image/jpeg";
            var quality = outType === "image/jpeg" ? 0.82 : undefined;
            resolve(canvas.toDataURL(outType, quality));
          };
          img.onerror = function () { reject(new Error("تعذر قراءة الصورة.")); };
          img.src = ev.target.result;
        };
        reader.onerror = function () { reject(new Error("تعذر تحميل الملف.")); };
        reader.readAsDataURL(file);
      });
    }

    function bindImageUploader(fileInputId, pathInputId, previewImgId, maxDim) {
      var fileInput = document.getElementById(fileInputId);
      var pathInput = document.getElementById(pathInputId);
      var previewImg = document.getElementById(previewImgId);
      if (!fileInput || !pathInput || !previewImg) return;

      pathInput.addEventListener("input", function () {
        var val = pathInput.value.trim();
        if (val) previewImg.src = val;
      });

      fileInput.addEventListener("change", function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        processImageFile(file, maxDim).then(function (dataUrl) {
          pathInput.value = dataUrl;
          previewImg.src = dataUrl;
          UI.showToast("تم تجهيز الصورة — اضغط حفظ لتطبيقها.", "info");
        }).catch(function (err) {
          UI.showToast(err.message || "تعذر معالجة الصورة.", "error");
        });
      });
    }

    // Tabs switching
    var tabButtons = document.querySelectorAll("[data-admin-tab]");
    var tabPanels = document.querySelectorAll("[data-admin-panel]");
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-admin-tab");
        tabButtons.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        tabPanels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-admin-panel") !== target;
        });
      });
    });

    // ----------------------------------------------------------------------
    // 1. Contact, Payment Wallets & Links Form
    // ----------------------------------------------------------------------
    var contactForm = document.getElementById("admin-contact-form");
    var cfgWhatsappNum = document.getElementById("cfg-whatsapp-num");
    var cfgVodafoneCash = document.getElementById("cfg-vodafone-cash");
    var cfgEtisalatCash = document.getElementById("cfg-etisalat-cash");
    var cfgCodEnabled = document.getElementById("cfg-cod-enabled");
    var cfgWhatsappChannel = document.getElementById("cfg-whatsapp-channel");
    var cfgYoutubeUrl = document.getElementById("cfg-youtube-url");
    var cfgInstagramUrl = document.getElementById("cfg-instagram-url");
    var cfgFacebookUrl = document.getElementById("cfg-facebook-url");
    var cfgTiktokUrl = document.getElementById("cfg-tiktok-url");

    function populateContactForm() {
      var cfg = DATA.SITE_CONFIG;
      cfgWhatsappNum.value = cfg.whatsappNumber || "";
      if (cfgVodafoneCash) cfgVodafoneCash.value = cfg.vodafoneCashNumber || "";
      if (cfgEtisalatCash) cfgEtisalatCash.value = cfg.etisalatCashNumber || "";
      if (cfgCodEnabled) cfgCodEnabled.checked = cfg.codEnabled !== false;
      cfgWhatsappChannel.value = cfg.whatsappChannelUrl || "";
      cfgYoutubeUrl.value = cfg.youtubeUrl || "";
      cfgInstagramUrl.value = cfg.instagramUrl || "";
      cfgFacebookUrl.value = cfg.facebookUrl || "";
      cfgTiktokUrl.value = cfg.tiktokUrl || "";
    }

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nextConfig = Object.assign({}, DATA.SITE_CONFIG, {
        whatsappNumber: cfgWhatsappNum.value.trim(),
        vodafoneCashNumber: cfgVodafoneCash ? cfgVodafoneCash.value.trim() : "",
        etisalatCashNumber: cfgEtisalatCash ? cfgEtisalatCash.value.trim() : "",
        codEnabled: cfgCodEnabled ? cfgCodEnabled.checked : true,
        whatsappChannelUrl: cfgWhatsappChannel.value.trim(),
        youtubeUrl: cfgYoutubeUrl.value.trim(),
        instagramUrl: cfgInstagramUrl.value.trim(),
        facebookUrl: cfgFacebookUrl.value.trim(),
        tiktokUrl: cfgTiktokUrl.value.trim()
      });

      persistAndSync(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS, "تم حفظ رقم الموبايل وطرق الدفع واللينكات بنجاح.");
    });

    // ----------------------------------------------------------------------
    // 2. Inline Fast Product Editor + Full Add/Edit Product Form
    // ----------------------------------------------------------------------
    var prodForm = document.getElementById("admin-product-form");
    var prodFormTitle = document.getElementById("admin-product-form-title");
    var prodEditId = document.getElementById("prod-edit-id");
    var prodName = document.getElementById("prod-name");
    var prodCategory = document.getElementById("prod-category");
    var prodPrice = document.getElementById("prod-price");
    var prodDesc = document.getElementById("prod-desc");
    var prodImgPath = document.getElementById("prod-image-path");
    var prodImgPreview = document.getElementById("prod-image-preview");
    var prodFeatured = document.getElementById("prod-featured");
    var prodInStock = document.getElementById("prod-instock");
    var prodSubmitBtn = document.getElementById("prod-submit-btn");
    var prodCancelBtn = document.getElementById("prod-cancel-edit-btn");
    var prodListEl = document.getElementById("admin-products-list");
    var prodCountEl = document.getElementById("admin-products-count");

    bindImageUploader("prod-image-file", "prod-image-path", "prod-image-preview", 680);

    function syncProductCategorySelect() {
      var prev = prodCategory.value;
      prodCategory.innerHTML = DATA.CATEGORIES.map(function (c) {
        return '<option value="' + UI.escapeHtml(c.id) + '">' + UI.escapeHtml(c.name) + "</option>";
      }).join("");
      if (prev && DATA.getCategoryById(prev)) {
        prodCategory.value = prev;
      }
    }

    function resetProductForm() {
      prodEditId.value = "";
      prodForm.reset();
      prodImgPath.value = "images/logo.png";
      prodImgPreview.src = "images/logo.png";
      prodInStock.checked = true;
      prodFeatured.checked = false;
      prodFormTitle.textContent = "إضافة منتج جديد (أو تعديل كامل)";
      prodSubmitBtn.textContent = "إضافة المنتج";
      prodCancelBtn.hidden = true;
    }

    function renderAdminProductsList() {
      prodCountEl.textContent = DATA.PRODUCTS.length + " منتج";
      prodListEl.innerHTML = DATA.PRODUCTS.map(function (p) {
        var cat = DATA.getCategoryById(p.category);
        return (
          '<article class="admin-inline-row" data-inline-row="' + UI.escapeHtml(p.id) + '">' +
            '<div class="admin-inline-media">' +
              '<img src="' + UI.escapeHtml(p.image) + '" alt="' + UI.escapeHtml(p.name) + '" class="admin-list-thumb">' +
              '<label class="btn btn-outline btn-sm" style="cursor:pointer;">' +
                "تغيير الصورة" +
                '<input type="file" accept="image/*" data-inline-img="' + UI.escapeHtml(p.id) + '" hidden>' +
              "</label>" +
            "</div>" +
            '<div class="admin-inline-fields">' +
              '<div class="form-field">' +
                '<label class="control-label">اسم المنتج (' + UI.escapeHtml(cat ? cat.name : p.category) + ")</label>" +
                '<input type="text" class="form-control" data-inline-name="' + UI.escapeHtml(p.id) + '" value="' + UI.escapeHtml(p.name) + '">' +
              "</div>" +
              '<div class="form-field">' +
                '<label class="control-label">السعر (ج.م)</label>' +
                '<input type="number" min="1" step="1" class="form-control" data-inline-price="' + UI.escapeHtml(p.id) + '" value="' + Number(p.price) + '">' +
              "</div>" +
            "</div>" +
            '<div class="admin-inline-actions">' +
              '<button type="button" class="btn btn-primary btn-sm" data-inline-save="' + UI.escapeHtml(p.id) + '">حفظ</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-product="' + UI.escapeHtml(p.id) + '">تعديل كامل</button>' +
              '<button type="button" class="btn btn-danger btn-sm" data-delete-product="' + UI.escapeHtml(p.id) + '">حذف</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    prodListEl.addEventListener("change", function (event) {
      var fileInput = event.target.closest("[data-inline-img]");
      if (!fileInput) return;
      var pid = fileInput.getAttribute("data-inline-img");
      var file = fileInput.files && fileInput.files[0];
      if (!file) return;

      processImageFile(file, 680).then(function (dataUrl) {
        var nextProducts = DATA.PRODUCTS.map(function (item) {
          if (item.id === pid) {
            return Object.assign({}, item, { image: dataUrl });
          }
          return item;
        });
        persistAndSync(DATA.SITE_CONFIG, DATA.CATEGORIES, nextProducts, "تم تغيير صورة المنتج وحفظها فوراً.");
        renderAdminProductsList();
      }).catch(function (err) {
        UI.showToast(err.message || "تعذر تغيير الصورة.", "error");
      });
    });

    prodListEl.addEventListener("click", function (event) {
      var saveBtn = event.target.closest("[data-inline-save]");
      if (saveBtn) {
        var id = saveBtn.getAttribute("data-inline-save");
        var row = saveBtn.closest("[data-inline-row]");
        var nameInput = row.querySelector('[data-inline-name="' + id + '"]');
        var priceInput = row.querySelector('[data-inline-price="' + id + '"]');
        var newName = nameInput.value.trim();
        var newPrice = Number(priceInput.value);

        if (!newName || !newPrice || newPrice <= 0) {
          UI.showToast("يرجى كتابة اسم وسعر صحيحين للمنتج.", "error");
          return;
        }

        var next = DATA.PRODUCTS.map(function (item) {
          if (item.id === id) {
            return Object.assign({}, item, { name: newName, price: newPrice });
          }
          return item;
        });

        persistAndSync(DATA.SITE_CONFIG, DATA.CATEGORIES, next, "تم حفظ الاسم والسعر الجديدين.");
        renderAdminProductsList();
        return;
      }

      var editBtn = event.target.closest("[data-edit-product]");
      if (editBtn) {
        var editId = editBtn.getAttribute("data-edit-product");
        var p = DATA.getProductById(editId);
        if (!p) return;
        prodEditId.value = p.id;
        prodName.value = p.name;
        syncProductCategorySelect();
        prodCategory.value = p.category;
        prodPrice.value = String(p.price);
        prodDesc.value = p.description;
        prodImgPath.value = p.image;
        prodImgPreview.src = p.image;
        prodFeatured.checked = Boolean(p.featured);
        prodInStock.checked = p.inStock !== false;
        prodFormTitle.textContent = "تعديل كامل للمنتج: " + p.name;
        prodSubmitBtn.textContent = "حفظ التعديلات";
        prodCancelBtn.hidden = false;
        prodForm.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      var delBtn = event.target.closest("[data-delete-product]");
      if (delBtn) {
        var delId = delBtn.getAttribute("data-delete-product");
        var nextList = DATA.PRODUCTS.filter(function (i) { return i.id !== delId; });
        persistAndSync(DATA.SITE_CONFIG, DATA.CATEGORIES, nextList, "تم حذف المنتج.");
        renderAdminProductsList();
        if (prodEditId.value === delId) resetProductForm();
      }
    });

    prodForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameVal = prodName.value.trim();
      var priceVal = Number(prodPrice.value);
      var descVal = prodDesc.value.trim();
      if (!nameVal || !priceVal || priceVal <= 0 || !descVal) {
        UI.showToast("يرجى إدخال اسم المنتج والسعر والوصف بشكل صحيح.", "error");
        return;
      }

      var nextProducts = DATA.PRODUCTS.slice();
      var editingId = prodEditId.value.trim();
      var payload = {
        id: editingId || ("ayse-prod-" + Date.now()),
        name: nameVal,
        category: prodCategory.value || (DATA.CATEGORIES[0] && DATA.CATEGORIES[0].id) || "apparel",
        price: priceVal,
        description: descVal,
        image: prodImgPath.value.trim() || "images/logo.png",
        featured: prodFeatured.checked,
        inStock: prodInStock.checked
      };

      if (editingId) {
        nextProducts = nextProducts.map(function (item) {
          return item.id === editingId ? payload : item;
        });
      } else {
        nextProducts.unshift(payload);
      }

      try {
        persistAndSync(
          DATA.SITE_CONFIG,
          DATA.CATEGORIES,
          nextProducts,
          editingId ? "تم تحديث المنتج بنجاح." : "تمت إضافة المنتج الجديد للمتجر."
        );
        renderAdminProductsList();
        resetProductForm();
      } catch (e) {
        UI.showToast("تعذر حفظ المنتج (جرب صورة أصغر حجماً).", "error");
      }
    });

    prodCancelBtn.addEventListener("click", resetProductForm);

    // ----------------------------------------------------------------------
    // 3. Brand Settings & Categories
    // ----------------------------------------------------------------------
    var settingsForm = document.getElementById("admin-settings-form");
    var cfgBrandName = document.getElementById("cfg-brand-name");
    var cfgOwnerName = document.getElementById("cfg-owner-name");
    var cfgOwnerEn = document.getElementById("cfg-owner-en");
    var cfgHeroBadge = document.getElementById("cfg-hero-badge");
    var cfgHeroTitle = document.getElementById("cfg-hero-title");
    var cfgHeroBrandLine = document.getElementById("cfg-hero-brand-line");
    var cfgHeroDesc = document.getElementById("cfg-hero-desc");
    var cfgLogoPath = document.getElementById("cfg-logo-path");
    var cfgLogoPreview = document.getElementById("cfg-logo-preview");
    var cfgProfilePath = document.getElementById("cfg-profile-path");
    var cfgProfilePreview = document.getElementById("cfg-profile-preview");

    function populateBrandForm() {
      var cfg = DATA.SITE_CONFIG;
      cfgBrandName.value = cfg.brandName || "";
      cfgOwnerName.value = cfg.ownerName || "";
      cfgOwnerEn.value = cfg.ownerNameEn || "";
      cfgHeroBadge.value = cfg.heroBadge || "";
      cfgHeroTitle.value = cfg.heroTitle || "";
      cfgHeroBrandLine.value = cfg.heroBrandLine || "";
      cfgHeroDesc.value = cfg.heroDescription || "";
      cfgLogoPath.value = cfg.logoPath || "images/logo.png";
      cfgLogoPreview.src = cfg.logoPath || "images/logo.png";
      cfgProfilePath.value = cfg.profileImagePath || "images/profile.jpg";
      cfgProfilePreview.src = cfg.profileImagePath || "images/profile.jpg";
    }

    bindImageUploader("cfg-logo-file", "cfg-logo-path", "cfg-logo-preview", 420);
    bindImageUploader("cfg-profile-file", "cfg-profile-path", "cfg-profile-preview", 820);

    settingsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nextConfig = Object.assign({}, DATA.SITE_CONFIG, {
        brandName: cfgBrandName.value.trim() || "AY SE",
        ownerName: cfgOwnerName.value.trim() || "سيف سامح حسني",
        ownerNameEn: cfgOwnerEn.value.trim(),
        heroBadge: cfgHeroBadge.value.trim(),
        heroTitle: cfgHeroTitle.value.trim() || "سيف سامح حسني",
        heroBrandLine: cfgHeroBrandLine.value.trim(),
        heroDescription: cfgHeroDesc.value.trim(),
        logoPath: cfgLogoPath.value.trim() || "images/logo.png",
        profileImagePath: cfgProfilePath.value.trim() || "images/profile.jpg"
      });

      try {
        persistAndSync(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS, "تم حفظ الهوية والصور الرئيسية بنجاح.");
      } catch (e) {
        UI.showToast("تعذر الحفظ (جرب صورة أصغر حجماً).", "error");
      }
    });

    // Categories CRUD
    var catForm = document.getElementById("admin-category-form");
    var catFormTitle = document.getElementById("admin-cat-form-title");
    var catEditId = document.getElementById("cat-edit-id");
    var catName = document.getElementById("cat-name");
    var catDesc = document.getElementById("cat-desc");
    var catImgPath = document.getElementById("cat-image-path");
    var catImgPreview = document.getElementById("cat-image-preview");
    var catSubmitBtn = document.getElementById("cat-submit-btn");
    var catCancelBtn = document.getElementById("cat-cancel-edit-btn");
    var catListEl = document.getElementById("admin-categories-list");
    var catCountEl = document.getElementById("admin-categories-count");

    bindImageUploader("cat-image-file", "cat-image-path", "cat-image-preview", 680);

    function resetCategoryForm() {
      catEditId.value = "";
      catForm.reset();
      catImgPath.value = "images/logo.png";
      catImgPreview.src = "images/logo.png";
      catFormTitle.textContent = "إضافة قسم جديد";
      catSubmitBtn.textContent = "إضافة القسم";
      catCancelBtn.hidden = true;
    }

    function renderAdminCategoriesList() {
      catCountEl.textContent = String(DATA.CATEGORIES.length);
      catListEl.innerHTML = DATA.CATEGORIES.map(function (c) {
        var count = DATA.getProductsByCategory(c.id).length;
        return (
          '<article class="admin-list-item">' +
            '<img src="' + UI.escapeHtml(c.image) + '" alt="' + UI.escapeHtml(c.name) + '" class="admin-list-thumb">' +
            '<div class="admin-list-meta">' +
              "<h3>" + UI.escapeHtml(c.name) + "</h3>" +
              "<p>" + count + " منتجات</p>" +
            "</div>" +
            '<div class="admin-list-actions">' +
              '<button type="button" class="btn btn-outline btn-sm" data-edit-cat="' + UI.escapeHtml(c.id) + '">تعديل</button>' +
              '<button type="button" class="btn btn-danger btn-sm" data-delete-cat="' + UI.escapeHtml(c.id) + '">حذف</button>' +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    catForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var nameVal = catName.value.trim();
      var descVal = catDesc.value.trim();
      if (!nameVal || !descVal) {
        UI.showToast("يرجى إدخال اسم القسم والوصف.", "error");
        return;
      }

      var nextCats = DATA.CATEGORIES.slice();
      var editingId = catEditId.value.trim();
      var payload = {
        id: editingId || ("cat-" + Date.now()),
        name: nameVal,
        description: descVal,
        image: catImgPath.value.trim() || "images/logo.png"
      };

      if (editingId) {
        nextCats = nextCats.map(function (c) { return c.id === editingId ? payload : c; });
      } else {
        nextCats.push(payload);
      }

      persistAndSync(DATA.SITE_CONFIG, nextCats, DATA.PRODUCTS, editingId ? "تم تحديث القسم بنجاح." : "تمت إضافة القسم الجديد.");
      renderAdminCategoriesList();
      syncProductCategorySelect();
      resetCategoryForm();
    });

    catCancelBtn.addEventListener("click", resetCategoryForm);

    catListEl.addEventListener("click", function (event) {
      var editBtn = event.target.closest("[data-edit-cat]");
      if (editBtn) {
        var id = editBtn.getAttribute("data-edit-cat");
        var c = DATA.getCategoryById(id);
        if (!c) return;
        catEditId.value = c.id;
        catName.value = c.name;
        catDesc.value = c.description;
        catImgPath.value = c.image;
        catImgPreview.src = c.image;
        catFormTitle.textContent = "تعديل قسم: " + c.name;
        catSubmitBtn.textContent = "حفظ التعديل";
        catCancelBtn.hidden = false;
        catForm.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }

      var delBtn = event.target.closest("[data-delete-cat]");
      if (delBtn) {
        var delId = delBtn.getAttribute("data-delete-cat");
        if (DATA.CATEGORIES.length <= 1) {
          UI.showToast("يجب أن يحتوي المتجر على قسم واحد على الأقل.", "error");
          return;
        }
        if (DATA.getProductsByCategory(delId).length > 0) {
          UI.showToast("لا يمكن حذف قسم يحتوي على منتجات حالياً.", "error");
          return;
        }
        var nextCats = DATA.CATEGORIES.filter(function (c) { return c.id !== delId; });
        persistAndSync(DATA.SITE_CONFIG, nextCats, DATA.PRODUCTS, "تم حذف القسم.");
        renderAdminCategoriesList();
        syncProductCategorySelect();
      }
    });

    // ----------------------------------------------------------------------
    // 4. Cloud Sync, Update Admin Credentials & Export / Import / Reset
    // ----------------------------------------------------------------------
    var cloudForm = document.getElementById("admin-cloud-form");
    var cfgCloudUrl = document.getElementById("cfg-cloud-url");
    var cfgFbApiKey = document.getElementById("cfg-fb-apikey");
    var cfgFbAppId = document.getElementById("cfg-fb-appid");
    var cloudPullBtn = document.getElementById("admin-cloud-pull-btn");

    if (cfgCloudUrl) {
      cfgCloudUrl.value = DATA.SITE_CONFIG.cloudSyncUrl || "";
    }
    if (global.AYSE_FIREBASE_SYNC && cfgFbApiKey && cfgFbAppId) {
      var activeFb = global.AYSE_FIREBASE_SYNC.getActiveFirebaseConfig();
      if (activeFb.apiKey && activeFb.apiKey !== "YOUR_API_KEY") cfgFbApiKey.value = activeFb.apiKey;
      if (activeFb.appId && activeFb.appId !== "YOUR_APP_ID") cfgFbAppId.value = activeFb.appId;
    }

    if (cloudForm && cfgCloudUrl) {
      cloudForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var urlVal = cfgCloudUrl.value.trim();
        var apiKeyVal = cfgFbApiKey ? cfgFbApiKey.value.trim() : "";
        var appIdVal = cfgFbAppId ? cfgFbAppId.value.trim() : "";

        var nextConfig = Object.assign({}, DATA.SITE_CONFIG, { cloudSyncUrl: urlVal });
        DATA.saveOverrides(nextConfig, DATA.CATEGORIES, DATA.PRODUCTS);

        var fsPromise = (global.AYSE_FIREBASE_SYNC && apiKeyVal && appIdVal)
          ? global.AYSE_FIREBASE_SYNC.saveFirebaseKeys(apiKeyVal, appIdVal)
          : Promise.resolve({ started: false });

        fsPromise.then(function () {
          updateStatusPill();
          var cloudReady = DATA.isAnyCloudConfigured ? DATA.isAnyCloudConfigured() : Boolean(urlVal);
          if (!cloudReady) {
            UI.showToast("أدخل مفاتيح Firebase (apiKey و appId) أو رابط Realtime Database.", "info");
            return;
          }
          DATA.pushToCloud()
            .then(function (res) {
              if (res && res.pushed) {
                UI.showToast("تم ربط Firebase ومزامنة جميع البيانات لكل الأجهزة بنجاح!", "success");
              } else {
                UI.showToast("تم حفظ المفاتيح، تأكد من فتح الموقع عبر http/https لتشغيل Firestore.", "info");
              }
            })
            .catch(function (err) {
              UI.showToast("تعذر الاتصال بـ Firebase (" + err.message + "). تأكد من قواعد القراءة/الكتابة.", "error");
            });
        });
      });
    }

    if (cloudPullBtn) {
      cloudPullBtn.addEventListener("click", function () {
        if (!DATA.SITE_CONFIG.cloudSyncUrl) {
          UI.showToast("أدخل رابط السحابة واحفظه أولاً.", "error");
          return;
        }
        DATA.syncFromCloud().then(function (res) {
          if (res && res.synced) {
            populateContactForm();
            populateBrandForm();
            syncProductCategorySelect();
            renderAdminProductsList();
            renderAdminCategoriesList();
            updateStatusPill();
            UI.showToast("تم جلب أحدث البيانات من السحابة بنجاح.", "success");
          } else {
            UI.showToast("لم يتم العثور على بيانات جديدة في السحابة.", "info");
          }
        });
      });
    }

    var updateAuthForm = document.getElementById("admin-update-auth-form");
    var updPhoneInput = document.getElementById("admin-upd-phone");
    var updPassInput = document.getElementById("admin-upd-pass");

    if (updateAuthForm && updPhoneInput && updPassInput) {
      var curAuth = getActiveAuth();
      if (curAuth) updPhoneInput.value = curAuth.phone;

      updateAuthForm.addEventListener("submit", function (event) {
        event.preventDefault();
        var nextPhone = normalizePhone(updPhoneInput.value);
        var nextPass = updPassInput.value.trim();
        if (!/^\d{10,15}$/.test(nextPhone)) {
          UI.showToast("يرجى إدخال رقم موبايل صحيح.", "error");
          return;
        }
        if (nextPass.length < 4) {
          UI.showToast("كلمة السر يجب أن تكون 4 أحرف أو أرقام على الأقل.", "error");
          return;
        }
        localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify({
          phone: nextPhone,
          passwordHash: hashSecret(nextPass)
        }));
        updPassInput.value = "";
        if (DATA.SITE_CONFIG.cloudSyncUrl && DATA.pushToCloud) {
          DATA.pushToCloud()
            .then(function () {
              UI.showToast("تم تحديث بيانات الأدمن ومزامنتها لجميع الأجهزة.", "success");
            })
            .catch(function () {
              UI.showToast("تم تحديث بيانات الأدمن محلياً.", "success");
            });
        } else {
          UI.showToast("تم تحديث رقم الأدمن وكلمة السر بنجاح.", "success");
        }
      });
    }

    function downloadTextFile(filename, content, mimeType) {
      var blob = new Blob([content], { type: mimeType });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    document.getElementById("admin-download-js-btn").addEventListener("click", function () {
      downloadTextFile("products.js", DATA.generateProductsJsSource(), "application/javascript;charset=utf-8");
      UI.showToast("تم تنزيل ملف products.js المحدث.", "success");
    });

    document.getElementById("admin-export-json-btn").addEventListener("click", function () {
      var backup = JSON.stringify({
        siteConfig: DATA.SITE_CONFIG,
        categories: DATA.CATEGORIES,
        products: DATA.PRODUCTS
      }, null, 2);
      downloadTextFile("ayse-backup.json", backup, "application/json;charset=utf-8");
      UI.showToast("تم حفظ النسخة الاحتياطية.", "success");
    });

    document.getElementById("admin-import-json-input").addEventListener("change", function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          var parsed = JSON.parse(ev.target.result);
          if (!parsed.siteConfig || !Array.isArray(parsed.categories) || !Array.isArray(parsed.products)) {
            throw new Error("invalid");
          }
          persistAndSync(parsed.siteConfig, parsed.categories, parsed.products, "تم استرجاع النسخة الاحتياطية بنجاح.");
          populateContactForm();
          populateBrandForm();
          if (cfgCloudUrl) cfgCloudUrl.value = DATA.SITE_CONFIG.cloudSyncUrl || "";
          syncProductCategorySelect();
          renderAdminProductsList();
          renderAdminCategoriesList();
        } catch (e) {
          UI.showToast("ملف النسخة الاحتياطية غير صالح.", "error");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("admin-reset-all-btn").addEventListener("click", function () {
      DATA.resetOverrides();
      if (UI.applyDynamicBranding) UI.applyDynamicBranding();
      populateContactForm();
      populateBrandForm();
      syncProductCategorySelect();
      renderAdminProductsList();
      renderAdminCategoriesList();
      updateStatusPill();
      UI.showToast("تمت استعادة الإعدادات الافتراضية.", "info");
    });

    updateGateVisibility();
    populateContactForm();
    populateBrandForm();
    syncProductCategorySelect();
    renderAdminProductsList();
    renderAdminCategoriesList();

    window.addEventListener("ayse:data-synced", function () {
      updateGateVisibility();
      populateContactForm();
      populateBrandForm();
      if (cfgCloudUrl) cfgCloudUrl.value = DATA.SITE_CONFIG.cloudSyncUrl || "";
      syncProductCategorySelect();
      renderAdminProductsList();
      renderAdminCategoriesList();
    });
  }

  document.addEventListener("DOMContentLoaded", initAdminPage);
})(window);
