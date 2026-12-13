/**
 * ==========================================================================
 * AY SE — Site Configuration, Categories & Products Data
 * ==========================================================================
 * يدعم هذا الملف التعديل المباشر من داخل الموقع عبر صفحة "إدارة الموقع" (admin.html)
 * كما يمكنك تعديل القيم الافتراضية مباشرة من هنا أو استبدال هذا الملف بالملف المُصدَّر.
 */

(function (global) {
  "use strict";

  var OVERRIDE_STORAGE_KEY = "ayse_store_overrides_v1";

  var DEFAULT_SITE_CONFIG = {
    brandName: "AY SE",
    ownerName: "سيف سامح حسني",
    ownerNameEn: "Saif Sameh Hosny",
    heroBadge: "العلامة التجارية الرسمية • صانع محتوى ورائد أعمال",
    heroTitle: "سيف سامح حسني",
    heroBrandLine: "مؤسس العلامة التجارية AY SE",
    heroDescription:
      "أهلاً بك في المتجر الرسمي والمنصة الشخصية لـ AY SE. أقدم محتوى رقمياً هادفاً على يوتيوب وأعمل على تصميم وتوفير منتجات عالية الجودة تجمع بين الأناقة، العملية، وهوية صناع المحتوى الطموحين في مصر والوطن العربي.",
    currencyLabel: "ج.م",
    currencyCode: "EGP",

    /**
     * رقم الواتساب الخاص باستقبال الطلبات والحجوزات (بالصيغة الدولية بدون + أو 00، مثال: 2010XXXXXXXX)
     */
    whatsappNumber: "",
    vodafoneCashNumber: "",
    etisalatCashNumber: "",
    codEnabled: true,
    /**
     * رابط المزامنة السحابية (مثل رابط Firebase Realtime Database)
     * عند إضافته في لوحة الأدمن، تصل جميع التعديلات تلقائياً لكل الأجهزة والموبايلات.
     */
    cloudSyncUrl: "",
    whatsappChannelUrl: "https://whatsapp.com/channel/0029Vb8HRwL8aKvRzignTx0c",
    youtubeUrl: "",
    instagramUrl: "",
    facebookUrl: "",
    tiktokUrl: "",

    logoPath: "images/logo.png",
    profileImagePath: "images/profile.jpg"
  };

  var DEFAULT_CATEGORIES = [
    {
      id: "apparel",
      name: "ملابس الهوية",
      description: "ملابس عصرية بخامات قطنية فاخرة وتصاميم تحمل هوية AY SE.",
      image: "images/products/hoodie.jpg"
    },
    {
      id: "tech",
      name: "معدات صناع المحتوى",
      description: "إكسسوارات مكتبية وتقنية مصممة لتحسين تجربة التصوير والعمل.",
      image: "images/products/stand.jpg"
    },
    {
      id: "lifestyle",
      name: "إكسسوارات يومية",
      description: "منتجات عملية وأنيقة ترافقك في يومك والجامعة والعمل.",
      image: "images/products/backpack.svg"
    },
    {
      id: "digital",
      name: "المنتجات الرقمية",
      description: "أدلة وقوالب احترافية تساعدك على صناعة المحتوى وبناء علامتك.",
      image: "images/products/digital-pack.svg"
    }
  ];

  var DEFAULT_PRODUCTS = [
    {
      id: "ayse-hoodie-01",
      name: "هودي AY SE الأسود الفاخر",
      category: "apparel",
      price: 750,
      description: "هودي قطن ثقيل عالي الجودة بتصميم أسود مطفي وشعار AY SE مطرز باللون الذهبي.",
      image: "images/products/hoodie.jpg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-tshirt-02",
      name: "تيشيرت AY SE أوفر سايز",
      category: "apparel",
      price: 420,
      description: "تيشيرت قطن 100% بقصة أوفر سايز مريحة ومناسبة للإطلالات اليومية.",
      image: "images/products/tshirt.jpg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-cap-03",
      name: "كاب AY SE الإصدار الخاص",
      category: "apparel",
      price: 280,
      description: "كاب أسود أنيق بخامة متينة وتطريز ذهبي دقيق مع مقاس قابل للتعديل.",
      image: "images/products/cap.jpg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-mousepad-04",
      name: "ماوس باد AY SE الاحترافي XL",
      category: "tech",
      price: 320,
      description: "ماوس باد مكتبي واسع بحواف مخيطة ذهبية وسطح انسيابي للعمل والمونتاج والألعاب.",
      image: "images/products/mousepad.jpg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-stand-05",
      name: "حامل هاتف ومعدات تصوير مكتبي",
      category: "tech",
      price: 490,
      description: "حامل معدني متين قابل لتعديل الارتفاع والزاوية لتصوير الفيديوهات والبث المباشر.",
      image: "images/products/stand.jpg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-light-06",
      name: "إضاءة RGB مكتبية مدمجة",
      category: "tech",
      price: 680,
      description: "وحدة إضاءة احترافية مع حامل ثلاثي للتحكم في الألوان والسطوع أثناء التصوير.",
      image: "images/products/rgb-light.svg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-mug-07",
      name: "مج حراري AY SE ستانلس",
      category: "lifestyle",
      price: 260,
      description: "مج حراري أسود مطفي من الستانلس ستيل يحفظ حرارة المشروبات لساعات طويلة.",
      image: "images/products/mug.svg",
      featured: true,
      inStock: true
    },
    {
      id: "ayse-backpack-08",
      name: "شنطة ظهر AY SE للابتوب",
      category: "lifestyle",
      price: 890,
      description: "شنطة ظهر مقاومة للماء مع قسم مبطن للابتوب وتنظيم عملي للأجهزة والملحقات.",
      image: "images/products/backpack.svg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-pack-09",
      name: "باقة قوالب مونتاج وصناعة المحتوى",
      category: "digital",
      price: 350,
      description: "مجموعة قوالب وانتقالات ومؤثرات جاهزة لتسريع المونتاج وتحسين جودة الفيديوهات.",
      image: "images/products/digital-pack.svg",
      featured: false,
      inStock: true
    },
    {
      id: "ayse-guide-10",
      name: "دليل صناعة المحتوى وبناء البراند",
      category: "digital",
      price: 250,
      description: "كتاب رقمي عملي يشارك فيه سيف سامح حسني خطوات بناء هوية رقمية ناجحة.",
      image: "images/products/creator-guide.svg",
      featured: false,
      inStock: true
    }
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadOverrides() {
    try {
      var raw = localStorage.getItem(OVERRIDE_STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  var activeOverrides = loadOverrides();

  var SITE_CONFIG = Object.assign(
    {},
    DEFAULT_SITE_CONFIG,
    activeOverrides && activeOverrides.siteConfig ? activeOverrides.siteConfig : {}
  );

  var CATEGORIES =
    activeOverrides && Array.isArray(activeOverrides.categories)
      ? deepClone(activeOverrides.categories)
      : deepClone(DEFAULT_CATEGORIES);

  var PRODUCTS =
    activeOverrides && Array.isArray(activeOverrides.products)
      ? deepClone(activeOverrides.products)
      : deepClone(DEFAULT_PRODUCTS);

  function syncRuntimeReferences(nextConfig, nextCategories, nextProducts) {
    Object.keys(SITE_CONFIG).forEach(function (k) { delete SITE_CONFIG[k]; });
    Object.assign(SITE_CONFIG, nextConfig);

    CATEGORIES.length = 0;
    nextCategories.forEach(function (cat) { CATEGORIES.push(cat); });

    PRODUCTS.length = 0;
    nextProducts.forEach(function (prod) { PRODUCTS.push(prod); });
  }

  function normalizeCloudUrl(rawUrl) {
    var url = String(rawUrl || "").trim();
    if (!url || url === "رابط_قاعدة_البيانات_الذي_نسخته") return "";
    url = url.replace(/\/+$/, "");
    if (!/\.json(\?.*)?$/i.test(url)) {
      if (url.indexOf("firebaseio.com") !== -1 || url.indexOf("firebasedatabase.app") !== -1) {
        url += "/ayse_store.json";
      }
    }
    return url;
  }

  function getSavedAdminAuth() {
    try {
      var raw = localStorage.getItem("ayse_single_admin_v3");
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function applyCloudSnapshot(data) {
    if (!data || typeof data !== "object") {
      return { synced: false, reason: "empty" };
    }

    var nextConfig = data.siteConfig
      ? Object.assign({}, DEFAULT_SITE_CONFIG, data.siteConfig)
      : deepClone(SITE_CONFIG);
    if (!nextConfig.cloudSyncUrl && SITE_CONFIG.cloudSyncUrl) {
      nextConfig.cloudSyncUrl = SITE_CONFIG.cloudSyncUrl;
    }
    var nextCats = Array.isArray(data.categories) ? data.categories : deepClone(CATEGORIES);
    var nextProds = Array.isArray(data.products) ? data.products : deepClone(PRODUCTS);

    var payload = {
      siteConfig: nextConfig,
      categories: nextCats,
      products: nextProds,
      updatedAt: data.updatedAt || new Date().toISOString()
    };

    try {
      localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(payload));
      if (data.adminAuth && data.adminAuth.phone && data.adminAuth.passwordHash) {
        localStorage.setItem("ayse_single_admin_v3", JSON.stringify(data.adminAuth));
      }
    } catch (e) {
      // ignore storage quota errors
    }

    syncRuntimeReferences(payload.siteConfig, payload.categories, payload.products);
    global.dispatchEvent(new CustomEvent("ayse:data-synced", { detail: payload }));
    return { synced: true };
  }

  function isAnyCloudConfigured() {
    var hasRtdb = Boolean(normalizeCloudUrl(SITE_CONFIG.cloudSyncUrl));
    var hasFs = Boolean(global.AYSE_FIREBASE_SYNC && global.AYSE_FIREBASE_SYNC.isFirestoreConfigured());
    return hasRtdb || hasFs;
  }

  function pushToCloud() {
    var body = {
      siteConfig: SITE_CONFIG,
      categories: CATEGORIES,
      products: PRODUCTS,
      adminAuth: getSavedAdminAuth(),
      updatedAt: new Date().toISOString()
    };

    var tasks = [];
    var targetUrl = normalizeCloudUrl(SITE_CONFIG.cloudSyncUrl);

    if (targetUrl) {
      tasks.push(
        fetch(targetUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        }).then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return { pushed: true, via: "rtdb" };
        })
      );
    }

    if (global.AYSE_FIREBASE_SYNC && global.AYSE_FIREBASE_SYNC.isReady()) {
      tasks.push(global.AYSE_FIREBASE_SYNC.pushDoc(body));
    }

    if (!tasks.length) {
      return Promise.resolve({ pushed: false, reason: "no_cloud" });
    }

    return Promise.all(tasks).then(function () {
      return { pushed: true };
    });
  }

  function syncFromCloud() {
    var targetUrl = normalizeCloudUrl(SITE_CONFIG.cloudSyncUrl);
    if (!targetUrl) {
      return Promise.resolve({ synced: false, reason: "no_url" });
    }

    var bustUrl = targetUrl + (targetUrl.indexOf("?") === -1 ? "?t=" : "&t=") + Date.now();
    return fetch(bustUrl, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        return applyCloudSnapshot(data);
      })
      .catch(function (err) {
        return { synced: false, reason: err ? err.message : "network_error" };
      });
  }

  function saveOverrides(nextConfig, nextCategories, nextProducts) {
    var payload = {
      siteConfig: Object.assign({}, DEFAULT_SITE_CONFIG, nextConfig || SITE_CONFIG),
      categories: deepClone(nextCategories || CATEGORIES),
      products: deepClone(nextProducts || PRODUCTS),
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(payload));
    syncRuntimeReferences(payload.siteConfig, payload.categories, payload.products);
    return payload;
  }

  function resetOverrides() {
    localStorage.removeItem(OVERRIDE_STORAGE_KEY);
    syncRuntimeReferences(
      deepClone(DEFAULT_SITE_CONFIG),
      deepClone(DEFAULT_CATEGORIES),
      deepClone(DEFAULT_PRODUCTS)
    );
  }

  function hasActiveOverrides() {
    return Boolean(loadOverrides());
  }

  function getDefaults() {
    return {
      siteConfig: deepClone(DEFAULT_SITE_CONFIG),
      categories: deepClone(DEFAULT_CATEGORIES),
      products: deepClone(DEFAULT_PRODUCTS)
    };
  }

  function getProductById(productId) {
    return PRODUCTS.find(function (item) {
      return item.id === productId;
    }) || null;
  }

  function getCategoryById(categoryId) {
    return CATEGORIES.find(function (cat) {
      return cat.id === categoryId;
    }) || null;
  }

  function getFeaturedProducts() {
    return PRODUCTS.filter(function (item) {
      return item.featured;
    });
  }

  function getProductsByCategory(categoryId) {
    if (!categoryId || categoryId === "all") {
      return PRODUCTS.slice();
    }
    return PRODUCTS.filter(function (item) {
      return item.category === categoryId;
    });
  }

  function formatPrice(amount) {
    var numeric = Number(amount) || 0;
    return numeric.toLocaleString("en-US") + " " + SITE_CONFIG.currencyLabel;
  }

  /**
   * توليد نسخة محدثة كاملة من ملف js/products.js لتثبيت التعديلات على الاستضافة
   */
  function generateProductsJsSource() {
    var cfgJson = JSON.stringify(SITE_CONFIG, null, 4);
    var catJson = JSON.stringify(CATEGORIES, null, 4);
    var prodJson = JSON.stringify(PRODUCTS, null, 4);

    return (
      "/**\n" +
      " * AY SE — Exported Configuration, Categories & Products Data\n" +
      " * تم التصدير من لوحة تحكم الموقع في: " + new Date().toLocaleString("ar-EG") + "\n" +
      " */\n\n" +
      "(function (global) {\n" +
      '  "use strict";\n\n' +
      '  var OVERRIDE_STORAGE_KEY = "ayse_store_overrides_v1";\n\n' +
      "  var DEFAULT_SITE_CONFIG = " + cfgJson + ";\n\n" +
      "  var DEFAULT_CATEGORIES = " + catJson + ";\n\n" +
      "  var DEFAULT_PRODUCTS = " + prodJson + ";\n\n" +
      "  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }\n" +
      "  function loadOverrides() {\n" +
      "    try {\n" +
      "      var raw = localStorage.getItem(OVERRIDE_STORAGE_KEY);\n" +
      "      return raw ? JSON.parse(raw) : null;\n" +
      "    } catch (e) { return null; }\n" +
      "  }\n" +
      "  var activeOverrides = loadOverrides();\n" +
      "  var SITE_CONFIG = Object.assign({}, DEFAULT_SITE_CONFIG, activeOverrides && activeOverrides.siteConfig ? activeOverrides.siteConfig : {});\n" +
      "  var CATEGORIES = activeOverrides && Array.isArray(activeOverrides.categories) ? deepClone(activeOverrides.categories) : deepClone(DEFAULT_CATEGORIES);\n" +
      "  var PRODUCTS = activeOverrides && Array.isArray(activeOverrides.products) ? deepClone(activeOverrides.products) : deepClone(DEFAULT_PRODUCTS);\n" +
      "  function syncRuntimeReferences(nextConfig, nextCategories, nextProducts) {\n" +
      "    Object.keys(SITE_CONFIG).forEach(function (k) { delete SITE_CONFIG[k]; });\n" +
      "    Object.assign(SITE_CONFIG, nextConfig);\n" +
      "    CATEGORIES.length = 0; nextCategories.forEach(function (c) { CATEGORIES.push(c); });\n" +
      "    PRODUCTS.length = 0; nextProducts.forEach(function (p) { PRODUCTS.push(p); });\n" +
      "  }\n" +
      "  function saveOverrides(nextConfig, nextCategories, nextProducts) {\n" +
      "    var payload = { siteConfig: Object.assign({}, DEFAULT_SITE_CONFIG, nextConfig || SITE_CONFIG), categories: deepClone(nextCategories || CATEGORIES), products: deepClone(nextProducts || PRODUCTS), updatedAt: new Date().toISOString() };\n" +
      "    localStorage.setItem(OVERRIDE_STORAGE_KEY, JSON.stringify(payload));\n" +
      "    syncRuntimeReferences(payload.siteConfig, payload.categories, payload.products);\n" +
      "    return payload;\n" +
      "  }\n" +
      "  function resetOverrides() {\n" +
      "    localStorage.removeItem(OVERRIDE_STORAGE_KEY);\n" +
      "    syncRuntimeReferences(deepClone(DEFAULT_SITE_CONFIG), deepClone(DEFAULT_CATEGORIES), deepClone(DEFAULT_PRODUCTS));\n" +
      "  }\n" +
      "  function hasActiveOverrides() { return Boolean(loadOverrides()); }\n" +
      "  function getDefaults() { return { siteConfig: deepClone(DEFAULT_SITE_CONFIG), categories: deepClone(DEFAULT_CATEGORIES), products: deepClone(DEFAULT_PRODUCTS) }; }\n" +
      "  function getProductById(id) { return PRODUCTS.find(function (i) { return i.id === id; }) || null; }\n" +
      "  function getCategoryById(id) { return CATEGORIES.find(function (c) { return c.id === id; }) || null; }\n" +
      "  function getFeaturedProducts() { return PRODUCTS.filter(function (i) { return i.featured; }); }\n" +
      "  function getProductsByCategory(catId) { return (!catId || catId === \"all\") ? PRODUCTS.slice() : PRODUCTS.filter(function (i) { return i.category === catId; }); }\n" +
      "  function formatPrice(amount) { return (Number(amount) || 0).toLocaleString(\"en-US\") + \" \" + SITE_CONFIG.currencyLabel; }\n" +
      "  " + normalizeCloudUrl.toString() + "\n" +
      "  " + getSavedAdminAuth.toString() + "\n" +
      "  " + applyCloudSnapshot.toString() + "\n" +
      "  " + isAnyCloudConfigured.toString() + "\n" +
      "  " + pushToCloud.toString() + "\n" +
      "  " + syncFromCloud.toString() + "\n\n" +
      "  global.AYSE_DATA = {\n" +
      "    SITE_CONFIG: SITE_CONFIG, CATEGORIES: CATEGORIES, PRODUCTS: PRODUCTS,\n" +
      "    saveOverrides: saveOverrides, resetOverrides: resetOverrides, hasActiveOverrides: hasActiveOverrides,\n" +
      "    getDefaults: getDefaults, getProductById: getProductById, getCategoryById: getCategoryById,\n" +
      "    getFeaturedProducts: getFeaturedProducts, getProductsByCategory: getProductsByCategory,\n" +
      "    formatPrice: formatPrice, normalizeCloudUrl: normalizeCloudUrl, applyCloudSnapshot: applyCloudSnapshot,\n" +
      "    isAnyCloudConfigured: isAnyCloudConfigured, pushToCloud: pushToCloud,\n" +
      "    syncFromCloud: syncFromCloud, generateProductsJsSource: generateProductsJsSource\n" +
      "  };\n" +
      "})(window);\n"
    );
  }

  global.AYSE_DATA = {
    SITE_CONFIG: SITE_CONFIG,
    CATEGORIES: CATEGORIES,
    PRODUCTS: PRODUCTS,
    saveOverrides: saveOverrides,
    resetOverrides: resetOverrides,
    hasActiveOverrides: hasActiveOverrides,
    getDefaults: getDefaults,
    getProductById: getProductById,
    getCategoryById: getCategoryById,
    getFeaturedProducts: getFeaturedProducts,
    getProductsByCategory: getProductsByCategory,
    formatPrice: formatPrice,
    normalizeCloudUrl: normalizeCloudUrl,
    applyCloudSnapshot: applyCloudSnapshot,
    isAnyCloudConfigured: isAnyCloudConfigured,
    pushToCloud: pushToCloud,
    syncFromCloud: syncFromCloud,
    generateProductsJsSource: generateProductsJsSource
  };
})(window);
