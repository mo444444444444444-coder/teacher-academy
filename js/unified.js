/* توحيد teacher-academy: رابط واحد، تنقل داخلي منظم، بلا صفحات متفرقة.
   طبقة إضافية فقط: لا تعدل بيانات المنصة ولا لوحاتها القائمة،
   وتحافظ على معامل المدرس ?t= في كل رابط داخلي حتى لا تختلط منصة مدرس بغيره. */
(function () {
  "use strict";
  var tenant = new URLSearchParams(location.search).get("t");
  function href(route) {
    return (tenant ? "?t=" + encodeURIComponent(tenant) : "") + route;
  }

  var dock = [
    { route: "#/", ic: "🏠", label: "الرئيسية" },
    { route: "#/courses", ic: "🎓", label: "الكورسات" },
    { route: "#/search", ic: "🔍", label: "بحث" },
    { route: "#/me", ic: "👤", label: "حسابي" }
  ];
  var groups = [
    { title: "للطالب", links: [
      ["#/courses", "🎓", "الكورسات"], ["#/search", "🔍", "بحث"],
      ["#/leaderboard", "🏆", "ترتيب الطلاب"], ["#/notifications", "🔔", "الإشعارات"],
      ["#/store", "🛒", "المتجر"], ["#/me", "👤", "حسابي"],
      ["#/login", "🔑", "دخول الطالب"], ["#/signup", "✍️", "حساب طالب جديد"],
      ["#/verify", "✅", "التحقق من شهادة"]
    ]},
    { title: "للمدرس", links: [
      ["#/start", "🚀", "اعمل منصتك مجانًا"], ["#/teacher-login", "🧑‍🏫", "دخول المدرس"],
      ["#/teacher-signup", "📝", "حساب مدرس جديد"], ["#/teacher/home", "📊", "لوحة المدرس"],
      ["#/teacher/courses", "📚", "كورساتي"], ["#/teacher/quizzes", "❓", "امتحاناتي"],
      ["#/teacher/students", "👥", "طلابي"], ["#/teacher/codes", "🎟️", "أكواد الاشتراك"],
      ["#/teacher/bundles", "📦", "حزم الكورسات"], ["#/teacher/store", "🛍️", "متجري"],
      ["#/teacher/settings", "⚙️", "إعدادات منصتي"], ["#/plan", "💎", "الباقات"]
    ]},
    { title: "عام", links: [
      ["#/", "🏠", "الرئيسية"], ["#/owner", "👑", "لوحة الأدمن العام"]
    ]}
  ];

  /* فصل ظهور كل مدرس في البحث: عنوان ووصف وcanonical وبيانات منظمة
     باسم المدرس ومادته من إعداداته، فلا تختلط منصته بمنصة غيره.
     ملحوظة صريحة: هذا يضبط هوية الصفحة عند فتحها، أما فهرسة جوجل
     القوية لكل مدرس فتحتاج صفحة ثابتة مولدة له عند البيع (في التقرير). */
  function seo() {
    if (!tenant) return;
    var c = window.CONFIG || {};
    var name = c.TEACHER_NAME || c.BRAND || tenant;
    var subjects = (c.SUBJECTS || []).join(" و");
    var grade = c.GRADE || "";
    var title = name + (subjects ? " — " + subjects : "") + " | منصة المدرسين";
    var desc = "منصة " + name + (subjects ? " في " + subjects : "") +
      (grade ? " لطلاب " + grade : "") +
      ": كورسات ومحاضرات فيديو وامتحانات وواجبات ومتابعة تقدم الطالب.";
    var url = location.origin + location.pathname + "?t=" + encodeURIComponent(tenant);
    document.title = title;
    function meta(sel, attr, val) {
      var el = document.querySelector(sel);
      if (!el) { el = document.createElement("meta"); document.head.appendChild(el); }
      el.setAttribute(attr, val);
      return el;
    }
    meta('meta[name="description"]', "content", desc).setAttribute("name", "description");
    meta('meta[property="og:title"]', "content", title).setAttribute("property", "og:title");
    meta('meta[property="og:description"]', "content", desc).setAttribute("property", "og:description");
    meta('meta[property="og:url"]', "content", url).setAttribute("property", "og:url");
    var can = document.querySelector('link[rel="canonical"]');
    if (!can) { can = document.createElement("link"); can.rel = "canonical"; document.head.appendChild(can); }
    can.href = url;
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "EducationalOrganization",
      name: name, description: desc, url: url, inLanguage: "ar",
      founder: { "@type": "Person", name: name },
      areaServed: "EG"
    });
    document.head.appendChild(ld);
  }

  function build() {
    seo();
    if (document.getElementById("uni-dock")) return;

    var dev = document.createElement("div");
    dev.id = "uni-dev";
    dev.innerHTML = "منصة المدرسين — كل مدرس له منصته الخاصة بعزل تام<br>المطور <b>محمد شعبان محارب</b>";
    document.body.appendChild(dev);

    var nav = document.createElement("nav");
    nav.id = "uni-dock";
    nav.setAttribute("aria-label", "التنقل الرئيسي");
    nav.innerHTML = dock.map(function (d) {
      return '<a data-route="' + d.route + '" href="' + href(d.route) + '">' +
        '<span class="ic">' + d.ic + '</span>' + d.label + "</a>";
    }).join("") + '<button type="button" id="uni-more"><span class="ic">☰</span>كل الأقسام</button>';
    document.body.appendChild(nav);

    var sheet = document.createElement("div");
    sheet.id = "uni-sheet";
    sheet.innerHTML = '<div class="box" role="dialog" aria-label="كل أقسام المنصة">' +
      groups.map(function (g) {
        return "<h3>" + g.title + '</h3><div class="links">' + g.links.map(function (l) {
          return '<a href="' + href(l[0]) + '">' + l[1] + " " + l[2] + "</a>";
        }).join("") + "</div>";
      }).join("") +
      '<button type="button" class="close" id="uni-close">إغلاق</button></div>';
    document.body.appendChild(sheet);

    function open(v) { sheet.classList.toggle("open", v); }
    document.getElementById("uni-more").addEventListener("click", function () { open(true); });
    document.getElementById("uni-close").addEventListener("click", function () { open(false); });
    sheet.addEventListener("click", function (e) {
      if (e.target === sheet || e.target.closest("a")) open(false);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });

    function mark() {
      var h = location.hash || "#/";
      nav.querySelectorAll("a[data-route]").forEach(function (a) {
        var r = a.getAttribute("data-route");
        a.classList.toggle("on", r === "#/" ? (h === "#/" || h === "#" || h === "") : h.indexOf(r) === 0);
      });
    }
    window.addEventListener("hashchange", mark);
    mark();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
