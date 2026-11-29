// ==========================================================================
// نظام المصادقة وتسجيل الدخول الحقيقي - مدرسة عمرو عبد العزيز شعير
// متصل مباشرة بمشروع Firebase: school-home-work-5e970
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

// إعدادات مشروعك الحقيقية من Firebase
const firebaseConfig = {
  apiKey: "AIzaSyBkybIz2kj1am6IDDu9FWSe7DKyoqja6j8",
  authDomain: "school-home-work-5e970.firebaseapp.com",
  projectId: "school-home-work-5e970",
  storageBucket: "school-home-work-5e970.firebasestorage.app",
  messagingSenderId: "754656460848",
  appId: "1:754656460848:web:b98c45a033cb662013edf5",
  measurementId: "G-YB96NTSBCS"
};

// تهيئة التطبيق ونظام المصادقة
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// عناصر الواجهة
const authForm = document.getElementById("authForm");
const tabLogin = document.getElementById("tabLogin");
const tabRegister = document.getElementById("tabRegister");
const nameGroup = document.getElementById("nameGroup");
const roleGroup = document.getElementById("roleGroup");
const submitBtn = document.getElementById("authSubmitBtn");
const statusBox = document.getElementById("authStatus");
const userBadgeArea = document.getElementById("userBadgeArea");
const protectedNotice = document.getElementById("protectedNotice");

let mode = "login"; // 'login' أو 'register'

// التبديل بين تسجيل الدخول وإنشاء حساب جديد
if (tabLogin && tabRegister) {
  tabLogin.addEventListener("click", () => {
    mode = "login";
    tabLogin.classList.add("active");
    tabRegister.classList.remove("active");
    nameGroup.style.display = "none";
    roleGroup.style.display = "none";
    submitBtn.textContent = "تسجيل الدخول للمنصة";
    hideStatus();
  });

  tabRegister.addEventListener("click", () => {
    mode = "register";
    tabRegister.classList.add("active");
    tabLogin.classList.remove("active");
    nameGroup.style.display = "block";
    roleGroup.style.display = "block";
    submitBtn.textContent = "إنشاء حساب طالب / باحث جديد";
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

// تحديث شريط المستخدم العلوي في جميع الصفحات
function renderUserUI(user) {
  if (!userBadgeArea) return;
  if (user) {
    const displayName = user.displayName || user.email.split("@")[0];
    userBadgeArea.innerHTML = `
      <div class="user-badge">
        <span class="user-dot"></span>
        <span>مرحباً، <strong>${displayName}</strong></span>
        <button class="btn-logout" id="logoutBtn">خروج</button>
      </div>
    `;
    document.getElementById("logoutBtn").addEventListener("click", handleLogout);

    if (protectedNotice) {
      protectedNotice.innerHTML = `
        <div class="auth-status success" style="display:block; margin-bottom:1.5rem;">
          ✅ أنت مسجل الدخول حالياً باسم <strong>${displayName}</strong> (${user.email}) — جميع محاور البحث الـ 5 مفتوحة لك بالكامل.
        </div>
      `;
    }
  } else {
    userBadgeArea.innerHTML = `
      <a href="index.html#authSection" class="btn-outline" style="padding:0.45rem 1rem; font-size:0.85rem;">
        تسجيل الدخول
      </a>
    `;
  }
}

// معالجة إرسال النموذج (تسجيل دخول حقيقي أو إنشاء حساب جديد)
if (authForm) {
  authForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;
    const fullName = document.getElementById("authName")?.value.trim();
    const role = document.getElementById("authRole")?.value || "طالب بالصف الثاني الثانوي";

    if (password.length < 6) {
      showStatus("⚠️ كلمة المرور يجب أن تكون 6 أحرف أو أرقام على الأقل.", "error");
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "جاري الاتصال بالخادم...";

    try {
      if (mode === "register") {
        if (!fullName) {
          throw new Error("MISSING_NAME");
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, {
          displayName: `${fullName} (${role})`
        });
        showStatus("🎉 تم إنشاء حسابك الحقيقي بنجاح! جاري نقلك للمحور الأول...", "success");
        setTimeout(() => {
          window.location.href = "evolution.html";
        }, 1200);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        showStatus("✅ تم تسجيل الدخول بنجاح! مرحباً بك في منصة المدرسة.", "success");
        setTimeout(() => {
          window.location.href = "evolution.html";
        }, 1000);
      }
    } catch (err) {
      let msg = "حدث خطأ أثناء الاتصال، تأكد من تفعيل Email/Password في Firebase.";
      if (err.message === "MISSING_NAME") {
        msg = "يرجى كتابة الاسم الثلاثي للطالب.";
      } else if (err.code === "auth/email-already-in-use") {
        msg = "هذا البريد الإلكتروني مسجل مسبقاً، جرب تسجيل الدخول.";
      } else if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        msg = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
      } else if (err.code === "auth/invalid-email") {
        msg = "صيغة البريد الإلكتروني غير صحيحة.";
      } else if (err.code === "auth/operation-not-allowed") {
        msg = "يجب تفعيل خيار Email/Password من داخل لوحة Firebase Authentication أولاً.";
      } else if (err.code === "auth/unauthorized-domain") {
        msg = "يجب إضافة رابط GitHub Pages الخاص بك في Authorized Domains داخل Firebase.";
      }
      showStatus("❌ " + msg, "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = mode === "login" ? "تسجيل الدخول للمنصة" : "إنشاء حساب طالب / باحث جديد";
    }
  });
}

// تسجيل الخروج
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
    alert("يجب تسجيل الدخول بحسابك أولاً للوصول إلى صفحات البحث العلمي لمدرسة عمرو عبد العزيز شعير.");
    window.location.href = "index.html#authSection";
  }
});
