/**
 * ==========================================================================
 * AY SE — Firebase Cloud Firestore Real-Time Sync (onSnapshot + setDoc)
 * ==========================================================================
 * يحتوي هذا الملف على إعدادات مشروع Firebase الخاص بك (ay-se-22de9)
 * ونظام الاستماع الفوري للتحديثات (onSnapshot) لتصل تعديلات الأدمن لكل الأجهزة.
 */

(function (global) {
  "use strict";

  var KEYS_STORAGE = "ayse_firebase_keys_v1";

  var DEFAULT_FIREBASE_CONFIG = {
    apiKey: "YOUR_API_KEY",
    authDomain: "ay-se-22de9.firebaseapp.com",
    databaseURL: "رابط_قاعدة_البيانات_الذي_نسخته",
    projectId: "ay-se-22de9",
    storageBucket: "ay-se-22de9.appspot.com",
    messagingSenderId: "373917109965",
    appId: "YOUR_APP_ID"
  };

  function getSavedKeys() {
    try {
      var raw = localStorage.getItem(KEYS_STORAGE);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function getActiveFirebaseConfig() {
    var saved = getSavedKeys();
    var merged = Object.assign({}, DEFAULT_FIREBASE_CONFIG);
    if (saved.apiKey) merged.apiKey = saved.apiKey.trim();
    if (saved.appId) merged.appId = saved.appId.trim();
    if (saved.databaseURL) merged.databaseURL = saved.databaseURL.trim();
    return merged;
  }

  function isFirestoreConfigured(cfg) {
    var c = cfg || getActiveFirebaseConfig();
    var hasApiKey = Boolean(c.apiKey && c.apiKey !== "YOUR_API_KEY");
    var hasAppId = Boolean(c.appId && c.appId !== "YOUR_APP_ID");
    var hasProject = Boolean(c.projectId);
    return hasApiKey && hasAppId && hasProject;
  }

  var firestoreState = {
    ready: false,
    db: null,
    configRef: null,
    setDocFn: null,
    unsubscribe: null
  };

  function startFirestoreListener() {
    var cfg = getActiveFirebaseConfig();
    if (!isFirestoreConfigured(cfg)) {
      return Promise.resolve({ started: false, reason: "missing_keys" });
    }

    if (global.location && global.location.protocol === "file:") {
      return Promise.resolve({ started: false, reason: "file_protocol" });
    }

    var cleanConfig = {
      apiKey: cfg.apiKey,
      authDomain: cfg.authDomain,
      projectId: cfg.projectId,
      storageBucket: cfg.storageBucket,
      messagingSenderId: cfg.messagingSenderId,
      appId: cfg.appId
    };
    if (cfg.databaseURL && cfg.databaseURL !== "رابط_قاعدة_البيانات_الذي_نسخته") {
      cleanConfig.databaseURL = cfg.databaseURL;
    }

    return Promise.all([
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js")
    ])
      .then(function (mods) {
        var appMod = mods[0];
        var fsMod = mods[1];

        var app = appMod.getApps().length
          ? appMod.getApp()
          : appMod.initializeApp(cleanConfig);
        var db = fsMod.getFirestore(app);
        var configRef = fsMod.doc(db, "settings", "global_config");

        if (typeof firestoreState.unsubscribe === "function") {
          firestoreState.unsubscribe();
        }

        firestoreState.ready = true;
        firestoreState.db = db;
        firestoreState.configRef = configRef;
        firestoreState.setDocFn = fsMod.setDoc;

        firestoreState.unsubscribe = fsMod.onSnapshot(configRef, function (docSnap) {
          if (docSnap.exists() && global.AYSE_DATA && global.AYSE_DATA.applyCloudSnapshot) {
            var data = docSnap.data();
            global.AYSE_DATA.applyCloudSnapshot(data);
          }
        });

        return { started: true };
      })
      .catch(function (err) {
        return { started: false, reason: err ? err.message : "sdk_error" };
      });
  }

  function pushDoc(payload) {
    if (!firestoreState.ready || !firestoreState.configRef || !firestoreState.setDocFn) {
      return Promise.resolve({ pushed: false, reason: "not_ready" });
    }
    return firestoreState.setDocFn(firestoreState.configRef, payload).then(function () {
      return { pushed: true, via: "firestore" };
    });
  }

  function saveFirebaseKeys(apiKey, appId) {
    var next = {
      apiKey: String(apiKey || "").trim(),
      appId: String(appId || "").trim()
    };
    localStorage.setItem(KEYS_STORAGE, JSON.stringify(next));
    return startFirestoreListener();
  }

  document.addEventListener("DOMContentLoaded", function () {
    startFirestoreListener();
  });

  global.AYSE_FIREBASE_SYNC = {
    DEFAULT_FIREBASE_CONFIG: DEFAULT_FIREBASE_CONFIG,
    getActiveFirebaseConfig: getActiveFirebaseConfig,
    isFirestoreConfigured: isFirestoreConfigured,
    isReady: function () { return firestoreState.ready; },
    startFirestoreListener: startFirestoreListener,
    saveFirebaseKeys: saveFirebaseKeys,
    pushDoc: pushDoc
  };
})(window);
