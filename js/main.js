// ==========================================================================
// التفاعلات والأنيميشن - منصة مدرسة عمرو عبد العزيز شعير
// الصف الثاني الثانوي - مادة البرمجة والذكاء الاصطناعي
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // 1. أنيميشن ظهور العناصر تدريجياً عند التمرير (Scroll Reveal)
  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  // 2. تمييز رابط الصفحة الحالية في شريط التنقل
  const currentFile = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    if (href === currentFile) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });
});

// 3. دالة تصحيح الأسئلة التفاعلية في صفحات المحاور
window.checkQuizAnswer = function (btn, isCorrect, feedbackId, explanation) {
  const box = document.getElementById(feedbackId);
  const parent = btn.parentElement;

  if (parent) {
    parent.querySelectorAll("button").forEach((b) => {
      b.disabled = true;
      b.style.opacity = "0.6";
    });
  }

  btn.style.opacity = "1";
  btn.style.borderColor = isCorrect ? "#10b981" : "#ef4444";
  btn.style.background = isCorrect ? "rgba(16,185,129,0.2)" : "rgba(239,68,68,0.2)";

  if (box) {
    box.style.display = "block";
    box.className = `auth-status ${isCorrect ? "success" : "error"}`;
    box.innerHTML = isCorrect
      ? `✅ إجابة صحيحة! ${explanation}`
      : `❌ إجابة غير دقيقة. ${explanation}`;
  }
};
