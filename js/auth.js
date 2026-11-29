// ==========================================================================
// نظام المصادقة وتسجيل الدخول الحقيقي - مدرسة عمرو عبد العزيز شعير
// متصل بمشروع Firebase: school-home-work-5e970
// ==========================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// إعدادات مشروعك الحقيية من Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBkybIz2kj1am6IDDu9FWSe7DKyoqja6j8",
  authDomain: "school-home-work-5e970.firebaseapp.com",
  projectId: "school-home-work-5e970",
  storageBucket: "school-home-work-5e970.firebasestorage.app",
  messagingSenderId: "754656460848",
  appId: "1:754656460848:web:b98c45a033cb662013edf5",
  measurementId: "G-YB96NTSBCS"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// 4 أكواد مخصصة لأدوار الفريق (اختيارية؛ ولو ترك الحقل فارغاً يُسجّل كـ "متفرج")
const ROLE_CODES = {
  "LEAD-2026": "قائد الفريق (Team Leader)",
  "WEB-2026": "مطور ومصمم الموقع الإلكتروني",
  "PPT-2026": "مصمم عرض PowerPoint والنتائج",
  "RES-2026": "باحث ومعد المحتوى العلمي"
};

// عناصر الواجهة
const authForm = document.getElementById("authForm");
const authSection = document.getElementById("authSection");
const loggedInBanner = document.getElementById("loggedInBanner");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const nameGroup = document.getElementById("nameGroup");
const roleCodeGroup = document.getElementById("roleCodeGroup");
const submitBtn = document.getElementById("authSubmitBtn");
const statusBox = document.getElementById("authStatus");
const userBadgeArea = document.getElementById("userBadgeArea");
const drawerUserArea = document.getElementById("drawerUserArea");
const protectedNotice = document.getElementById("protectedNotice");

let mode = "login"; // 'login' أو 'register'

// التبديل بين تسجيل الدخول وإنشاء حساب جديد
if (tabLogin && tabRegister) {
  tabLogin.addEventListener("click", () => {
    mode = "login";
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    if (nameGroup) nameGroup.style.display = "none";
    if (roleCodeGroup) roleCodeGroup.style.display = "none";
    if (submitBtn) submitBtn.textContent = "تسجيل الدخول للمنصة";
    hideStatus();
  });

  tabRegister.addEventListener("click", () => {
    mode = "register";
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    if (nameGroup) nameGroup.style.display = "block";
    if (roleCodeGroup) roleCodeGroup.style.display = "block";
    if (submitBtn) submitBtn.textContent = "إنشاء حساب جديد";
    hideStatus();
  });
}

function showStatus(msg, type) {
  if (!statusBox) return;
  statusBox.textContent = msg;
  statusBox.className = `auth-status ${type}`;
}

function hideStatus() {
  if (!statusBox) return;
  statusBox.className = "auth-status";
  statusBox.textContent = "";
}

// تحديد التخصص من الكود الاختياري
function resolveRoleFromCode(rawCode) {
  const cleanCode = (rawCode || "").trim().toUpperCase();
  if (!cleanCode) {
    return { valid: true, role: "متفرج" };
  }
  if (ROLE_CODES[cleanCode]) {
    return { valid: true, role: ROLE_CODES[cleanCode] };
  }
  return { valid: false, role: null };
}

// تحديث واجهة المستخدم في الهيدر، القائمة الجانبية للموبايل، والصفحة الرئيسية
function renderUserUI(user) {
  if (user) {
    const rawName = user.displayName || user.email.split("@")[0];

    if (userBadgeArea) {
      userBadgeArea.innerHTML = `
        <div class="user-badge">
          <span class="user-dot"></span>
          <span><strong>${rawName}</strong></span>
          <button class="btn-logout" id="logoutBtnDesktop">خروج</button>
        </div>
      `;
      document.getElementById("logoutBtnDesktop")?.addEventListener("click", handleLogout);
    }

    if (drawerUserArea) {
      drawerUserArea.innerHTML = `
        <div class="drawer-user-box">
          <div style="display:flex; align-items:center; gap:0.5rem; margin-bottom:0.35rem;">
            <span class="user-dot"></span>
            <strong style="font-size:0.95rem;">${rawName}</strong>
          </div>
          <div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:0.7rem;">${user.email}</div>
          <button class="btn-logout" id="logoutBtnDrawer" style="width:100%; padding:0.45rem;">تسجيل الخروج</button>
        </div>
      `;
      document.getElementById("logoutBtnDrawer")?.addEventListener("click", handleLogout);
    }

    // إخفاء بطاقة تسجيل الدخول في الرئيسية وإظهار بطاقة الترحيب
    if (authSection) {
      authSection.style.display = "none";
    }
    if (loggedInBanner) {
      loggedInBanner.style.display = "block";
      loggedInBanner.innerHTML = `
        <div class="card" style="border-color:rgba(16,185,129,0.45); background:rgba(16,185,129,0.08);">
          <div>
            <span class="card-tag" style="color:#6ee7b7; background:rgba(16,185,129,0.16);">✅ تم تسجيل الدخول بنجاح</span>
            <h3 style="font-size:1.3rem; font-weight:800; margin-bottom:0.4rem;">أهلاً بك، ${rawName}</h3>
            <p style="margin-bottom:1.1rem; font-size:0.92rem;">
              حسابك مفعّل (${user.email}) ويمكنك الآن الانتقال مباشرة إلى صفحات المحاور الخمسة والاختبارات التفاعلية.
            </p>
          </div>
          <div style="display:flex; gap:0.75rem; flex-wrap:wrap;">
            <a href="evolution.html" class="btn-primary">ابدأ من المحور الأول ←</a>
            <button type="button" class="btn-outline" id="logoutBtnBanner">تسجيل الخروج</button>
          </div>
        </div>
      `;
      document.getElementById("logoutBtnBanner")?.addEventListener("click", handleLogout);
    }

    if (protectedNotice) {
      protectedNotice.innerHTML = `
        <div class="auth-status success" style="display:block; margin-bottom:1.5rem;">
          ✅ مسجل الدخول باسم: <strong>${rawName}</strong> (${user.email})
        </div>
      `;
    }
  } else {
    if (userBadgeArea) {
      userBadgeArea.innerHTML = `
        <a href="index.html#authSection" class="btn-outline" style="padding:0.42rem 0.95rem; font-size:0.84rem;">
          تسجيل الدخول
        </a>
      `;
    }

    if (drawerUserArea) {
      drawerUserArea.innerHTML = `
        <div class="drawer-user-box">
          <div style="font-size:0.86rem; color:var(--text-muted); margin-bottom:0.65rem;">
            أنت غير مسجل دخول حالياً
          </div>
          <a href="index.html#authSection" class="btn-primary" id="drawerLoginLink" style="width:100%; padding:0.6rem; font-size:0.88rem;">
            تسجيل الدخول / إنشاء حساب
          </a>
        </div>
      `;
      document.getElementById("drawerLoginLink")?.addEventListener("click", () => {
        window.closeMobileDrawer?.();
      });
    }

    if (authSection) {
      authSection.style.display = "block";
    }
    if (loggedInBanner) {
      loggedInBanner.style.display = "none";
      loggedInBanner.innerHTML = "";
    }
  }
}

// معالجة إرسال النموذج
if (authForm) {
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const fullName = document.getElementById("authName")?.value.trim();
    const roleCodeInput = document.getElementById("authRoleCode")?.value || "";

    if (password.length < 6) {
      showStatus("⚠️ كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.", "error");
      return;
    }

    let resolvedRole = "متفرج";
    if (mode === "register") {
      if (!fullName) {
        showStatus("❌ يرجى كتابة الاسم.", "error");
        return;
      }
      const checkCode = resolveRoleFromCode(roleCodeInput);
      if (!checkCode.valid) {
        showStatus("❌ الكود الذي أدخلته غير صحيح. اتركه فارغاً للدخول كـ (متفرج) أو أدخل كود التخصص الصحيح.", "error");
        return;
      }
      resolvedRole = checkCode.role;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "جاري التحقق...";

    try {
      if (mode === "register") {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, {
          displayName: `${fullName} — ${resolvedRole}`
        });
        showStatus(`🎉 تم إنشاء الحساب (${resolvedRole}) بنجاح! جاري التحويل...`, "success");
        setTimeout(() => {
          window.location.href = "evolution.html";
        }, 1100);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        showStatus("✅ تم تسجيل الدخول بنجاح!", "success");
        setTimeout(() => {
          window.location.href = "evolution.html";
        }, 900);
      }
    } catch (err) {
      let msg = "حدث خطأ أثناء الاتصال بالخادم.";
      if (err.code === "auth/email-already-in-use") {
        msg = "هذا البريد الإلكتروني مسجل مسبقاً، اختر تبويب تسجيل الدخول.";
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        msg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      } else if (err.code === "auth/invalid-email") {
        msg = "صيغة البريد الإلكتروني غير صحيحة.";
      } else if (err.code === "auth/operation-not-allowed") {
        msg = "فعّل Email/Password من داخل Firebase Authentication.";
      } else if (err.code === "auth/unauthorized-domain") {
        msg = "أضف دومين github.io في Authorized Domains داخل Firebase.";
      }
      showStatus("❌ " + msg, "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = mode === "login" ? "تسجيل الدخول للمنصة" : "إنشاء حساب جديد";
    }
  });
}

async function handleLogout() {
  try {
    await signOut(auth);
    window.location.href = "index.html";
  } catch (err) {
    console.error("خطأ أثناء تسجيل الخروج:", err);
  }
}

// مراقبة حالة الجلسة وحماية الصفحات الداخلية
onAuthStateChanged(auth, (user) => {
  renderUserUI(user);

  const path = window.location.pathname;
  const isHomePage =
    path.endsWith("index.html") ||
    path.endsWith("/") ||
    path.split("/").pop() === "";

  if (!user && !isHomePage) {
    alert("يجب تسجيل الدخول أولاً للوصول إلى صفحات البحث العلمي لمدرسة عمرو عبد العزيز شعير.");
    window.location.href = "index.html#authSection";
  }
});
