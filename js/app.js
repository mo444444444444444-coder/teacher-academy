(function(){
const C=window.CONFIG,BASE=Object.assign({},window.CONFIG),DB=window.DB,$app=document.getElementById("app");
const richNotes=h=>{
  if(!h) return "";
  let x=String(h);
  x=x.replace(/<\s*(script|style|iframe|object|embed)[\s\S]*?<\s*\/\s*\1\s*>/gi,"");
  x=x.replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi,"");
  x=x.replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi,"$1=$2#$2");
  x=x.replace(/<\s*(\/?)\s*([a-z0-9]+)((?:[^>"']|"[^"]*"|'[^']*')*)>/gi,(m,sl,tag,attrs)=>{
    const allow=["p","br","b","strong","i","em","u","ul","ol","li","h3","h4","img","a","blockquote","table","thead","tbody","tr","td","th","hr","span","div","sub","sup"];
    const t=tag.toLowerCase();
    if(allow.indexOf(t)<0) return "";
    if(t==="img"){
      const src=(attrs.match(/src\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i)||[])[1]||"";
      const url=src.replace(/^["']|["']$/g,"");
      if(!/^https?:\/\//i.test(url)) return "";
      const alt=(attrs.match(/alt\s*=\s*("[^"]*"|'[^']*')/i)||[])[1]||'""';
      return `<img src="${url.replace(/"/g,"&quot;")}" alt=${alt} style="max-width:100%;height:auto;border-radius:12px;display:block;margin:10px 0">`;
    }
    if(t==="a"){
      const href=(attrs.match(/href\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i)||[])[1]||"";
      const url=href.replace(/^["']|["']$/g,"");
      if(!/^https?:\/\//i.test(url)) return "";
      return `<a href="${url.replace(/"/g,"&quot;")}" target="_blank" rel="noopener">`;
    }
    return `<${sl}${t}>`;
  });
  return x;
};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>{u=String(u||"").trim();return /^(https?:\/\/|icons\/|assets\/|\.\/|data:image\/(png|jpeg|webp);base64,)/i.test(u)?u:""};
const toast=m=>{const t=document.getElementById("toast");t.textContent=m;t.classList.add("show");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("show"),2400)};
const driveId=v=>{const m=(v||"").match(/drive\.google\.com\/file\/d\/([\w-]+)/);return m?m[1]:""};
const ytId=v=>{v=(v||"").trim();if(!v)return"";const m=v.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);return m?m[1]:(/^[\w-]{11}$/.test(v)?v:"")};
const fdate=t=>new Date(t).toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"short"});
let me=null;
const wa=(num,text)=>"https://wa.me/"+num+(text?"?text="+encodeURIComponent(text):"");
const intl=p=>"20"+String(p).replace(/^0/,"");
function shade(hex,amt){const n=parseInt(hex.replace("#",""),16);let r=(n>>16)+amt,g=(n>>8&255)+amt,b=(n&255)+amt;const c=v=>Math.max(0,Math.min(255,v));return "#"+((1<<24)+(c(r)<<16)+(c(g)<<8)+c(b)).toString(16).slice(1)}
function applyTheme(){const r=document.documentElement.style;const p=C.COLOR_PRIMARY||"#0b1f3a",a=C.COLOR_ACCENT||"#f5b83d";
 r.setProperty("--gold",a);r.setProperty("--gold2",shade(a,-34));r.setProperty("--goldl",shade(a,70));
 document.documentElement.dataset.theme=localStorage.getItem("acad_theme")||(C.THEME_DEFAULT==="light"?"light":"dark");
 const FONTS=window.FONT_CHOICES||{};const fh=C.FONT_HEAD&&FONTS[C.FONT_HEAD],fb=C.FONT_BODY&&FONTS[C.FONT_BODY];
 [[fh,"--disp",C.FONT_HEAD],[fb,"--body",C.FONT_BODY]].forEach(([f,v,n])=>{if(f){r.setProperty(v,`'${n}',system-ui,Tahoma,sans-serif`);if(f!=="builtin"&&!document.querySelector(`link[data-f="${n}"]`)){const l=document.createElement("link");l.rel="stylesheet";l.dataset.f=n;l.href="https://fonts.googleapis.com/css2?family="+f+"&display=swap";document.head.appendChild(l)}}else r.removeProperty(v)});
 if(C.RADIUS!==undefined&&C.RADIUS!==""&&!isNaN(+C.RADIUS))r.setProperty("--r",Math.max(0,Math.min(32,+C.RADIUS))+"px");else r.removeProperty("--r");
 if(C.FAVICON_URL&&safeUrl(C.FAVICON_URL)){let l=document.querySelector("link[rel=icon]");if(!l){l=document.createElement("link");l.rel="icon";document.head.appendChild(l)}l.href=safeUrl(C.FAVICON_URL)}
 document.title=C.BRAND+" | "+(C.GRADE||"");const m=document.querySelector('meta[name=theme-color]');if(m)m.content=p}
window.APP={applyTheme,safeUrl,esc,toast,ytId,fdate,wa,intl,C,DB,shell:null,getMe:()=>me,route:()=>route(),start:()=>route()};

async function refreshMe(){me=await DB.me()}
const logoHtml=()=>C.LOGO_URL?`<img src="${esc(safeUrl(C.LOGO_URL))}" alt="" style="width:40px;height:40px;border-radius:13px;object-fit:cover;box-shadow:0 6px 20px rgba(232,184,74,.25)">`:`<i>${esc(C.LOGO_LETTER||(C.BRAND||"A")[0])}</i>`;

function shell(inner,active){
  const teacher=DB.isStaff();
  document.body.classList.toggle("staff",active==="teacher");
  const nav=`<nav class="main">
   <a href="#/" class="hide-m ${active==="home"?"on":""}">الرئيسية</a>
   <a href="#/courses" class="hide-m ${active==="courses"?"on":""}">الكورسات</a><a href="#/leaderboard" class="hide-m ${active==="lb"?"on":""}">لوحة الشرف</a>
   ${me?`<a href="#/me" class="hide-m ${active==="me"?"on":""}">حسابي</a>`:""}
   ${teacher?`<a href="#/teacher" class="hide-m ${active==="teacher"?"on":""}">${DB.role()==="owner"?"لوحة المدرس":"لوحة الفريق"}</a>`:""}
   ${me?`<a href="#/notifications" id="nb" aria-label="الإشعارات" title="الإشعارات" style="position:relative;display:inline-flex;align-items:center;padding:0 6px"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><i id="nbadge" style="display:none;position:absolute;top:-2px;inset-inline-start:-2px;background:var(--bad);color:#fff;border-radius:99px;font-size:10px;padding:1px 5px;font-style:normal">0</i></a>`:""}<button id="th" aria-label="الوضع الليلي" title="الوضع الليلي"></button>${me||teacher?`<button id="lo">خروج</button>`:`<a href="#/login" class="on">دخول</a>`}
  </nav>`;
  const tb=`<div class="tabbar">
    <a href="#/" class="${active==="home"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8v10H3z"/></svg></b>الرئيسية</a>
    <a href="#/courses" class="${active==="courses"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h7a3 3 0 013 3v12a3 3 0 00-3-3H4zM20 5h-6"/></svg></b>الكورسات</a>
    ${me?`<a href="${me?"#/plan":"#/login"}" class="${active==="plan"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg></b>${me?"خطتي":"دخول"}</a>`:""}
    <a href="${me?"#/me":"#/login"}" class="${active==="me"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></b>${me?"حسابي":"دخول"}</a>
    ${teacher?`<a href="#/teacher" class="${active==="teacher"?"on":""}"><b><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></b>المدرس</a>`:""}
  </div>`;
  const waBtn=C.WHATSAPP?`<a class="wa" href="${wa(esc(C.WHATSAPP),"أهلاً "+C.TEACHER_NAME+"، عندي استفسار")}" target="_blank" rel="noopener" aria-label="واتساب"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>`:"";
  const tbOut=(active==="teacher")?"":tb;
  $app.innerHTML=`<header class="top"><div class="wrap"><a class="logo" href="#/">${logoHtml()}<span>${esc(C.BRAND)}</span></a>${nav}</div></header>${inner}${tbOut}${waBtn}`;
  const th=document.getElementById("th");if(th)th.onclick=()=>{localStorage.setItem("acad_theme",document.documentElement.dataset.theme==="dark"?"light":"dark");applyTheme()};
  const lo=document.getElementById("lo");if(lo)lo.onclick=async()=>{await DB.logout();me=null;location.hash="#/";toast("تم تسجيل الخروج")};
  window.scrollTo(0,0);
  if(me){DB.notifUnread().then(n=>{const b=document.getElementById("nbadge");if(b&&n>0){b.textContent=n>9?"9+":n;b.style.display="inline-block"}}).catch(()=>{})}
}
window.APP.shell=shell;
const demoNote=()=>DB.demo?`<div class="note">وضع التجربة: البيانات محفوظة على جهازك بس، ومحدش تاني هيشوفها. بعد ربط قاعدة البيانات هتبقى حقيقية لكل الطلاب.</div>`:"";
const footer=()=>`<footer><div class="wrap fgrid"><div><b class="fb">${esc(C.BRAND)}</b><p>${esc(C.BIO||"")}</p></div><div><h4>روابط</h4><a href="#/">الرئيسية</a><a href="#/courses">الكورسات</a><a href="#/leaderboard">لوحة الشرف</a><a href="#/store">المتجر</a><a href="#/verify">التحقق من شهادة</a><a href="#/login">تسجيل الدخول</a></div><div><h4>تواصل</h4><span>${esc(C.TEACHER_NAME)}</span>${(C.SUBJECTS||[]).length?`<span>${esc(C.SUBJECTS.join(" - "))}${C.GRADE?" - "+esc(C.GRADE):""}</span>`:""}${C.WHATSAPP?`<a target="_blank" rel="noopener" href="${wa(esc(C.WHATSAPP),"أهلاً")}">واتساب</a>`:""}</div></div><div class="wrap fcopy">جميع الحقوق محفوظة ${new Date().getFullYear()} - ${esc(C.BRAND)}</div></footer>`;

// ---------- الصفحات ----------
async function lastLesson(){
  const act=(await DB.activity(me.id)).slice().sort((a,b)=>b.at-a.at)[0]; if(!act) return null;
  const l=await DB.lesson(act.lesson_id); if(!l) return null;
  return (await DB.enrolled(me.id,l.course_id))?l:null;
}
async function plan(){
  if(!me){location.hash="#/login";return}
  const per=+(localStorage.getItem("plan_per_"+me.id)||1);const pr=await DB.progress(me.id);const todo=[];
  for(const c of await DB.courses()){ if(!(await DB.enrolled(me.id,c.id)))continue; for(const l of await DB.lessons(c.id)) if(!pr.some(p=>p.lesson_id===l.id)) todo.push({l,c}) }
  const days=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];const t0=new Date();
  const rows=[];for(let i=0;i<7;i++){const d=new Date(t0.getTime()+i*864e5);rows.push(`<div class="card" style="margin-bottom:8px"><b>${days[d.getDay()]}</b> <span class="mini">${d.toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"long"})}</span>${todo.slice(i*per,i*per+per).map(x=>`<div style="margin-top:6px"><a href="#/lesson/${x.l.id}">${esc(x.l.title)}</a> <span class="mini">(${esc(x.c.title)})</span></div>`).join("")||`<div class="mini" style="margin-top:6px">راحة أو مراجعة </div>`}</div>`)}
  shell(`<main class="page"><div class="wrap" style="max-width:720px"><h1 class="pt">خطة المذاكرة الأسبوعية</h1><div class="crumb">دروسك الجاية متوزعة على 7 أيام. باقي ${todo.length} درس.</div>
   <div class="card" style="margin-bottom:12px"><label class="f" style="margin:0">عدد الدروس في اليوم <select class="inp" id="per">${[1,2,3,4].map(n=>`<option ${n===per?"selected":""}>${n}</option>`).join("")}</select></label></div>${rows.join("")}</div></main>${footer()}`,"plan");
  document.getElementById("per").onchange=e=>{localStorage.setItem("plan_per_"+me.id,e.target.value);plan()};
}
const IC={
 play:'<path d="M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM10 9l5 3-5 3z"/>',
 file:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 17h6"/>',
 check:'<path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>',
 chat:'<path d="M21 12a8 8 0 01-11.5 7.2L4 21l1.8-5.5A8 8 0 1121 12zM9 11h6M9 14h4"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4"/>',
 phone:'<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
 award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 5a3.5 3.5 0 010 7M18 14.5c2 .6 3.5 2.2 3.5 5"/>',
 chart:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 live:'<circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 000 11.4M17.7 6.3a8 8 0 010 11.4M3.5 3.5a12 12 0 000 17M20.5 3.5a12 12 0 010 17"/>',
 lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>'};
const ic=(k,s)=>`<svg viewBox="0 0 24 24" width="${s||26}" height="${s||26}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</svg>`;
const DEF_FAQ=[["إزاي أشترك في الكورس؟","سجّل حساب برقم موبايلك، واطلب كود الاشتراك من المدرس، واكتبه في صفحة الكورس وكل الدروس بتتفتح."],["أقدر أذاكر من الموبايل؟","أكيد. المنصة بتشتغل على أي موبايل، وتقدر تضيفها على الشاشة الرئيسية وتفتحها زي التطبيق."],["الكويزات بتتصحح إزاي؟","بعد التسليم بتشوف درجتك وإجاباتك الصح والغلط فوراً، وتقدر تعيد الكويز."],["ولي الأمر يقدر يتابعني؟","أيوه. كل طالب له لينك خاص يشوف منه تقدمه ودرجاته من غير ما يحتاج حساب."],["لو واجهت مشكلة أعمل إيه؟","اكتب سؤالك تحت الدرس أو كلّم المدرس على واتساب وهتلاقي الرد."]];
const DEF_TEST=[["طالبة ثانوي","الشرح منظم والكويزات بتفهمني غلطاتي فوراً. بقيت أذاكر من الموبايل في أي وقت.","assets/s1.jpg"],["طالب ثانوي","أحلى حاجة إني أعيد الدرس كل ما أحتاج، وأسأل وألاقي الرد تحت الدرس.","assets/s2.jpg"],["ولي أمر","لينك المتابعة خلاني أشوف مستوى ابني ودرجاته بدون ما أسأل كل شوية.",""]];
function reveal(){const els=document.querySelectorAll(".rv");if(!("IntersectionObserver" in window)||localStorage.acad_noanim==="1"||matchMedia("(prefers-reduced-motion:reduce)").matches){els.forEach(e=>e.classList.add("in"));document.querySelectorAll("[data-n]").forEach(e=>e.textContent=e.dataset.n);return}
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}}),{threshold:.12});els.forEach(e=>io.observe(e));
 const cio=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;cio.unobserve(x.target);const el=x.target,t=+el.dataset.n,s=performance.now();(function f(n){const p=Math.min(1,(n-s)/1100);el.textContent=Math.round(t*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)})(s)}),{threshold:.6});
 document.querySelectorAll("[data-n]").forEach(e=>cio.observe(e))}
async function home(){
  const cs=await DB.courses();const ann=await DB.announcements();const resume=me?await lastLesson():null;
  let nl=0;for(const c of cs){try{nl+=(await DB.lessons(c.id)).length}catch(e){}}
  let cCount=cs.length;try{const pc=(DB.publicCounts?await DB.publicCounts():null);if(pc&&+pc.lessons>nl){nl=+pc.lessons;cCount=Math.max(cCount,+pc.courses||0)}}catch(e){}
  const heroImg=safeUrl(C.PHOTO_URL)||safeUrl(C.HERO_IMAGE)||"assets/hero.jpg";
  const faqs=C.FAQ||DEF_FAQ,tests=C.TESTIMONIALS||DEF_TEST;
  const nameRaw=(C.TEACHER_NAME||"").trim();
  shell(`
  <section class="hero"><div class="wrap">
    <div class="hc rv"><span class="badge">${esc(C.HERO_BADGE||"")}</span>
    <h1>${esc(C.TAGLINE)}</h1>
    <p>${esc(C.BIO||"")}</p>
    <div class="cta"><a class="btn lg" href="${me?"#/courses":"#/signup"}">${me?"روح للكورسات":"سجل دلوقتي مجانا"}</a><a class="btn lg light" href="#/courses">شوف الكورسات</a></div>
    <div class="trust"><div class="stack"><img src="assets/s1.jpg" alt=""><img src="assets/s2.jpg" alt=""><i>${ic("users",18)}</i></div><span>دروس، كويزات، ومتابعة ولي الأمر في مكان واحد</span></div></div>
    <div class="hv rv"><div class="frame"><img src="${esc(heroImg)}" alt="${esc(nameRaw)}" fetchpriority="high"><div class="shade"></div>
      <div class="plate"><b>${esc(nameRaw)}</b><span>${esc((C.SUBJECTS||[]).join(" - "))}${C.GRADE?" - "+esc(C.GRADE):""}</span></div></div>
      <div class="chip c1"><span class="ring" style="--p:92"><b>92%</b></span><div><b>نتيجة الكويز</b><span>اتصحح فوراً</span></div></div>
      <div class="chip c2"><i>${ic("shield",20)}</i><div><b>تقرير ولي الأمر</b><span>جاهز بلينك خاص</span></div></div>
      <div class="chip c3"><i>${ic("play",20)}</i><div><b>كمّل من حيث وقفت</b><span>الدرس التالي</span></div></div></div>
  </div></section>
  <section class="band" data-sec="band"><div class="wrap"><div class="in">
    <div><b data-n="${cCount}">0</b><span>كورس متاح</span></div><div><b data-n="${nl}">0</b><span>درس ومحتوى</span></div><div><b>24/7</b><span>متاح في أي وقت</span></div><div><b>100%</b><span>على الموبايل</span></div></div></div></section>
  ${safeUrl(C.LIVE_LINK)?`<section class="block" style="padding-bottom:0"><div class="wrap"><div class="card" style="border-color:#e0245e"><div class="row"><b>لايف دلوقتي: ${esc(C.LIVE_TITLE||"حصة لايف")}</b><span class="sp"></span>${C.LIVE_AT?`<span class="mini">${esc(C.LIVE_AT)}</span>`:""}<a class="btn sm" target="_blank" rel="noopener" href="${esc(safeUrl(C.LIVE_LINK))}">ادخل الحصة</a></div></div></div></section>`:""}
  ${resume?`<section class="block" style="padding-bottom:0"><div class="wrap"><div class="card" style="border-color:var(--ok)"><div class="row"><b>كمّل من حيث وقفت: ${esc(resume.title)}</b><span class="sp"></span><a class="btn sm" href="#/lesson/${resume.id}">كمّل</a><a class="btn sm ghost" href="#/plan">خطتي</a></div></div></div></section>`:""}
  ${ann.length?`<section class="block" style="padding-bottom:0"><div class="wrap"><div class="card" style="border-color:var(--gold)"><h3>إعلانات</h3>${ann.slice(0,3).map(a=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)">${esc(a.text)} <span class="mini">(${fdate(a.at)})</span>${safeUrl(a.link)?` <a class="btn sm" href="${esc(safeUrl(a.link))}" target="_blank" rel="noopener">ادخل</a>`:""}</div>`).join("")}</div></div></section>`:""}
  <section class="block" data-sec="bento"><div class="wrap"><div class="sh rv"><span class="eyebrow">المميزات</span><h2>كل اللي محتاجه للمذاكرة في مكان واحد</h2><p class="sub">تجربة مصممة علشان الطالب يفهم ويتابع، وولي الأمر يطمن.</p></div>
   <div class="bento">
    <div class="card b1 rv"><div class="vis v-video"><div class="scr"><span class="pl">${ic("play",22)}</span><div class="pb"><i style="width:62%"></i></div></div><div class="ls"><u></u><u class="on"></u><u></u></div></div><h3>دروس فيديو منظمة</h3><p>كل درس بالترتيب، وتقدر تعيده وتكمل من حيث وقفت.</p></div>
    <div class="card b2 rv"><div class="vis v-quiz"><div class="q"><b>سؤال 3 من 10</b><u class="r"></u><u class="r s"></u><u class="r"></u></div><span class="ring" style="--p:88"><b>88%</b></span></div><h3>كويزات بتتصحح فوراً</h3><p>اعرف مستواك وغلطاتك بعد كل درس.</p></div>
    <div class="card feat rv"><div class="ic">${ic("file")}</div><h3>ملفات PDF</h3><p>ملازم وملخصات تحملها وتذاكر منها.</p></div>
    <div class="card feat rv"><div class="ic">${ic("chat")}</div><h3>اسأل المدرس</h3><p>اكتب سؤالك تحت الدرس وهتلاقي الرد.</p></div>
    <div class="card b3 rv"><div class="vis v-rep"><i style="height:38%"></i><i style="height:60%"></i><i style="height:48%"></i><i style="height:78%"></i><i style="height:92%"></i></div><h3>تقرير ولي الأمر</h3><p>لينك خاص يتابع منه ولي الأمر تقدمك ودرجاتك من غير حساب.</p></div>
    <div class="card feat rv"><div class="ic">${ic("phone")}</div><h3>على الموبايل</h3><p>ضيفها على شاشتك وتشتغل زي التطبيق.</p></div>
    <div class="card feat rv"><div class="ic">${ic("award")}</div><h3>شهادات</h3><p>شهادة إتمام بعد إنهاء الكورس.</p></div>
       </div></div></section>
  <section class="block" data-sec="courses" style="padding-top:0"><div class="wrap"><div class="sh rv"><span class="eyebrow">الكورسات</span><h2>اختار كورسك</h2></div>
   <div class="grid g3">${cs.map(courseCard).join("")||`<div class="empty-state">لسه مفيش كورسات.</div>`}</div></div></section>
  <section class="block" data-sec="steps" style="padding-top:0"><div class="wrap"><div class="sh rv"><span class="eyebrow">ابدأ</span><h2>إزاي تشترك؟</h2><p class="sub">3 خطوات بس</p></div>
   <div class="steps">${[["1","سجل حساب","برقم موبايلك وباسورد."],["2","خد كود الاشتراك",esc(C.PAYMENT_INFO||"")],["3","اكتب الكود وذاكر","وكل الدروس تفتحلك على طول."]].map((x,i)=>`<div class="step rv"><span class="num">${x[0]}</span><h3>${x[1]}</h3><p>${x[2]}</p>${i===1&&C.WHATSAPP?`<a class="btn sm" style="margin-top:10px" target="_blank" rel="noopener" href="${wa(esc(C.WHATSAPP),"أهلاً "+C.TEACHER_NAME+"، عايز أشترك وأخد كود التفعيل")}">اطلب الكود على واتساب</a>`:""}</div>`).join("")}</div></div></section>
  ${tests.length?`<section class="block" data-sec="tests" style="padding-top:0"><div class="wrap"><div class="sh rv"><span class="eyebrow">آراء</span><h2>الطلاب بيقولوا إيه</h2></div>
   <div class="grid g3">${tests.map(t=>`<div class="card tst rv"><div class="stars">${"★".repeat(5)}</div><p>${esc(t[1])}</p><div class="who">${t[2]?`<img src="${esc(safeUrl(t[2]))}" alt="">`:`<i>${ic("users",18)}</i>`}<b>${esc(t[0])}</b></div></div>`).join("")}</div>${DB.demo?`<p class="mini" style="margin-top:12px">آراء نموذجية للتجربة. استبدلها بآراء حقيقية في config.js (TESTIMONIALS) أو احذفها.</p>`:""}</div></section>`:""}
  <section class="block" data-sec="faq" style="padding-top:0"><div class="wrap faqw"><div class="sh rv"><span class="eyebrow">أسئلة</span><h2>أسئلة شائعة</h2></div>
   <div class="faq rv">${faqs.map(f=>`<details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join("")}</div></div></section>
  <section class="block" data-sec="cta" style="padding-top:0"><div class="wrap"><div class="cta-band rv"><div><h2>جاهز تبدأ؟</h2><p>سجل حسابك دلوقتي وابدأ أول درس مجاناً.</p></div><div class="row"><a class="btn lg dk" href="${me?"#/courses":"#/signup"}">${me?"روح للكورسات":"سجل دلوقتي"}</a>${C.WHATSAPP?`<a class="btn lg light" target="_blank" rel="noopener" href="${wa(esc(C.WHATSAPP),"أهلاً "+C.TEACHER_NAME+"، عندي استفسار")}">كلمنا على واتساب</a>`:""}</div></div></div></section>
  ${footer()}`,"home");
  const SEC=C.SECTIONS||{};document.querySelectorAll("[data-sec]").forEach(e=>{if(SEC[e.dataset.sec]===false)e.remove()});
  reveal();
}
function priceBadge(c){
  const out=[];
  if(c.is_free) out.push(`<span class="pill ok">كورس مجاني</span>`);
  else if(c.price) out.push(`<span class="pill ok">${c.old_price?`<s style="opacity:.6;margin-inline-end:6px">${esc(c.old_price)}</s>`:""}${esc(c.price)}</span>`);
  if(c.month) out.push(`<span class="pill">${esc(c.month)}</span>`);
  if(c.starts){const d=new Date(c.starts);if(!isNaN(d))out.push(`<span class="pill gold">${d>new Date()?"يبدأ ":"بدأ "}${d.toLocaleDateString("ar-EG-u-nu-latn",{day:"numeric",month:"long"})}</span>`)}
  return out.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0">${out.join("")}</div>`:""
}
function courseCard(c){return `<a class="card course" href="#/course/${c.id}"><div class="thumb" ${c.image?`style="background-image:url(${esc(c.image)});background-size:cover;background-position:center"`:""}><svg viewBox="0 0 24 24" width="60" height="60" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="position:relative;filter:drop-shadow(0 6px 24px rgba(232,184,74,.55))"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/></svg></div><span class="pill gold">${esc(c.grade||"")}</span><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p>${priceBadge(c)}<span class="btn sm dark">ادخل الكورس</span></a>`}

async function courses(){
  let cs=await DB.courses();const hasDemo=cs.some(c=>c.is_demo);const subj=decodeURIComponent((location.hash.split("?s=")[1]||""));const subs=[...new Set(cs.map(c=>c.subject).filter(Boolean))];if(subj)cs=cs.filter(c=>c.subject===subj);
  const bun=await DB.publicBundles();
  const bunBlock=bun.length?`<div style="margin-bottom:18px">${bun.map(b=>`<div class="card" style="border-color:var(--gold)">
   <div class="row" style="gap:8px"><b style="flex:1">${esc(b.title)}</b><span class="pill gold">${esc(b.price||"")} جنيه</span></div>
   ${b.descr?`<p class="mini" style="margin:6px 0">${esc(b.descr)}</p>`:""}
   <p class="mini">الكورسات: ${(b.courses||[]).map(c=>esc(c.title)).join(" + ")}</p>
   ${me?`<details style="margin-top:8px"><summary style="cursor:pointer;color:var(--gold);font-weight:700">اطلب الحزمة</summary>
     <form data-bundle="${b.id}" style="margin-top:10px"><label class="f">رقم أو مرجع التحويل</label><input class="inp" data-ref dir="ltr" required placeholder="مثال: 1234 أو اسمك"><label class="f">المبلغ (جنيه)</label><input class="inp" data-amt inputmode="numeric" value="${esc(b.price||"")}"><button class="btn sm" style="margin-top:10px">ابعت الطلب</button><div class="mini" data-msg style="margin-top:6px"></div></form></details>`
     :`<a class="btn sm" href="#/login" style="margin-top:8px">سجل دخول واطلبها</a>`}
  </div>`).join("")}</div>`:"";
  shell(`<main class="page"><div class="wrap"><h1 class="pt">الكورسات</h1><div class="crumb">اختار الكورس اللي عايزه</div>${demoNote()}${hasDemo?`<div class="note">الكورسات اللي تحت معمولة للعرض، وهتتشال لوحدها أول ما حساب المدرس يتعمل.</div>`:""}${subs.length>1?`<div class="tabs"><a href="#/courses" class="${subj?"":"on"}">الكل</a>${subs.map(x=>`<a href="#/courses?s=${encodeURIComponent(x)}" class="${x===subj?"on":""}">${esc(x)}</a>`).join("")}</div>`:""}
  <form id="csf" class="row" style="gap:8px;margin-bottom:14px"><input class="inp sp" id="csq" placeholder="ابحث عن كورس أو درس" aria-label="بحث"><button class="btn sm">بحث</button></form>
  ${bunBlock}<div class="grid g3">${cs.map(courseCard).join("")||`<div class="empty-state">لسه مفيش كورسات.</div>`}</div></div></main>${footer()}`,"courses");
  const csf=document.getElementById("csf");if(csf)csf.onsubmit=e=>{e.preventDefault();const v=document.getElementById("csq").value.trim();if(v.length>1)location.hash="#/search?q="+encodeURIComponent(v)};
  document.querySelectorAll("form[data-bundle]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();const m=f.querySelector("[data-msg]");try{await DB.requestBundlePayment(f.dataset.bundle,f.querySelector("[data-ref]").value,f.querySelector("[data-amt]").value,"طلب حزمة");m.innerHTML=`<div class="okmsg">اتبعت الطلب، مستني تأكيد المدرس.</div>`;toast("اتبعت طلب الحزمة")}catch(x){m.innerHTML=`<div class="err">${esc(String(x))}</div>`}});
}

async function essayPage(id){
  const [info,es,mine]=await Promise.all([DB.quizInfo(id),DB.quizEssay(id),DB.myEssay(id)]);
  if(!info) return notFound();
  const done=mine&&mine.answers&&mine.answers.length;
  shell(`<main class="page"><div class="wrap" style="max-width:720px"><div class="crumb"><a href="#/course/${info.course_id}">رجوع للكورس</a></div>
  <h1 class="pt">الأسئلة المقالية: ${esc(info.title)}</h1>
  <p class="mini" style="margin-bottom:14px">اكتب إجابتك، والمدرس هيصححها ويديك الدرجة. مش بتتصحح أوتوماتيك.</p>
  ${mine&&mine.graded?`<div class="card" style="border-color:var(--ok);margin-bottom:14px"><h3>ات صححت</h3><p style="margin-top:6px">درجتك: <b>${mine.score} من ${mine.total}</b></p>${mine.comment?`<p class="mini" style="margin-top:6px">تعليق المدرس: ${esc(mine.comment)}</p>`:""}</div>`:""}
  ${es.map((x,i)=>`<div class="card" style="margin-bottom:12px"><h4>${i+1}. ${esc(x.q||"")}</h4><textarea class="inp" id="es${i}" style="min-height:120px;margin-top:8px" placeholder="اكتب إجابتك هنا">${esc(((mine&&mine.answers)||[])[i]||"")}</textarea>${mine&&mine.grades&&mine.grades[i]?`<p class="mini" style="margin-top:6px">درجة السؤال: ${esc(String(mine.grades[i]))}</p>`:""}</div>`).join("")||`<div class="empty-state">مفيش أسئلة مقالية في الكويز ده.</div>`}
  ${es.length?`<button class="btn" id="essub">${done?"تعديل الإجابة وإعادة الإرسال":"ابعت الإجابات"}</button><div id="esm" style="margin-top:8px"></div>`:""}
  </div></main>${footer()}`,"courses");
  const b=document.getElementById("essub");
  if(b)b.onclick=async()=>{const a=es.map((x,i)=>(document.getElementById("es"+i).value||"").trim());
    if(a.some(v=>v.length<3)){document.getElementById("esm").innerHTML='<div class="err">اكتب إجابة لكل سؤال</div>';return}
    b.disabled=true;
    try{await DB.submitEssay(id,a,10);document.getElementById("esm").innerHTML='<div class="okmsg">اتبعتت، مستني تصحيح المدرس.</div>';toast("اتبعتت الإجابات")}
    catch(x){b.disabled=false;document.getElementById("esm").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
}

async function notifPage(){
  const ns=await DB.notifications();
  const lbl={hw:"واجب",expire:"اشتراك",live:"حصة لايف",ann:"إعلان"};
  shell(`<main class="page"><div class="wrap"><h1 class="pt">الإشعارات</h1>
  <div class="crumb">${ns.length?ns.length+" إشعار":"مفيش إشعارات لسه"}</div>
  ${ns.map(x=>`<a class="q-item" href="${esc(x.href||"#/")}" style="display:block;margin-bottom:10px"><div class="row" style="gap:8px"><span class="pill ${x.kind==="expire"?"bad":(x.kind==="live"?"gold":"")}">${lbl[x.kind]||"إشعار"}</span><b style="flex:1">${esc(x.title||"")}</b><span class="mini">${x.at?fdate(+x.at):""}</span></div>${x.body?`<p class="mini" style="margin-top:6px">${esc(x.body)}</p>`:""}</a>`).join("")||`<div class="empty-state">هتلاقي هنا أي حاجة تخصك: واجب متصحح، حصة لايف، أو اشتراك قرب يخلص.</div>`}
  </div></main>${footer()}`,"notif");
  DB.notifSeen().then(()=>{const b=document.getElementById("nbadge");if(b)b.style.display="none"}).catch(()=>{});
}

async function searchPage(){
  const q=decodeURIComponent((location.hash.split("?q=")[1]||"")).trim();
  let r={courses:[],lessons:[]};
  if(q.length>1){try{r=await DB.search(q)}catch(e){}}
  const tot=(r.courses||[]).length+(r.lessons||[]).length;
  shell(`<main class="page"><div class="wrap"><h1 class="pt">بحث</h1>
  <form id="sf" class="row" style="gap:8px;margin-bottom:16px"><input class="inp sp" id="sq2" value="${esc(q)}" placeholder="اكتب اسم كورس أو درس" autofocus><button class="btn">ابحث</button></form>
  ${q.length<2?`<p class="mini">اكتب حرفين على الأقل.</p>`:(tot?`<p class="mini" style="margin-bottom:10px">${tot} نتيجة لـ «${esc(q)}»</p>`:`<div class="empty-state">مفيش نتايج لـ «${esc(q)}». جرب كلمة تانية.</div>`)}
  ${(r.courses||[]).length?`<h3 style="margin:14px 0 8px">كورسات (${r.courses.length})</h3><div class="grid g3">${r.courses.map(c=>`<a class="card" href="#/course/${c.id}" style="display:block"><b>${esc(c.title)}</b><p class="mini" style="margin-top:6px">${esc(c.descr||"")}</p>${c.price?`<span class="pill gold" style="margin-top:8px;display:inline-block">${esc(c.price)}</span>`:""}</a>`).join("")}</div>`:""}
  ${(r.lessons||[]).length?`<h3 style="margin:18px 0 8px">دروس (${r.lessons.length})</h3>${r.lessons.map(l=>`<a class="lrow" href="#/lesson/${l.id}"><span class="n">&#9654;</span><span class="t">${esc(l.title)}</span><span class="mini">${esc(l.course||"")}</span></a>`).join("")}`:""}
  </div></main>${footer()}`,"search");
  const sf=document.getElementById("sf");if(sf)sf.onsubmit=e=>{e.preventDefault();const v=document.getElementById("sq2").value.trim();location.hash="#/search"+((v.length>1)?"?q="+encodeURIComponent(v):"")};
}

async function course(id){
  const [c,ls,en,pr,qs,hws,gd]=await Promise.all([DB.course(id),DB.lessons(id),me?DB.enrolled(me.id,id):false,me?DB.progress(me.id):[],DB.quizzesForCourse(id),DB.homeworkFor(id),me?DB.myGraded(me.id):[]]);
  const myG=(gd||[]).filter(g=>g.course_id===id&&g.grade);
  if(!c) return notFound();
  const cpg=(me&&en)?await DB.courseProgress(id):null;
  const lockOf=lid=>cpg?((cpg.lessons||[]).find(x=>x.id===lid)||{}):{};
  const can=l=>en||l.free||DB.isStaff();
  let liveBlock="";
  if(me&&en){const lv=await DB.myLive(id);if(lv.length)liveBlock=`<div class="card" style="margin-bottom:16px;border-color:var(--gold)"><h3>حصص لايف جاية (${lv.length})</h3>${lv.map(x=>`<div style="padding:10px 0;border-bottom:1px solid var(--line)"><b style="display:block;line-height:1.6">${esc(x.title)}</b><div class="row" style="margin-top:8px;gap:8px"><span class="mini" dir="rtl">${fdate(x.starts_at)} - ${new Date(+x.starts_at).toLocaleTimeString("ar-EG-u-nu-latn",{hour:"2-digit",minute:"2-digit"})}</span><span class="sp"></span>${x.url?`<a class="btn sm" target="_blank" rel="noopener" href="${esc(x.url)}">ادخل الحصة</a>`:`<span class="pill">قريب</span>`}</div></div>`).join("")}</div>`}
  let payBlock="";
  if(me&&!en&&!DB.isStaff()&&!c.is_free){const mp=(await DB.myPayments()).filter(x=>x.course_id===id);const pend=mp.find(x=>x.status==="pending"),rej=mp.find(x=>x.status==="rejected");
    payBlock=`<div class="card" style="margin-bottom:16px"><h3>اشترك بالتحويل (فودافون كاش / إنستاباي)</h3><p class="mini" style="margin:6px 0 10px;white-space:pre-wrap">${esc(C.PAYMENT_INFO||"")}</p><p class="mini" style="margin-bottom:10px">حوّل المبلغ على رقم المدرس، وبعدها اكتب رقم العملية أو المرجع هنا وابعت الطلب. المدرس بيراجع ويأكد، والكورس بيتفتح لك على طول.</p>
    ${pend?`<div class="okmsg">طلبك وصل (رقم التحويل ${esc(pend.reference)}) وفي انتظار موافقة المدرس. هيتفتحلك الكورس أول ما يتراجع.</div>`:`${rej&&!pend?`<div class="err">آخر طلب اترفض، راجع رقم التحويل وابعت تاني أو كلم المدرس.</div>`:""}<form id="pf"><label class="f">رقم أو مرجع التحويل</label><input class="inp" id="pref" required minlength="3" maxlength="80"><label class="f">المبلغ المحوّل (اختياري)</label><input class="inp" id="pamt" maxlength="40"><label class="f">ملاحظة (اختياري)</label><input class="inp" id="pnote" maxlength="200"><label class="f">كوبون خصم (اختياري)</label><div class="row"><input class="inp sp" id="pcou" dir="ltr" placeholder="SAVE20"><button type="button" class="btn sm" id="pcoua">تطبيق</button></div><div id="pcoum"></div><div id="pm"></div><button class="btn" style="margin-top:12px">ابعت طلب التفعيل</button></form>`}</div>`}
  const doneN=ls.filter(l=>pr.some(p=>p.lesson_id===l.id)).length;
  shell(`<main class="page"><div class="wrap"><div class="crumb"><a href="#/courses">الكورسات</a> / ${esc(c.title)}</div>
   <h1 class="pt">${esc(c.title)}</h1><p style="color:var(--mute);margin-bottom:8px">${esc(c.desc)}</p>${priceBadge(c)}
   ${me&&en?`<div class="card" style="margin-bottom:16px"><div class="row"><b>تقدمك</b><span class="sp"></span><span class="mini">${cpg?cpg.done:doneN} من ${ls.length} درس - ${cpg?cpg.pct:(ls.length?Math.round(doneN/ls.length*100):0)}%</span></div><div class="bar" style="margin-top:8px"><i style="width:${cpg?cpg.pct:(ls.length?Math.round(doneN/ls.length*100):0)}%"></i></div></div>`:""}
   ${me&&en&&ls.length&&doneN===ls.length?`<div class="card" style="margin-bottom:16px;border-color:var(--ok)"><div class="row"><b>مبروك! خلصت الكورس</b><span class="sp"></span><a class="btn sm" href="#/certificate/${id}">احصل على الشهادة</a></div></div>`:""}
   ${!en&&!DB.isStaff()?`<div class="card" style="margin-bottom:16px;border-color:var(--gold)"><h3>فعّل الكورس بكود الاشتراك</h3>
     ${me?`<form id="rf" class="row" style="margin-top:10px"><input class="inp sp" id="code" dir="ltr" placeholder="XXXX-XXXX" style="text-transform:uppercase;min-width:160px"><button class="btn">تفعيل</button></form><div id="rm"></div>`
     :`<p class="mini" style="margin:6px 0 10px">سجل دخول الأول علشان تفعّل الكود. أول درس مجاني للتجربة.</p><a class="btn" href="#/login">تسجيل الدخول</a>`}</div>`:""}
   ${liveBlock}
   ${payBlock}
   <div class="lesson-list">${ls.map((l,i)=>{const d=pr.some(p=>p.lesson_id===l.id);const lp=lockOf(l.id);const open=can(l)&&!lp.locked;const best=lp.quiz_best||0;
   return `<a class="lrow ${d?"done":""}" href="${open?"#/lesson/"+l.id:"javascript:void 0"}" data-lock="${open?0:1}" data-need="${esc(lp.locked?(lp.need||""):"")}"><span class="n">${d?"&#10003;":i+1}</span><span class="t">${esc(l.title)}</span>${best?`<span class="pill ${best>=50?"ok":"gold"}">${best}%</span>`:""}${l.free&&!en?`<span class="pill ok">مجاني</span>`:""}${open?"":`<span class="lock" style="display:inline-flex;align-items:center;color:var(--mute)" title="${esc(lp.need?("مقفول - بعد كويز "+lp.need):"مقفول")}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span>`}</a>`}).join("")||`<div class="empty-state">الدروس لسه هتتضاف.</div>`}</div>
   ${qs.length?`<h2 style="margin:26px 0 10px;font-size:22px">الكويزات</h2><div class="lesson-list">${qs.map(q=>`<a class="lrow" href="${en||DB.isStaff()?"#/quiz/"+q.id:"javascript:void 0"}" data-lock="${en||DB.isStaff()?0:1}"><span class="n">?</span><span class="t">${esc(q.title)}</span><span class="pill">${q.questions.length} أسئلة</span>${en||DB.isTeacher()?"":`<span class="lock"></span>`}</a>`).join("")}</div>`:""}
${myG.length?`<div class="card" style="margin-top:16px;border-color:var(--gold)"><h3 style="margin-bottom:8px">واجبات اتصححت (${myG.length})</h3>${myG.map(g=>`<div style="padding:8px 0;border-bottom:1px solid var(--line)"><div class="row" style="gap:6px;flex-wrap:wrap"><b style="flex:1">${esc(g.hw)}</b><span class="pill ok">${esc(g.grade)}</span></div>${g.comment?`<p class="mini" style="margin-top:4px">تعليق المدرس: ${esc(g.comment)}</p>`:""}<div class="mini">${fdate(g.at)}</div></div>`).join("")}</div>`:""}
${hws.length&&(en||DB.isStaff())?`<h2 style="margin:26px 0 10px;font-size:22px">الواجبات</h2><div class="lesson-list">${hws.map(h=>{const g=(gd||[]).find(x=>x.homework_id===h.id&&x.grade);return `<a class="lrow" href="#/homework/${h.id}"><span class="n"></span><span class="t">${esc(h.title)}</span>${g?`<span class="pill ok">${esc(g.grade)}</span>`:h.due?`<span class="pill gold">آخر ميعاد ${esc(h.due)}</span>`:""}</a>`}).join("")}</div>`:""}
  </div></main>${footer()}`,"courses");
  document.querySelectorAll('[data-lock="1"]').forEach(a=>a.onclick=()=>{const n=a.dataset.need;toast(n?`لازم تنجح في كويز درس «${n}» الأول`:"فعّل الكورس بالكود الأول ")});
  const pf=document.getElementById("pf"); if(pf) pf.onsubmit=async e=>{e.preventDefault();try{const cou=(document.getElementById("pcou")||{}).value||"";const note=(document.getElementById("pnote").value||"")+(cou.trim()?(" [كوبون "+cou.trim().toUpperCase()+"]"):"");await DB.requestPayment(id,document.getElementById("pref").value,document.getElementById("pamt").value,note);toast("اتبعت طلب التفعيل");course(id)}catch(x){document.getElementById("pm").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
  const pca=document.getElementById("pcoua"); if(pca) pca.onclick=async()=>{const cd=(document.getElementById("pcou").value||"").trim();const box=document.getElementById("pcoum");
    if(!cd){box.innerHTML="";return}
    const pc=await DB.couponCheck(cd,id);
    if(!pc){box.innerHTML='<div class="err">الكود ده مش شغال أو انتهت مدته</div>';return}
    const num=parseInt(String(c.price||"").replace(/[^0-9]/g,""),10);
    box.innerHTML=`<div class="okmsg">خصم ${pc}%${num?(" - السعر بعد الخصم: "+Math.round(num*(100-pc)/100)+" جنيه"):""}</div>`;};
  const rf=document.getElementById("rf"); if(rf) rf.onsubmit=async e=>{e.preventDefault();try{await DB.redeem(me.id,document.getElementById("code").value);toast("تم تفعيل الكورس ");course(id)}catch(x){document.getElementById("rm").innerHTML=`<div class="err">${esc(x)}</div>`}};
}

const cmHtml=cm=>{const top=cm.filter(x=>!x.parent_id),one=x=>`<div class="q-item" style="${x.hidden?"opacity:.55":""}"><div class="mini"><b>${esc(x.author||"")}</b>${x.staff?` <span class="pill gold">فريق المدرس</span>`:""} - ${fdate(x.at)}${x.hidden?" (مخفي)":""}</div><p style="margin:4px 0;white-space:pre-wrap">${esc(x.body)}</p>${DB.isStaff()?`<button class="btn sm ghost" data-hide="${x.id}" data-v="${x.hidden?0:1}">${x.hidden?"إظهار":"إخفاء"}</button>`:""}</div>`;
  return top.map(x=>one(x)+cm.filter(r=>r.parent_id===x.id).map(r=>`<div style="margin-inline-start:24px">${one(r)}</div>`).join("")+(DB.isStaff()?`<form data-rp="${x.id}" class="row" style="margin:6px 24px 12px"><input class="inp sp" placeholder="رد..." maxlength="500" required><button class="btn sm">رد</button></form>`:"")).join("")||`<p class="mini">مفيش تعليقات لسه. كن أول واحد.</p>`};
async function lesson(id){
  const l=await DB.lesson(id); if(!l) return notFound();
  const c=await DB.course(l.course_id); const en=me?await DB.enrolled(me.id,c.id):false;
  if(!(en||l.free||DB.isStaff())){toast("الدرس ده محتاج تفعيل الكورس");location.hash="#/course/"+c.id;return}
  const ls=await DB.lessons(c.id); const i=ls.findIndex(x=>x.id===l.id);
  const pr=me?await DB.progress(me.id):[]; const done=pr.some(p=>p.lesson_id===l.id);
  let qs=[];try{qs=(await DB.quizzesForCourse(c.id)).filter(q=>q.lesson_id===l.id)}catch(e){}
  const mq=me?await DB.myQuestions(me.id,l.id):[];let cm=[];try{cm=await DB.comments(l.id)||[]}catch(e){} const v=ytId(l.video),dv=driveId(l.video);if(me&&en)DB.logActivity(me.id,l.id);
  shell(`<main class="page"><div class="wrap"><div class="crumb"><a href="#/courses">الكورسات</a> / <a href="#/course/${c.id}">${esc(c.title)}</a></div>
   <h1 class="pt">${esc(l.title)}</h1>
   <div class="player ${v||dv?"":"empty"}" oncontextmenu="return false" style="user-select:none;-webkit-user-select:none">${dv?`<iframe src="https://drive.google.com/file/d/${dv}/preview" allow="autoplay;fullscreen" allowfullscreen loading="lazy" title="${esc(l.title)}"></iframe>`:v?`<iframe src="https://www.youtube-nocookie.com/embed/${v}?rel=0&modestbranding=1" allow="accelerometer;encrypted-media;picture-in-picture;fullscreen" allowfullscreen loading="lazy" title="${esc(l.title)}"></iframe>`:"الفيديو هيتضاف قريب "}${(v||dv)&&me?`<div class="wmx">${esc(String(me.name||"").trim().split(" ")[0]+" · "+String(me.phone||"").slice(-4))}</div>`:""}</div>
   <div class="row" style="margin:16px 0">
     ${me?`<button class="btn ${done?"light":""}" id="dn">${done?"خلصت الدرس (إلغاء)":"علّم إنك خلصت الدرس"}</button>`:`<a class="btn" href="#/login">سجل دخول لحفظ تقدمك</a>`}
     ${safeUrl(l.pdf_url)?`<a class="btn dark" href="${esc(safeUrl(l.pdf_url))}" target="_blank" rel="noopener">حمّل الملف PDF</a>`:""}
     ${l.file_path?`<button class="btn dark" id="lfp">تحميل الملف المرفق</button>`:""}
     ${qs.map(q=>`<a class="btn ghost" href="#/quiz/${q.id}">${esc(q.title)}</a>`).join("")}
   </div>
   ${l.notes?`<div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:6px">ملاحظات الدرس</h3><div class="lesson-notes">${richNotes(l.notes)}</div></div>`:""}
   <div class="row" style="margin-bottom:20px">${i>0?`<a class="btn sm ghost" href="#/lesson/${ls[i-1].id}">→ الدرس السابق</a>`:""}<span class="sp"></span>${i<ls.length-1?`<a class="btn sm ghost" href="#/lesson/${ls[i+1].id}">الدرس التالي ←</a>`:""}</div>
   <div class="card" style="margin-bottom:16px"><h3 style="margin-bottom:8px">التعليقات (${cm.filter(x=>!x.hidden).length})</h3>
    ${me||DB.isStaff()?`<form id="cmf"><textarea class="inp" id="cmt" maxlength="500" placeholder="اكتب تعليقك أو ملاحظتك..." required></textarea><button class="btn sm" style="margin-top:10px">نشر التعليق</button></form>`:`<p class="mini">سجل دخول علشان تكتب تعليق.</p>`}
    <div style="margin-top:12px">${cmHtml(cm)}</div></div>
   <div class="card"><h3 style="margin-bottom:8px">اسأل المدرس عن الدرس</h3>
    ${me?`<form id="qf"><textarea class="inp" id="qt" placeholder="اكتب سؤالك هنا..." required></textarea><button class="btn" style="margin-top:10px">ابعت السؤال</button></form>`:`<p class="mini">سجل دخول علشان تبعت سؤال.</p>`}
    <div style="margin-top:14px">${mq.map(q=>`<div class="q-item"><b>سؤالك:</b> ${esc(q.text)}${q.answer?`<div class="a"><b>رد المدرس:</b> ${esc(q.answer)}</div>`:`<div class="mini" style="margin-top:6px">في انتظار الرد</div>`}</div>`).join("")}</div></div>
  </div></main>${footer()}`,"courses");
  const cmf=document.getElementById("cmf"); if(cmf) cmf.onsubmit=async e=>{e.preventDefault();try{await DB.postComment(l.id,document.getElementById("cmt").value.trim(),null);toast("تم النشر");lesson(id)}catch(x){toast(String(x))}};
  document.querySelectorAll("[data-rp]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();try{await DB.postComment(l.id,f.querySelector("input").value.trim(),f.dataset.rp);lesson(id)}catch(x){toast(String(x))}});
  document.querySelectorAll("[data-hide]").forEach(b=>b.onclick=async()=>{await DB.moderateComment(b.dataset.hide,b.dataset.v==="1");lesson(id)});
  const lfp=document.getElementById("lfp"); if(lfp) lfp.onclick=()=>window.APP.openFile("materials",l.file_path);
  const dn=document.getElementById("dn"); if(dn) dn.onclick=async()=>{await DB.setDone(me.id,l.id,!done);toast(done?"اتلغى":"برافو! خلصت الدرس ");lesson(id)};
  const qf=document.getElementById("qf"); if(qf) qf.onsubmit=async e=>{e.preventDefault();await DB.ask(me.id,l.id,document.getElementById("qt").value.trim());toast("اتبعت السؤال ");lesson(id)};
}

async function quiz(id){
  const info=await DB.quizInfo(id); if(!info) return notFound();
  const essays=(me?await DB.quizEssay(id):[])||[];const essayMine=me?await DB.myEssay(id):null;
  const staff=DB.isStaff(),en=staff||(me?await DB.enrolled(me.id,info.course_id):false);
  if(!en){location.hash="#/course/"+info.course_id;return}
  const back=`<div class="crumb"><a href="#/course/${info.course_id}">رجوع للكورس</a></div>`;
  const page=h=>shell(`<main class="page"><div class="wrap" style="max-width:720px">${back}<h1 class="pt">${esc(info.title)}</h1>${h}</div></main>${footer()}`,"courses");
  const now=Date.now(),o=info.opens_at||0,cl=info.closes_at||0;
  const closed=!staff&&((o&&now<o)||(cl&&now>cl));
  const left_=info.max_attempts>0?Math.max(0,info.max_attempts-info.attempts_used):null;
  const intro=()=>{
    page(`<div class="card" style="text-align:center">
      <p>${info.questions} سؤال${info.minutes?` - الوقت ${info.minutes} دقيقة`:" - بدون وقت"}${info.pass_mark?` - درجة النجاح ${info.pass_mark}%`:""}</p>
      ${info.max_attempts>0?`<p class="mini">المحاولات المتاحة: ${left_} من ${info.max_attempts}</p>`:""}
      ${closed?`<p class="err" style="margin-top:10px">${o&&now<o?"الكويز هيتفتح "+fdate(o):"الكويز اتقفل "+fdate(cl)}</p>`:left_===0&&!staff?`<p class="err" style="margin-top:10px">خلصت محاولاتك في الكويز ده</p>`:`<button class="btn" id="go" style="margin-top:12px">ابدأ الكويز</button>`}
      <div id="qe"></div></div>${essays.length?`<div class="card" style="margin-top:12px;border-color:var(--gold)"><div class="row"><div><b>الأسئلة المقالية (${essays.length})</b><p class="mini" style="margin-top:4px">بتتصحح من المدرس</p></div><span class="sp"></span><a class="btn sm" href="#/essay/${id}">${essayMine&&essayMine.answers&&essayMine.answers.length?"تعديل إجابتي":"اكتب إجابتي"}</a></div></div>`:""}`);
    const g=document.getElementById("go"); if(g) g.onclick=async()=>{g.disabled=true;try{run(await DB.startQuiz(id))}catch(x){g.disabled=false;document.getElementById("qe").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
  };
  const run=st=>{
    const qs=st.questions,ans=new Array(qs.length).fill(-1);let tm=null,sent=false,away=0;
    const onHide=()=>{if(document.hidden&&!sent){away++;DB.quizAway(st.session_id)}};
    document.addEventListener("visibilitychange",onHide);
    const end=st.minutes?st.started_at+(Date.now()-st.now>5000?0:0)+st.minutes*60000:0;
    const skew=st.now-Date.now();const deadline=st.minutes?st.started_at+st.minutes*60000-skew:0;
    const finish=async()=>{if(sent)return;sent=true;clearInterval(tm);document.removeEventListener("visibilitychange",onHide);
      try{const r=await DB.submitQuiz(st.session_id,ans);result(st,qs,ans,r,away)}catch(x){page(`<div class="err">${esc(String(x))}</div><a class="btn" href="#/course/${info.course_id}">رجوع</a>`)}};
    const render=()=>{
      const rem=deadline?Math.max(0,Math.round((deadline-Date.now())/1000)):0;
      shell(`<main class="page"><div class="wrap" style="max-width:720px">${back}<h1 class="pt">${esc(st.title)}</h1>
      ${deadline?`<div class="card" style="text-align:center;margin:10px 0;position:sticky;top:64px;z-index:5"><b>الوقت المتبقي: <span id="tl">${Math.floor(rem/60)}:${String(rem%60).padStart(2,"0")}</span></b></div>`:""}
      ${qs.map((x,i)=>`<div class="card quiz-q"><h4>${i+1}. ${esc(x.q)}</h4>${safeUrl(x.img)?`<img src="${esc(safeUrl(x.img))}" alt="" style="max-width:100%;border-radius:12px;margin:8px 0">`:""}${x.options.map((op,j)=>`<button class="opt ${ans[i]===j?"sel":""}" data-i="${i}" data-j="${j}">${esc(op)}</button>`).join("")}</div>`).join("")}
      <button class="btn" id="sub">إنهاء وتصحيح</button></div></main>${footer()}`,"courses");
      document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ans[+b.dataset.i]=+b.dataset.j;const y=window.scrollY;render();window.scrollTo(0,y)});
      document.getElementById("sub").onclick=()=>{if(ans.includes(-1)&&!confirm("في أسئلة من غير إجابة. تنهي برضه؟"))return;finish()};
      if(deadline&&!tm)tm=setInterval(()=>{const r=Math.round((deadline-Date.now())/1000),e=document.getElementById("tl");if(!e){clearInterval(tm);tm=null;return}e.textContent=Math.floor(Math.max(r,0)/60)+":"+String(Math.max(r,0)%60).padStart(2,"0");if(r<=0){toast("انتهى الوقت");finish()}},1000);
    };render();
  };
  const result=(st,qs,ans,r,away)=>{away=away||0;
    shell(`<main class="page"><div class="wrap" style="max-width:720px">${back}<h1 class="pt">${esc(st.title)}</h1>
    ${away>0?`<div class="card" style="border-color:var(--bad);margin-top:10px"><p class="mini">خرجت من صفحة الكويز ${away} مرة، وده اتسجل عند المدرس.</p></div>`:""}
    <div class="card" style="text-align:center;margin:14px 0"><div class="score">${r.score} / ${r.total}</div>${r.pass_mark?`<p><b class="${r.passed?"okmsg":"err"}" style="display:inline-block;padding:4px 14px">${r.passed?"نجحت":"لسه ما وصلتش لدرجة النجاح ("+r.pass_mark+"%)"}</b></p>`:`<p>${r.score===r.total?"ممتاز! ":r.score>=r.total/2?"كويس، راجع الغلطات ":"محتاج مراجعة، شوف الدرس تاني "}</p>`}<div class="bar" style="margin-top:10px"><i style="width:${Math.round(r.score/Math.max(r.total,1)*100)}%"></i></div></div>
    ${qs.map((x,i)=>{const rv=r.review[i]||{};return `<div class="card quiz-q"><h4>${i+1}. ${esc(x.q)}</h4>${x.options.map((op,j)=>`<button class="opt ${j===rv.correct?"right":ans[i]===j?"wrong":""}" disabled>${esc(op)}</button>`).join("")}${rv.explanation?`<p class="mini" style="margin-top:8px">${esc(rv.explanation)}</p>`:""}</div>`}).join("")}
    <div class="row"><button class="btn" id="again">محاولة جديدة</button><a class="btn ghost" href="#/course/${info.course_id}">رجوع</a></div></div></main>${footer()}`,"courses");
    window.scrollTo(0,0);document.getElementById("again").onclick=()=>quiz(id);
  };
  intro();
}

async function authPage(mode){
  const su=mode==="signup";
  let hasOwner=false;try{const ci=await DB.catalogInfo();hasOwner=!!(ci&&ci.has_owner)}catch(e){}
  window.__GATE=!su;const gate=su?"":`<div class="card" style="margin-bottom:16px"><h3>ادخل من هنا</h3><p class="mini" style="margin:6px 0 10px">اختار انت مين عشان توصلك الصفحة الصح.</p><div style="display:grid;gap:10px"><a class="btn" href="#/login">دخول الطالب</a>${hasOwner?"":`<a class="btn ghost" href="#/teacher-signup">اعمل حساب مدرس</a>`}</div></div>`;
  shell(`<main class="page"><div class="wrap">${gate}<div class="form card"><h1 class="pt" style="text-align:center">${su?"إنشاء حساب":"تسجيل الدخول"}</h1><p class="crumb" style="text-align:center">${su?"سجل ببياناتك وابدأ المذاكرة":"أهلاً بيك تاني"}</p>${demoNote()}
   <form id="af">${su?`<label class="f">الاسم الثلاثي</label><input class="inp" id="nm" autocomplete="name" required>`:""}
   <label class="f">رقم الموبايل</label><input class="inp" id="ph" inputmode="numeric" autocomplete="tel" dir="ltr" placeholder="01xxxxxxxxx" required>
   <label class="f">الباسورد</label><input class="inp" id="pw" type="password" autocomplete="${su?"new-password":"current-password"}" dir="ltr" required>
   <div id="em"></div><button class="btn" style="width:100%;margin-top:14px">${su?"إنشاء الحساب":"دخول"}</button></form>
   <p style="text-align:center;margin-top:16px" class="mini">${su?`عندك حساب؟ <a href="#/login" style="color:var(--gold);font-weight:700">سجل دخول</a>`:`معندكش حساب؟ <a href="#/signup" style="color:var(--gold);font-weight:700">سجل الآن</a>`}</p></div></div></main>`,"me");
  document.getElementById("af").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;
    try{await (su?DB.signup({name:document.getElementById("nm").value,phone:document.getElementById("ph").value,password:document.getElementById("pw").value}):DB.login({phone:document.getElementById("ph").value,password:document.getElementById("pw").value}));await refreshMe();const adm=await DB.isAppAdmin();location.hash=adm?"#/owner":"#/courses"}
    catch(x){document.getElementById("em").innerHTML=`<div class="err">${esc(x)}</div>`;b.disabled=false}};
}
async function teacherLogin(){
  try{const ci=await DB.catalogInfo();window.__HAS_OWNER=!!(ci&&ci.has_owner)}catch(e){window.__HAS_OWNER=false}
  shell(`<main class="page"><div class="wrap"><div class="form card"><h1 class="pt" style="text-align:center">دخول المدرس</h1>${demoNote()}
  <form id="tf">${DB.demo?"":`<label class="f">رقم موبايل المدرس</label><input class="inp" id="tph" inputmode="numeric" dir="ltr" required>`}<label class="f">الباسورد</label><input class="inp" id="tp" type="password" dir="ltr" required><div id="em"></div><button class="btn" style="width:100%;margin-top:14px">دخول</button></form>${(DB.demo||!window.__HAS_OWNER)?`<p style="text-align:center;margin-top:14px" class="mini">أول مرة؟ <a href="#/teacher-signup" style="color:var(--gold);font-weight:700">اعمل حساب المدرس</a></p>`:""}</div></div></main>`,"me");
  document.getElementById("tf").onsubmit=async e=>{e.preventDefault();try{await DB.teacherLogin(document.getElementById("tp").value,(document.getElementById("tph")||{}).value);me=null;location.hash="#/teacher"}catch(x){document.getElementById("em").innerHTML=`<div class="err">${esc(x)}</div>`}};
}

// ===== النقاط والستريك والشارات (بتتحسب من بيانات الطالب نفسه) =====
function gamify(pr,at){
  const xp=pr.length*10+at.reduce((s,a)=>s+25+((a.total&&a.score/a.total>=0.5)?5:0),0);
  const day=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x.getTime()};
  const days=[...new Set([...pr.map(p=>day(p.at)),...at.map(a=>day(a.at))])].sort((a,b)=>b-a);
  let streak=0;
  if(days.length){
    const today=day(Date.now()),yday=today-86400000;
    let cur=(days[0]===today||days[0]===yday)?days[0]:null;
    if(cur!==null){for(const d of days){if(d===cur){streak++;cur-=86400000}else if(d<cur)break}}
  }
  const pass=at.some(a=>a.total&&a.score/a.total>=0.5);
  const badges=[
    {t:"أول درس",on:pr.length>=1},{t:"5 دروس",on:pr.length>=5},{t:"15 درس",on:pr.length>=15},
    {t:"أول كويز",on:at.length>=1},{t:"امتحان ناجح",on:pass},{t:"100 نقطة",on:xp>=100},{t:"3 أيام متتالية",on:streak>=3}
  ];
  return {xp,streak,badges};
}

async function mePage(){
  if(!me){location.hash="#/login";return}
  const [cs,pr,at,mypays]=await Promise.all([DB.courses(),DB.progress(me.id),DB.attempts(me.id),DB.myPayments().catch(()=>[])]);
  const en=[];for(const c of cs) if(await DB.enrolled(me.id,c.id)) en.push(c);
  const link=location.origin+location.pathname+"?t="+encodeURIComponent(DB.tenantSlug()||"")+"#/parent/"+me.parent_token;
  shell(`<main class="page"><div class="wrap"><h1 class="pt">أهلاً ${esc(me.name.split(" ")[0])} </h1><div class="crumb">${esc(me.phone)}</div>
   <div class="grid g3" style="margin-bottom:18px"><div class="card stat"><b>${en.length}</b><span>كورسات مفعّلة</span></div><div class="card stat"><b>${pr.length}</b><span>دروس خلصتها</span></div><div class="card stat"><b>${at.length}</b><span>كويزات حليتها</span></div></div>
   ${(()=>{const g=gamify(pr,at);return `<div class="card" style="margin-bottom:18px"><div class="row"><h3>نقاطي</h3><span class="sp"></span><span class="pill gold">${g.xp} نقطة</span>${g.streak?`<span class="pill ok">${g.streak} يوم متتالي</span>`:""}</div><p class="mini" style="margin:6px 0 10px">10 نقاط لكل درس تخلصه، و25 لكل كويز (+5 لو نجحت فيه).</p><div class="row" style="flex-wrap:wrap;gap:8px">${g.badges.map(b=>`<span class="pill ${b.on?"gold":""}" style="${b.on?"":"opacity:.45"}">${esc(b.t)}</span>`).join("")}</div></div>`})()}
   <div class="card" style="margin-bottom:18px"><h3>كورساتي</h3><div class="lesson-list" style="margin-top:10px">${en.map(c=>`<a class="lrow" href="#/course/${c.id}"><span class="n">&#9654;</span><span class="t">${esc(c.title)}</span></a>`).join("")||`<p class="mini">لسه مفعلتش كورس. افتح كورس واكتب كود الاشتراك.</p>`}</div></div>
   ${(mypays&&mypays.length)?`<div class="card" style="margin-bottom:18px"><h3>مدفوعاتي</h3><p class="mini" style="margin:4px 0 8px">كل طلبات التفعيل اللي بعتها وحالتها.</p>${mypays.slice(0,10).map(x=>{const c=cs.find(z=>z.id===x.course_id);const st={pending:["معلق","gold"],approved:["مقبول","ok"],rejected:["مرفوض","bad"]}[x.status]||[x.status,""];return `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap"><span style="flex:1">${esc(c?c.title:(x.bundle_id?"حزمة كورسات":"كورس"))}</span><span class="mini">${esc(x.reference||"")}</span><b>${esc(x.amount||"")}</b><span class="pill ${st[1]}">${st[0]}</span></div>`}).join("")}</div>`:""}
   <div class="card" style="margin-bottom:18px"><h3>لينك ولي الأمر</h3><p class="mini" style="margin:4px 0 10px">ابعت اللينك ده لولي أمرك يتابع تقدمك ودرجاتك (بدون باسورد).</p><input class="inp" id="pl" readonly dir="ltr" value="${esc(link)}"><div class="row" style="margin-top:10px"><button class="btn sm" id="cp">نسخ اللينك</button><a class="btn sm dark" target="_blank" rel="noopener" href="${wa("","تقرير متابعة "+me.name+" على "+C.BRAND+": "+link)}">إرسال لولي الأمر على واتساب</a></div></div>
   <div class="card"><h3>آخر الكويزات</h3>${at.slice(-5).reverse().map(a=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line)"><span>${fdate(a.at)}</span><span class="sp"></span><b>${a.score}/${a.total}</b></div>`).join("")||`<p class="mini">لسه مفيش.</p>`}</div>
  </div></main>${footer()}`,"me");
  document.getElementById("cp").onclick=()=>{const i=document.getElementById("pl");i.select();try{navigator.clipboard.writeText(i.value)}catch(e){document.execCommand("copy")}toast("تم النسخ ")};
}

async function parent(token){
  const [r,wk]=await Promise.all([DB.parentReport(token),DB.parentWeek(token)]);
  if(!r) return shell(`<main class="page"><div class="wrap"><div class="card empty-state">اللينك غير صحيح أو انتهى.</div></div></main>`,"");
  const rows=r.attempts.slice().reverse();
  shell(`<main class="page"><div class="wrap"><h1 class="pt">تقرير الطالب: ${esc(r.student.name)}</h1><div class="crumb">${esc(C.BRAND)} - تقرير متابعة لولي الأمر</div>
  <div class="card" style="margin-bottom:14px;border-color:var(--gold)"><h3>آخر ٧ أيام</h3>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px">
   <div class="card stat" style="padding:12px 6px"><b style="font-size:26px">${wk.lessons7||0}</b><span style="font-size:12px">درس خلصه</span></div>
   <div class="card stat" style="padding:12px 6px"><b style="font-size:26px">${wk.quizzes7||0}</b><span style="font-size:12px">كويز عمله</span></div>
   <div class="card stat" style="padding:12px 6px"><b style="font-size:26px">${wk.quizzes7?(wk.avg7||0)+"%":"-"}</b><span style="font-size:12px">متوسط الدرجات</span></div>
  </div>
  <p class="mini" style="margin-top:10px">حضور: ${(wk.present7||0)} · غياب: ${(wk.absent7||0)} · أيام نشاط: ${(wk.active_days7||0)} · واجبات سلّمها: ${(wk.homework7||0)}</p>
  <p class="mini">${(wk.lessons7||0)+(wk.quizzes7||0)===0?"الطالب مفتحش حاجة الأسبوع ده — محتاج متابعة.":"الطالب شغال الأسبوع ده. كمّلوا كده 👌"}</p></div>
  ${r.courses.filter(c=>r.enrollments.some(e=>e.course_id===c.id)).map(c=>{const ls=r.lessons.filter(l=>l.course_id===c.id);const d=ls.filter(l=>r.progress.some(p=>p.lesson_id===l.id)).length;
    return `<div class="card" style="margin-bottom:14px"><div class="row"><b>${esc(c.title)}</b><span class="sp"></span><span class="pill ok">${d} / ${ls.length} درس</span></div><div class="bar" style="margin-top:10px"><i style="width:${ls.length?Math.round(d/ls.length*100):0}%"></i></div></div>`}).join("")||`<div class="card empty-state">الطالب لسه مفعّلش أي كورس.</div>`}
  ${r.activity&&r.activity.length?`<div class="card" style="margin-bottom:14px"><b>آخر نشاط:</b> ${fdate(Math.max(...r.activity.map(x=>x.at)))} <span class="mini">(عدد مرات فتح الدروس: ${r.activity.length})</span></div>`:""}
  ${r.submissions&&r.submissions.length?`<div class="card" style="margin-bottom:14px"><h3>الواجبات</h3>${r.submissions.map(x=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span>${esc(x.hw||"")}</span><span class="sp"></span><b>${esc(x.grade||"لسه بدون تقدير")}</b></div>`).join("")}</div>`:""}
  <div class="card"><h3 style="margin-bottom:8px">درجات الكويزات</h3>${rows.length?`<table class="t"><tr><th>التاريخ</th><th>الكويز</th><th>الدرجة</th></tr>${rows.map(a=>{const q=r.quizzes.find(x=>x.id===a.quiz_id);return `<tr><td>${fdate(a.at)}</td><td>${esc(q?q.title:"-")}</td><td><b>${a.score}/${a.total}</b></td></tr>`}).join("")}</table>`:`<p class="mini">لسه مفيش كويزات.</p>`}</div>
  </div></main>${footer()}`,"");
}


async function teacherSignup(){
  if(DB.demo){location.hash="#/teacher-login";return}
  shell(`<main class="page"><div class="wrap"><div class="form card"><h1 class="pt" style="text-align:center">حساب المدرس</h1>
  <p class="crumb" style="text-align:center">الصفحة دي لأول مرة بس: أول حساب يتعمل من هنا بيبقى هو حساب المدرس.</p>
  <form id="tsf"><label class="f">اسم المدرس</label><input class="inp" id="tn" required><label class="f">رقم الموبايل</label><input class="inp" id="tph2" inputmode="numeric" dir="ltr" required><label class="f">الباسورد</label><input class="inp" id="tpw2" type="password" dir="ltr" required><div id="em"></div><button class="btn" style="width:100%;margin-top:14px">إنشاء حساب المدرس</button></form>
  <p style="text-align:center;margin-top:14px" class="mini"><a href="#/teacher-login">عندك حساب؟ دخول المدرس</a></p></div></div></main>`,"me");
  document.getElementById("tsf").onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector("button");b.disabled=true;
    try{await DB.signup({name:document.getElementById("tn").value,phone:document.getElementById("tph2").value,password:document.getElementById("tpw2").value});
      const ok=await DB.claimTeacher();await refreshMe();
      if(ok){toast("تم إنشاء حساب المدرس");location.hash="#/teacher";route()}
      else{document.getElementById("em").innerHTML='<div class="err">فيه حساب مدرس بالفعل على المنصة. سجل دخول من صفحة دخول المدرس.</div>';b.disabled=false}}
    catch(x){document.getElementById("em").innerHTML=`<div class="err">${esc(x)}</div>`;b.disabled=false}};
}
// ---------- لوحة المدرس ----------
async function teacher(tab,arg){
  if(!DB.isStaff()){location.hash="#/teacher-login";return}
  const isAdmin=await DB.isAppAdmin();
  const ROLETABS=window.AdminTabs?AdminTabs(DB.role()):null;
  tab=tab||(ROLETABS?ROLETABS[0][0]:"home");
  if(ROLETABS&&!ROLETABS.some(t=>t[0]===tab)&&!(tab==="teachers"&&isAdmin)){location.hash="#/teacher/"+ROLETABS[0][0];return}
  const tabs=ROLETABS||[["home","نظرة عامة"],["courses","الكورسات والدروس"],["quizzes","الكويزات"],["codes","أكواد الاشتراك"],["students","الطلاب"],["questions","أسئلة الطلاب"],["announce","الإعلانات"],["homework","الواجبات"],["settings","الهوية والإعدادات"]];
  if(isAdmin&&!tabs.some(t=>t[0]==="teachers")) tabs.splice(1,0,["teachers","المدرسين"]);
  const GROUPS=[["g-courses","كورساتك",["home","courses","quizzes","homework","essays","live"]],
    ["g-students","طلابي",["students","attendance","parents","questions","announce","reports"]],
    ["g-money","فلوسي",["payments","codes","bundles","store"]],
    ["g-settings","إعدادات",["settings","theme","staff","teachers"]]];
  const allowed=k=>tabs.find(t=>t[0]===k);
  const grp=GROUPS.map(g=>[g[0],g[1],g[2].filter(allowed)]).filter(g=>g[2].length);
  let cur=grp.find(g=>g[2].includes(tab))||grp[0];
  const gHead=`<div class="tabs">${grp.map(g=>`<a href="#/teacher/${g[2][0]}" class="${cur[0]===g[0]?"on":""}">${g[1]}</a>`).join("")}</div>`;
  const sub=(cur[2].length>1)?`<div class="tabs sub">${cur[2].map(k=>`<a href="#/teacher/${k}" class="${tab===k?"on":""}">${allowed(k)[1]}</a>`).join("")}</div>`:"";
  const head=`<main class="page"><div class="wrap"><h1 class="pt">${cur[1]}</h1>${demoNote()}${gHead}${sub}`;
  let body="";
  const cs=await DB.courses();
  if(tab==="teachers"&&isAdmin){
    const list=await DB.t_teachers();
    const tot=list.reduce((a,t)=>a+(+t.rev||0),0),pend=list.reduce((a,t)=>a+(+t.pending||0),0);
    body=`<div class="card"><div class="row"><h3>المنصات (${list.length})</h3><span class="sp"></span><span class="pill gold">${Math.round(tot)} جنيه محصل</span><span class="pill ${pend?"bad":"ok"}">${Math.round(pend)} معلق</span></div><p class="mini" style="margin:6px 0 10px">كل صف = منصة مدرس مستقلة. تقدر توقف منصة (الطلاب مش هيقدروا يدخلوها) أو ترجّعها.</p>${list.length?list.map(t=>`<div class="row" style="padding:12px 0;border-bottom:1px solid var(--line);gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:170px"><b>${esc(t.teacher||t.name)}</b><div class="mini">${esc(t.name)} · ${t.students} طالب · ${t.courses} كورس · ${Math.round(+t.rev||0)} جنيه محصل${(+t.pending)?` · ${Math.round(+t.pending)} معلق`:""}</div><div class="mini" dir="ltr" style="word-break:break-all">${esc(t.link)}</div></div><span class="pill ${t.active?"ok":"bad"}">${t.active?"شغال":"موقوف"}</span><button class="btn sm ${t.active?"red":"ghost"}" data-tact="${t.id}" data-v="${t.active?0:1}">${t.active?"إيقاف":"تشغيل"}</button></div>`).join(""):`<p class="mini">لسه مفيش منصات تانية.</p>`}</div>`;
  }
  if(tab==="home"&&DB.role()==="owner"||tab==="home"&&DB.role()==="assistant"){
    const site=location.origin+location.pathname+"?t="+encodeURIComponent(DB.tenantSlug()||"");
    body=`<div class="row" style="margin-bottom:12px;align-items:center"><span class="sp"></span><button class="btn" id="nc">+ أضف كورس</button></div>
    <div class="lesson-list">${cs.map(c=>`<a class="lrow" href="#/teacher/courses/${c.id}"><span class="n">&#9654;</span><span class="t">${esc(c.title)}</span><span class="mini">${(+c.price>0)?esc(String(c.price))+" جنيه":"مجاني"}</span></a>`).join("")||`<div class="empty-state">مفيش كورسات لسه. اضغط «+ أضف كورس» وابدأ.</div>`}</div>
    <div class="card" style="margin-top:16px"><h3>لينك منصتك</h3><p class="mini" style="margin:4px 0 10px">ده اللينك اللي تبعته للطلاب. يفتح على أي موبايل من غير تحميل.</p><input type="hidden" id="shl" value="${esc(site)}"><div class="inp" dir="ltr" title="${esc(site)}" style="font-size:11.5px;text-align:left;line-height:1.6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;direction:ltr;-webkit-user-select:all;user-select:all">${esc(site)}</div><div class="row" style="margin-top:10px"><button class="btn sm" id="shc">نسخ اللينك</button><a class="btn sm dark" target="_blank" rel="noopener" id="shw" href="${wa("","لينك منصتنا: "+site)}">إرسال على واتساب</a></div></div>`;
  }
  if(tab==="courses"){
    if(arg){const c=cs.find(x=>x.id===arg);const ls=await DB.lessons(arg);
      body=`<div class="crumb"><a href="#/teacher/courses">كل الكورسات</a> / ${esc(c.title)}</div>
      <div class="card" style="margin-bottom:16px"><h3>بيانات الكورس</h3><form id="cf"><label class="f">اسم الكورس</label><input class="inp" id="ct" value="${esc(c.title)}" required><label class="f">السعر (نص يظهر للطلاب، مثال: 300 جنيه للترم)</label><input class="inp" id="cpr" value="${esc(c.price||"")}"><label class="f">السعر القديم (اختياري، بيظهر متشطب)</label><input class="inp" id="cpo" value="${esc(c.old_price||"")}"><label class="f">الشهر / الباقة (مثال: الشهر الأول)</label><input class="inp" id="cmo" value="${esc(c.month||"")}"><label class="f">تاريخ بداية الكورس (اختياري)</label><input class="inp" id="cst" type="date" value="${esc(c.starts||"")}"><label class="f"><input type="checkbox" id="cfr" ${c.is_free?"checked":""}> كورس مجاني (أي طالب مسجل يفتحه من غير كود)</label><label class="f">المادة</label><input class="inp" id="cs" list="sbj" value="${esc(c.subject||"")}"><datalist id="sbj">${(C.SUBJECTS||[]).map(x=>`<option value="${esc(x)}">`).join("")}</datalist><label class="f">وصف</label><textarea class="inp" id="cd">${esc(c.desc)}</textarea><label class="f">صورة الكورس (تظهر في كارت الكورس)</label><div class="row"><button type="button" class="btn sm ghost" id="cpick">ارفع صورة من جهازك</button><button type="button" class="btn sm ghost" id="cdelimg" style="${c.image?"":"display:none"}">امسح الصورة</button></div><div id="cprev" style="margin-top:10px">${c.image?`<img src="${esc(c.image)}" alt="" style="width:100%;max-width:320px;border-radius:12px">`:""}</div><div class="row" style="margin-top:12px"><button class="btn sm">حفظ</button><button type="button" class="btn sm red" id="cdel">حذف الكورس</button></div></form></div>
      <div class="row" style="margin-bottom:10px"><h3>الدروس (${ls.length})</h3><span class="sp"></span><button class="btn sm" id="nl">+ درس جديد</button></div>
      <div id="lf"></div>
      <div class="lesson-list">${ls.map(l=>`<div class="lrow"><span class="n">${l.ord}</span><span class="t">${esc(l.title)}${l.free?` <span class="pill ok">مجاني</span>`:""}</span><button class="btn sm ghost" data-e="${l.id}">تعديل</button></div>`).join("")}</div>`;
    } else body=`<div class="row" style="margin-bottom:12px"><h3>الكورسات</h3><span class="sp"></span><button class="btn sm" id="nc">+ كورس جديد</button></div><div class="lesson-list">${cs.map(c=>`<a class="lrow" href="#/teacher/courses/${c.id}"><span class="n">&#9654;</span><span class="t">${esc(c.title)}</span><span class="mini">تعديل ←</span></a>`).join("")}</div>`;
  }
  if(tab==="quizzes"){
    const qz=[];for(const c of cs) qz.push(...await DB.quizzesForCourse(c.id));
    if(arg){const q=arg==="new"?{questions:[{q:"",options:["","","",""],answer:0}],course_id:cs[0]&&cs[0].id,title:""}:await DB.t_quiz(arg);const ls=q.course_id?await DB.lessons(q.course_id):[];
      body=`<div class="crumb"><a href="#/teacher/quizzes">كل الكويزات</a></div><form id="qzf" class="card"><label class="f">اسم الكويز</label><input class="inp" id="qn" value="${esc(q.title)}" required>
      <label class="f">مدة الكويز بالدقائق (0 = بدون وقت)</label><input class="inp" id="qm" type="number" min="0" max="180" value="${q.minutes||0}"><label class="f">يفتح في (اختياري)</label><input class="inp" id="qo" type="datetime-local" value="${esc(dtl(q.opens_at))}"><label class="f">يقفل في (اختياري، مثال: متاح 48 ساعة)</label><input class="inp" id="qx" type="datetime-local" value="${esc(dtl(q.closes_at))}"><div class="grid g3" style="gap:10px"><div><label class="f">أقصى عدد محاولات (0 = بلا حد)</label><input class="inp" id="qma" type="number" min="0" max="50" value="${q.max_attempts||0}"></div><div><label class="f">درجة النجاح % (0 = بدون)</label><input class="inp" id="qpm" type="number" min="0" max="100" value="${q.pass_mark||0}"></div><div><label class="f">عدد أسئلة عشوائية من البنك (0 = كلها)</label><input class="inp" id="qbs" type="number" min="0" max="500" value="${q.bank_size||0}"></div></div><p class="mini">لو حطيت عدد أسئلة عشوائية أقل من عدد الأسئلة، كل طالب بياخد أسئلة مختلفة وترتيب اختيارات مختلف.</p><label class="f">الكورس</label><select class="inp" id="qc">${cs.map(c=>`<option value="${c.id}" ${c.id===q.course_id?"selected":""}>${esc(c.title)}</option>`).join("")}</select>
      <label class="f">مربوط بدرس (اختياري)</label><select class="inp" id="ql"><option value="">بدون</option>${ls.map(l=>`<option value="${l.id}" ${l.id===q.lesson_id?"selected":""}>${esc(l.title)}</option>`).join("")}</select>
      <div id="qs">${q.questions.map(qq=>qRow(qq)).join("")}</div><div class="row" style="margin-top:12px"><button type="button" class="btn sm ghost" id="aq">+ سؤال</button><button class="btn sm">حفظ الكويز</button>${q.id?`<button type="button" class="btn sm red" id="dq">حذف</button>`:""}</div></form>
      ${q.id?`<div class="card" style="margin-top:14px"><h3>أسئلة مقالية</h3><p class="mini" style="margin:4px 0 8px">الطالب بيكتب إجابته، وانت بتصححها لوحدك. الدرجة بتظهر له في صفحة الأسئلة المقالية.</p><div id="esl">${(await DB.t_quizEssay(q.id)).map(e=>esRow(e)).join("")}</div><div class="row" style="margin-top:10px"><button type="button" class="btn sm ghost" id="aes">+ سؤال مقالي</button><button type="button" class="btn sm" id="ses">حفظ المقالي</button></div><div id="esm2" class="mini"></div></div>`:""}`;
      window._quiz=q;
    } else body=`<div class="row" style="margin-bottom:12px"><h3>الكويزات</h3><span class="sp"></span><a class="btn sm" href="#/teacher/quizzes/new">+ كويز جديد</a></div><div class="lesson-list">${qz.map(q=>`<a class="lrow" href="#/teacher/quizzes/${q.id}"><span class="n">?</span><span class="t">${esc(q.title)}</span><span class="pill">${q.questions.length} أسئلة</span></a>`).join("")||`<div class="empty-state">مفيش كويزات.</div>`}</div>`;
  }
  if(tab==="codes"){
    const codes=await DB.t_codes();
    let cps=[];try{cps=await DB.t_coupons()}catch(e){}
    body=`<div class="card" style="margin-bottom:16px"><h3>كوبونات خصم</h3><p class="mini" style="margin:6px 0 10px">الكوبون بيدي الطالب خصم على سعر الكورس، والطالب بيكتبه في صفحة الكورس قبل ما يبعت طلب التحويل.</p><form id="cpf" class="row" style="flex-wrap:wrap;gap:8px"><input class="inp" id="cpc" placeholder="SAVE20" dir="ltr" style="max-width:140px" required><input class="inp" id="pcp" type="number" min="1" max="100" value="20" style="width:90px" placeholder="%"><select class="inp" id="cpcs" style="max-width:180px"><option value="">كل الكورسات</option>${cs.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select><input class="inp" id="cpm" type="number" min="0" value="0" style="width:110px" placeholder="مرات"><input class="inp" id="cpe" type="date" style="max-width:160px"><button class="btn sm">إضافة كوبون</button></form>${cps.length?cps.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);gap:6px"><b dir="ltr">${esc(x.code)}</b><span class="pill gold">${x.percent}%</span><span class="mini">${esc(x.course||"كل الكورسات")}</span><span class="mini">استخدم ${x.used}${x.max_uses?("/"+x.max_uses):""}</span><span class="sp"></span><button class="btn sm red" data-dcp="${x.id}">حذف</button></div>`).join(""):`<p class="mini" style="margin-top:8px">لسه مفيش كوبونات.</p>`}</div>
    <div class="card" style="margin-bottom:16px"><h3>اطلع أكواد جديدة</h3><form id="kf" class="row" style="margin-top:10px"><select class="inp sp" id="kc">${cs.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select><input class="inp" id="kn" type="number" min="1" max="100" value="5" style="width:100px"><button class="btn">إنشاء</button></form></div>
    <div class="scroll-x"><table class="t"><tr><th>الكود</th><th>الكورس</th><th>الحالة</th></tr>${codes.slice().reverse().map(k=>`<tr><td><span class="codebox">${k.code}</span></td><td>${esc((cs.find(c=>c.id===k.course_id)||{}).title||"")}</td><td>${k.used_by?`<span class="pill bad">مستخدم</span>`:`<span class="pill ok">متاح</span>`}</td></tr>`).join("")||`<tr><td colspan="3" class="empty-state">لسه مفيش أكواد.</td></tr>`}</table></div>
    <div class="row" style="margin-top:12px"><button class="btn sm ghost" id="cpa">نسخ الأكواد المتاحة</button></div>`;
  }
  if(tab==="students"&&arg){
    const r=await DB.t_studentReport(arg);const s=r.student||{};
    const avg=r.attempts.length?Math.round(r.attempts.reduce((t,x)=>t+x.pct,0)/r.attempts.length):0;
    const doneAll=r.courses.reduce((t,c)=>t+c.done,0);
    const awayAll=r.flags.reduce((t,f)=>t+f.away,0);
    body=`<div class="card"><div class="row" style="flex-wrap:wrap;gap:8px"><a class="btn sm ghost" href="#/teacher/students">رجوع للطلاب</a><span class="sp"></span>${s.phone?`<a class="btn sm" target="_blank" rel="noopener" href="${wa(intl(s.phone),"أهلاً "+(s.name||"")+"، معاك "+C.TEACHER_NAME+" من "+C.BRAND)}">واتساب</a>`:""}</div><h3 style="margin:12px 0 2px">${esc(s.name||"")}</h3><p class="mini" dir="ltr">${esc(s.phone||"")}</p></div>
    <div class="grid g3" style="margin-top:12px"><div class="card stat"><b>${doneAll}</b><span>درس خلصه</span></div><div class="card stat"><b>${avg}%</b><span>متوسط الكويزات</span></div><div class="card stat"><b>${r.attempts.length}</b><span>محاولة كويز</span></div></div>
    ${awayAll?`<div class="card" style="margin-top:12px;border-color:var(--bad)"><b>خرج من صفحة الكويز ${awayAll} مرة</b><p class="mini" style="margin-top:4px">${r.flags.map(f=>esc(f.quiz)+" ("+f.away+")").join(" · ")}</p></div>`:""}
    <h3 style="margin:18px 0 8px">تقدمه في الكورسات</h3>
    ${r.courses.map(c=>`<div class="card" style="margin-bottom:10px"><div class="row" style="gap:6px;flex-wrap:wrap"><b style="flex:1">${esc(c.title)}</b><span class="mini">${c.done} من ${c.total}</span><span class="pill ${c.pct>=50?"ok":"gold"}">${c.pct}%</span></div><div class="bar" style="margin-top:8px"><i style="width:${c.pct}%"></i></div>${c.enrolled?"":`<p class="mini" style="margin-top:6px">مش مفعّل الكورس بكود</p>`}</div>`).join("")||`<div class="empty-state">مفيش كورسات.</div>`}
    <h3 style="margin:18px 0 8px">نتايج الكويزات</h3>
    ${r.attempts.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);gap:6px"><span style="flex:1">${esc(x.title)}</span><span class="mini">${fdate(x.at)}</span><span class="pill ${x.pass?"ok":"bad"}">${x.score}/${x.total}</span></div>`).join("")||`<p class="mini">لسه ماعملش كويزات.</p>`}
    <h3 style="margin:18px 0 8px">آخر نشاط</h3>
    ${r.timeline.map(x=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--line);gap:6px"><span style="flex:1">${esc(x.label)}</span><span class="mini">${fdate(x.at)}</span></div>`).join("")||`<p class="mini">مفيش نشاط مسجل.</p>`}`;
  } else if(tab==="students"){
    const st=await DB.t_students();
    body=`<div class="scroll-x"><table class="t"><tr><th>الاسم</th><th>الموبايل</th><th>دروس خلصها</th><th>متوسط الكويزات</th><th>تقرير</th></tr>${st.map(s=>{const a=s.attempts;const avg=a.length?Math.round(a.reduce((t,x)=>t+x.score/x.total,0)/a.length*100)+"%":"-";return `<tr><td>${esc(s.name)}</td><td dir="ltr">${esc(s.phone)}</td><td>${s.done}</td><td>${avg}</td><td><a class="btn sm ghost" href="#/teacher/students/${s.id}">تقرير</a></td></tr>`}).join("")||`<tr><td colspan="5" class="empty-state">مفيش طلاب لسه.</td></tr>`}</table></div>`;
  }
  if(tab==="questions"){
    const qs=(await DB.t_questions()).slice().reverse();
    body=qs.map(q=>`<div class="q-item"><div class="mini">${esc(q.student||"")} - ${esc(q.lesson||"")} - ${fdate(q.at)}</div><p style="margin:6px 0">${esc(q.text)}</p>${q.answer?`<div class="a">${esc(q.answer)}</div>`:`<form data-a="${q.id}" class="row"><input class="inp sp" placeholder="اكتب ردك..." required><button class="btn sm">رد</button></form>`}</div>`).join("")||`<div class="empty-state">مفيش أسئلة.</div>`;
  }
  if(window.XT&&XT[tab]) body=await XT[tab](arg,cs);
  shell(head+body+`</div></main>`,"teacher");
  wireTeacher(tab,arg,cs);
  if(window.XT&&XT.wire) XT.wire(tab,arg,cs);
}
const dtl=v=>{if(!v)return "";const d=new Date(v);if(isNaN(d))return "";const p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())+"T"+p(d.getHours())+":"+p(d.getMinutes())};
const esRow=e=>`<div class="card eqrow" style="background:var(--surface2);margin-top:8px"><textarea class="inp eq" placeholder="نص السؤال المقالي" style="min-height:80px" dir="auto">${esc((e&&e.q)||"")}</textarea><button type="button" class="btn sm red rme" style="margin-top:6px">حذف السؤال</button></div>`;
const qRow=q=>{const nm="r"+Math.random().toString(36).slice(2,8);return `<div class="card qrow" style="margin-top:12px;background:var(--surface2)"><input class="inp qq" placeholder="نص السؤال" value="${esc(q.q)}" dir="auto" required><input class="inp qi" placeholder="لينك صورة للسؤال (اختياري)" value="${esc(q.img||"")}" dir="ltr" style="margin-top:6px">${q.options.map((o,j)=>`<div class="row" style="margin-top:6px"><input type="radio" name="${nm}" class="rad" ${q.answer===j?"checked":""} data-j="${j}"><input class="inp sp qo" dir="auto" placeholder="اختيار ${j+1}" value="${esc(o)}" required></div>`).join("")}<div class="mini" style="margin-top:6px">علّم الدايرة جنب الإجابة الصح</div><input class="inp qe" placeholder="شرح الإجابة (يظهر للطالب بعد التصحيح)" value="${esc(q.explanation||"")}" dir="auto" style="margin-top:6px"><button type="button" class="btn sm red rmq" style="margin-top:6px">حذف السؤال</button></div>`};
function wireTeacher(tab,arg,cs){
  const $=id=>document.getElementById(id);
  const cpf=$("cpf"); if(cpf) cpf.onsubmit=async e=>{e.preventDefault();try{await DB.t_makeCoupon($("cpc").value,$("cpcs").value||null,+$("pcp").value||10,+$("cpm").value||0,$("cpe").value?new Date($("cpe").value).toISOString():null);toast("تم إنشاء الكوبون");window.APP.route()}catch(x){toast(String(x))}};
  document.querySelectorAll("[data-dcp]").forEach(b=>b.onclick=async()=>{if(confirm("حذف الكوبون؟")){try{await DB.t_delCoupon(b.dataset.dcp);toast("اتحذف");window.APP.route()}catch(x){toast(String(x))}}});
  const markShared=()=>{try{localStorage.setItem(C.STORAGE_KEY+"_shared","1")}catch(e){}};
  const copySite=()=>{const i=$("shl");const v=i?i.value:"";try{navigator.clipboard.writeText(v)}catch(e){try{const t=document.createElement("textarea");t.value=v;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove()}catch(x){}}markShared();toast("تم النسخ")};
  const shc=$("shc"); if(shc) shc.onclick=copySite;
  const shc2=$("shc2"); if(shc2) shc2.onclick=copySite;
  const rdemo=$("rdemo"); if(rdemo) rdemo.onclick=async()=>{
    if(!confirm("مسح كل محتوى العرض؟ محتواك الحقيقي مش هيتأثر.")) return;
    const list=(cs||await DB.courses()).filter(c=>c.is_demo);
    for(const c of list) await DB.t_delCourse(c.id);
    try{const an=await DB.announcements(); for(const a of an) if(a.is_demo) await DB.t_delAnnouncement(a.id)}catch(e){}
    toast("اتمسح محتوى العرض"); teacher("home")};
  const shw=$("shw"); if(shw) shw.onclick=()=>{markShared()};
  const rs=$("rs"); if(rs) rs.onclick=async()=>{if(confirm("متأكد؟ هيمسح كل بيانات التجربة")){await DB.t_resetDemo();toast("تم");teacher("home")}};
  const nc=$("nc"); if(nc) nc.onclick=async()=>{const c=await DB.t_saveCourse({title:"كورس جديد",desc:"",grade:C.GRADE,subject:(C.SUBJECTS||[""])[0]});location.hash="#/teacher/courses/"+c.id};
  let cimg=(typeof c!=="undefined"&&c&&c.image)||"";
  const cpick=$("cpick"); if(cpick) cpick.onclick=async()=>{
    try{const u=await window.XT.pickImageFor({w:1280,h:720,type:"image/jpeg",title:"صورة الكورس"},"course");
      cimg=u;$("cprev").innerHTML=`<img src="${esc(u)}" alt="" style="width:100%;max-width:320px;border-radius:12px">`;
      const d=$("cdelimg");if(d)d.style.display="";toast("الصورة اترفعت، اضغط حفظ")}catch(x){if(String(x)!=="اتلغى")toast(String(x))}};
  const cdelimg=$("cdelimg"); if(cdelimg) cdelimg.onclick=()=>{cimg="";$("cprev").innerHTML="";cdelimg.style.display="none"};
  const cf=$("cf"); if(cf){cf.onsubmit=async e=>{e.preventDefault();await DB.t_saveCourse({id:arg,title:$("ct").value,desc:$("cd").value,subject:$("cs").value,price:$("cpr").value,old_price:$("cpo").value,month:$("cmo").value,starts:$("cst").value,is_free:$("cfr").checked,image:cimg});toast("تم الحفظ ")};
    $("cdel").onclick=async()=>{if(confirm("حذف الكورس وكل دروسه؟")){await DB.t_delCourse(arg);location.hash="#/teacher/courses"}};
    const form=async l=>{ $("lf").innerHTML=`<form id="lform" class="card" style="margin-bottom:14px"><h3>${l.id?"تعديل الدرس":"درس جديد"}</h3><label class="f">عنوان الدرس</label><input class="inp" id="lt" value="${esc(l.title||"")}" required><label class="f">لينك فيديو يوتيوب (Unlisted)</label><input class="inp" id="lv" dir="ltr" value="${esc(l.video||"")}" placeholder="https://youtu.be/..."><label class="f">لينك ملف PDF (Google Drive أو غيره)</label><input class="inp" id="lp" dir="ltr" value="${esc(l.pdf_url||"")}"><label class="f">أو ارفع ملف (PDF أو صورة، حتى 10 ميجا، للمشتركين بس)</label><input type="file" id="lfile" accept=".pdf,image/*,.doc,.docx,.ppt,.pptx" style="display:none"><button type="button" class="btn sm ghost" id="lpick">ارفع ملف من جهازك</button><div class="mini" id="lname">مفيش ملف مختار</div> ${l.file_path?`<div class="mini">فيه ملف مرفوع. رفع ملف جديد هيستبدله.</div>`:""}<label class="f">ملاحظات الدرس (نص عربي/إنجليزي، وتقدر تضيف صور)</label><textarea class="inp" id="ln" rows="8" placeholder="اكتب أو الصق نص الفصل هنا…">${esc(l.notes||"")}</textarea><div class="row" style="margin-top:6px"><input type="file" id="limg" accept="image/*" style="display:none"><button type="button" class="btn sm ghost" id="limgpick">أضف صورة جوه الدرس</button><span class="mini" id="limgname"></span></div><label class="f"><input type="checkbox" id="lfree" ${l.free?"checked":""}> درس مجاني للتجربة</label><div class="row" style="margin-top:12px"><button class="btn sm">حفظ</button>${l.id?`<button type="button" class="btn sm red" id="ld">حذف</button>`:""}</div></form>`;
      $("lform").onsubmit=async e=>{e.preventDefault();let fp=l.file_path||"";const lf=$("lfile").files[0];if(lf){try{fp=await DB.uploadFile("materials",arg,lf)}catch(x){toast(String(x));return}}await DB.t_saveLesson({...l,course_id:arg,title:$("lt").value,video:$("lv").value,pdf_url:$("lp").value,notes:$("ln").value,free:$("lfree").checked,file_path:fp});toast("تم ");teacher("courses",arg)};
      const lp=$("lpick"); if(lp) lp.onclick=()=>$("lfile").click();
      const lf2=$("lfile"); if(lf2) lf2.onchange=()=>{const f=lf2.files[0];$("lname").textContent=f?f.name:"مفيش ملف مختار"};
      const ip=$("limgpick"); if(ip) ip.onclick=()=>$("limg").click();
      const ig=$("limg"); if(ig) ig.onchange=async()=>{
        const f=ig.files[0]; if(!f) return;
        $("limgname").textContent="جاري الرفع…";
        try{
          const pth=await DB.uploadFile("content",arg||"lessons",f);
          const url=(DB.publicUrl?DB.publicUrl("content",pth):pth);
          const ta=$("ln"); const tag=`\n<img src="${url}" alt="">\n`;
          ta.value=(ta.value||"")+tag;
          $("limgname").textContent="اتضافت الصورة ✓";
        }catch(x){$("limgname").textContent="فشل الرفع: "+String(x&&x.message||x)}
        ig.value="";
      };
      const ld=$("ld"); if(ld) ld.onclick=async()=>{if(confirm("حذف الدرس؟")){await DB.t_delLesson(l.id);teacher("courses",arg)}};
      $("lf").scrollIntoView({behavior:"smooth"})};
    $("nl").onclick=()=>form({});
    document.querySelectorAll("[data-e]").forEach(b=>b.onclick=async()=>form(await DB.lesson(b.dataset.e)));
  }
  const aes=document.getElementById("aes");
  if(aes){aes.onclick=()=>{const box=document.getElementById("esl");box.insertAdjacentHTML("beforeend",esRow({q:""}));bindRm()};
    const bindRm=()=>document.querySelectorAll("#esl .rme").forEach(b=>b.onclick=()=>b.closest(".eqrow").remove());
    bindRm();
    const ses=document.getElementById("ses");
    if(ses)ses.onclick=async()=>{const arr=[...document.querySelectorAll("#esl .eq")].map(t=>({q:t.value.trim()})).filter(x=>x.q.length>2);
      try{await DB.t_setQuizEssay(arg,arr);document.getElementById("esm2").innerHTML=`<div class="okmsg">اتحفظ ${arr.length} سؤال مقالي</div>`;toast("اتحفظت الأسئلة المقالية")}catch(x){document.getElementById("esm2").innerHTML=`<div class="err">${esc(String(x))}</div>`}};
  }
  document.querySelectorAll("[data-tact]").forEach(b=>b.onclick=async()=>{
    const on=b.dataset.v==="1";
    if(!confirm(on?"تشغيل المنصة دي؟":"إيقاف المنصة دي؟ الطلاب مش هيقدروا يدخلوها."))return;
    try{await DB.t_setTeacherActive(b.dataset.tact,on);toast(on?"المنصة اتشغلت":"المنصة اتوقفت");window.APP.route()}catch(x){toast(String(x))}});
  const qzf=$("qzf"); if(qzf){
    const q=window._quiz;
    const bind=()=>document.querySelectorAll(".rmq").forEach(b=>b.onclick=()=>{if(document.querySelectorAll(".qrow").length>1)b.closest(".qrow").remove()});bind();
    $("aq").onclick=()=>{$("qs").insertAdjacentHTML("beforeend",qRow({q:"",options:["","","",""],answer:0}));bind()};
    $("qc").onchange=async e=>{const ls=await DB.lessons(e.target.value);$("ql").innerHTML=`<option value="">بدون</option>`+ls.map(l=>`<option value="${l.id}">${esc(l.title)}</option>`).join("")};
    qzf.onsubmit=async e=>{e.preventDefault();const qs=[...document.querySelectorAll(".qrow")].map(r=>({q:r.querySelector(".qq").value,options:[...r.querySelectorAll(".qo")].map(i=>i.value),answer:Math.max(0,[...r.querySelectorAll(".rad")].findIndex(x=>x.checked)),explanation:r.querySelector(".qe").value.trim(),img:r.querySelector(".qi").value.trim()||undefined}));
      const saved=await DB.t_saveQuiz({id:q.id,course_id:$("qc").value,lesson_id:$("ql").value||null,title:$("qn").value,minutes:+$("qm").value||0,max_attempts:+$("qma").value||0,pass_mark:+$("qpm").value||0,bank_size:+$("qbs").value||0,opens_at:$("qo").value,closes_at:$("qx").value,questions:qs});toast("تم حفظ الكويز");location.hash="#/teacher/quizzes/"+((saved&&saved.id)||q.id||"")};
    const dq=$("dq"); if(dq) dq.onclick=async()=>{if(confirm("حذف الكويز؟")){await DB.t_delQuiz(q.id);location.hash="#/teacher/quizzes"}};
  }
  const kf=$("kf"); if(kf) kf.onsubmit=async e=>{e.preventDefault();await DB.t_makeCodes($("kc").value,Math.min(100,+$("kn").value||1));toast("تم إنشاء الأكواد ");teacher("codes")};
  const cpa=$("cpa"); if(cpa) cpa.onclick=async()=>{const t=(await DB.t_codes()).filter(k=>!k.used_by).map(k=>k.code).join("\n");try{await navigator.clipboard.writeText(t);toast("تم نسخ الأكواد المتاحة")}catch(e){toast("النسخ مش متاح")}};
  document.querySelectorAll("[data-a]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();await DB.t_answer(f.dataset.a,f.querySelector("input").value);toast("تم الرد ");teacher("questions")});
}


// ===== دليل البدء: 9 خطوات جوه المنصة =====
async function onbState(){
  const [st,cs,codes]=await Promise.all([DB.settings(),DB.courses(),DB.t_codes()]);
  let lessons=0;for(const c of cs){lessons+=(await DB.lessons(c.id)).length}
  const m=(st&&st.onb)||{};
  const shared=localStorage.getItem(C.STORAGE_KEY+"_shared")==="1"||!!m.shared;
  const brandChanged=!!(st&&((st.BRAND&&st.BRAND!==BASE.BRAND)||st.COLOR_PRIMARY||st.LOGO_URL||st.PHOTO_URL));
  const steps=[
    {t:"افتح اللينك",h:"انت فاتح المنصة دلوقتي. بتشتغل من المتصفح على أي موبايل من غير تحميل.",done:true,href:"#/",b:"الرئيسية"},
    {t:"ادخل صفحة المدرس",h:"الصفحة اللي بتسجل منها حسابك انت بس. الطلبة بيدخلوا من صفحة تانية.",done:true,href:"#/teacher-login",b:"صفحة المدرس"},
    {t:"اعمل حساب المدرس",h:"بموبايلك وباسورد تختارها. أول حساب هو المالك، ومفيش حساب تاني يقدر ياخد مكانك.",done:DB.isTeacher(),href:"#/teacher-signup",b:"الحساب"},
    {t:"اتفرج على لوحة التحكم",h:"الإحصائيات، الكورسات، الطلبة، الأسئلة، الإعلانات. كله من تاب واحد.",done:!!m.dash,href:"#/teacher/home",b:"افتح اللوحة",mark:"dash"},
    {t:"غيّر اسم منصتك وشكلها",h:"اسم المنصة، اللون، اللوجو، صورتك. ده اللي الطلبة هيشوفوه.",done:brandChanged,href:"#/teacher/settings",b:"الهوية والإعدادات"},
    {t:"ضيف أول كورس",h:"اسم الكورس والسعر. مش محتاج أي حاجة تانية.",done:cs.filter(c=>!c.is_demo).length>0,href:"#/teacher/courses",b:"الكورسات"},
    {t:"ضيف درس جوه الكورس",h:"لينك فيديو يوتيوب (Unlisted) أو ملف PDF ترفعه من جهازك.",done:lessons>0,href:cs[0]?"#/teacher/courses/"+cs[0].id:"#/teacher/courses",b:"الدروس"},
    {t:"اطلع أكواد الاشتراك",h:"الطالب بيدفع، انت بتعمله كود، والكود بيفتح الكورس.",done:codes.length>0,href:"#/teacher/codes",b:"الأكواد"},
    {t:"ابعت اللينك للطلاب",h:"انسخ لينك المنصة وابعته على واتساب. خلاص، المنصة شغالة.",done:shared,href:"#/teacher/home",b:"اللينك",mark:"shared"}
  ];
  return {steps,done:steps.filter(s=>s.done).length,st};
}
async function markOnb(k){
  const st=await DB.settings();const m=Object.assign({},st.onb||{},{[k]:true});
  await DB.t_saveSettings(Object.assign({},st,{onb:m}));
}
async function startPage(){
  if(!DB.isTeacher()){location.hash="#/teacher-login";return}
  const {steps,done}=await onbState();
  const pct=Math.round(done/steps.length*100);
  const all=done===steps.length;
  shell(`<main class="page"><div class="wrap">
    <h1 class="pt">ابدأ من هنا</h1>
    <p class="mini" style="margin-bottom:14px">9 خطوات بالترتيب، من أول ما تفتح اللينك لحد ما تبعت المنصة لطلابك. كل خطوة ليها زرار يوديك على المكان بالظبط.</p>
    <div class="card"><div class="row"><b>${all?"منصتك جاهزة":"تقدمك"}</b><span class="sp"></span><span class="pill ${all?"ok":"gold"}">${done} من ${steps.length}</span></div>
      <div class="bar" style="margin:10px 0 4px"><i style="width:${pct}%"></i></div>
      ${all?`<p class="mini" style="margin-top:8px">كل حاجة اتعملت. أي حاجة تحب تغيرها بعد كده موجودة في لوحة التحكم.</p>`:""}
    </div>
    ${steps.map((s,i)=>`<div class="card" style="margin-top:12px"><div class="row" style="align-items:flex-start;gap:10px">
        <span class="pill ${s.done?"ok":"gold"}">${s.done?"تم":(i+1)}</span>
        <div style="flex:1"><b style="${s.done?"color:var(--mute)":""}">${esc(s.t)}</b><div class="mini" style="margin-top:4px">${esc(s.h)}</div></div>
        <a class="btn sm ${s.done?"ghost":"dark"}" href="${s.href}" ${s.mark?`data-onb="${s.mark}"`:""}>${esc(s.b)}</a>
      </div></div>`).join("")}
    <div class="row" style="margin-top:18px"><a class="btn" href="#/teacher/home">لوحة التحكم</a><a class="btn ghost" href="#/">الرئيسية</a></div>
  </div></main>`,"teacher");
  document.querySelectorAll("[data-onb]").forEach(b=>b.onclick=async()=>{await markOnb(b.dataset.onb);});
}

function notFound(){shell(`<main class="page"><div class="wrap"><div class="card empty-state"><h2>الصفحة مش موجودة</h2><br><a class="btn" href="#/">الرئيسية</a></div></div></main>`,"")}

async function startPlatform(){
  const __b2=C.BRAND;C.BRAND=PRODUCT();
  shell(`<main class="page"><div class="wrap"><div class="form card"><h1 class="pt" style="text-align:center">اعمل منصتك</h1>
  <p class="crumb" style="text-align:center">اسمك، رقمك، وباسورد. وهتلاقي منصة كاملة بلينك خاص بيك في ثانية.</p>
  <form id="spf">
    <label class="f">اسمك (هيبان للطلبة)</label><input class="inp" id="sp_name" required autofocus>
    <label class="f">رقم الموبايل</label><input class="inp" id="sp_ph" inputmode="numeric" dir="ltr" required>
    <label class="f">الباسورد (8 حروف على الأقل، وفيه حروف وأرقام)</label><input class="inp" id="sp_pw" type="password" dir="ltr" required>
    <div id="sp_em"></div>
    <button class="btn" style="width:100%;margin-top:14px">إنشاء المنصة</button>
  </form>
  <p class="mini" style="text-align:center;margin-top:12px">مجاني بالكامل: مفيش دفع ولا كارت. اللينك بيبقى بتاعك انت لوحدك.</p>
  </div></div></main>`,"me");
  const __tb2=document.querySelector(".tabbar");if(__tb2)__tb2.remove();C.BRAND=__b2;
  document.getElementById("spf").onsubmit=async e=>{
    e.preventDefault();const btn=e.target.querySelector("button");btn.disabled=true;
    const nm=document.getElementById("sp_name").value.trim(),brand="منصة "+nm;
    const ph=document.getElementById("sp_ph").value.trim(),pw=document.getElementById("sp_pw").value;
    const em=document.getElementById("sp_em");
    try{
      try{await DB.signup({name:nm,phone:ph,password:pw})}
      catch(su){ if(!/already|مسجل|موجود|registered/i.test(String(su))) throw su; await DB.login({phone:ph,password:pw}); }
      const slug=await DB.createPlatform(brand,nm);
      if(!slug) throw "حصلت مشكلة في إنشاء المنصة، جرب تاني";
      try{localStorage.setItem("tenant_slug",slug)}catch(x){}
      location.replace(location.pathname+"?t="+encodeURIComponent(slug)+"#/teacher");
    }catch(x){
      const msg=String(x&&x.message?x.message:x);
      if(/مربوط بمنصة|already|حساب المدرس/i.test(msg)){
        em.innerHTML=`<div class="card" style="border-color:var(--gold);margin-top:12px"><b>الرقم ده عنده منصة بالفعل</b><p class="mini" style="margin:8px 0 10px">سجّل دخولك بالرقم والباسورد بتوعك وهنوديك على منصتك على طول. لو الرقم مش بتاعك، استخدم رقم موبايل تاني.</p><a class="btn sm" href="#/teacher-login">سجّل دخول</a><a class="btn sm ghost" href="#/login" style="margin-inline-start:8px">دخول طالب</a></div>`;
      } else if(/already|مسجل|موجود/i.test(msg)){
        em.innerHTML=`<div class="card" style="border-color:var(--gold);margin-top:12px"><b>الرقم ده مسجل قبل كده</b><p class="mini" style="margin:8px 0 10px">جرّب تسجل دخول بالرقم والباسورد بتوعك، أو استخدم رقم موبايل تاني.</p><a class="btn sm" href="#/teacher-login">سجّل دخول</a></div>`;
      } else {
        em.innerHTML=`<div class="err">${esc(msg)}</div>`;
      }
      btn.disabled=false}
  };
}

function seoHead(cs){
  try{
    const brand=(DB.tenantSlug()?(C.BRAND||"منصة تعليمية"):PRODUCT()).trim();
    const tname=(C.TEACHER_NAME||"").trim();
    const subj=(C.SUBJECTS||[]).filter(Boolean).join(" و ");
    const grade=(C.GRADE||"").trim();
    const noTenant=!DB.tenantSlug();
    const title=noTenant?PRODUCT()+" - اعمل منصتك التعليمية مجانًا في دقيقة":(brand+(tname?" - "+tname:"")+(subj?" | "+subj:"")+(grade?" "+grade:""));
    const desc=noTenant?"اعمل منصتك التعليمية في دقيقة: كورسات ودروس فيديو، كويزات بتصحيح فوري، شهادات إتمام، وتقرير أسبوعي لولي الأمر. مجانًا بالكامل.":((C.BIO||"").trim()||("منصة "+brand+" التعليمية: كورسات"+(subj?" في "+subj:"")+"، دروس فيديو، كويزات بتصحيح فوري، ومتابعة تقدم للطالب وولي الأمر."));
    const url=location.origin+location.pathname+(DB.tenantSlug()?("?t="+DB.tenantSlug()):"");
    const img=location.origin+location.pathname+"assets/hero.jpg";
    const set=(sel,attrs)=>{let el=document.head.querySelector(sel);if(!el){el=document.createElement(sel.startsWith("meta")?"meta":"link");document.head.appendChild(el)}Object.entries(attrs).forEach(([k,v])=>{if(k==="content"||k==="href")el.setAttribute(k,v);else el.setAttribute(k,v)})};
    document.title=title;
    set('meta[name="description"]',{name:"description",content:desc.slice(0,300)});
    set('meta[property="og:title"]',{property:"og:title",content:title});
    set('meta[property="og:description"]',{property:"og:description",content:desc.slice(0,300)});
    set('meta[property="og:type"]',{property:"og:type",content:"website"});
    set('meta[property="og:url"]',{property:"og:url",content:url});
    set('meta[property="og:image"]',{property:"og:image",content:img});
    set('meta[name="twitter:card"]',{name:"twitter:card",content:"summary_large_image"});
    set('meta[name="twitter:title"]',{name:"twitter:title",content:title});
    set('meta[name="twitter:description"]',{name:"twitter:description",content:desc.slice(0,200)});
    set('link[rel="canonical"]',{rel:"canonical",href:url});
    const ld={"@context":"https://schema.org","@type":"EducationalOrganization",name:brand,url:url,
      description:desc.slice(0,300),image:img,
      founder:tname?{"@type":"Person",name:tname}:undefined,
      hasOfferCatalog:{"@type":"OfferCatalog",name:"الكورسات",itemListElement:(cs||[]).slice(0,20).map(c=>({
        "@type":"Course",name:c.title,description:(c.desc||"").slice(0,200),
        provider:{"@type":"EducationalOrganization",name:brand},
        offers:{"@type":"Offer",price:String(c.price||"").replace(/[^0-9.]/g,"")||"0",priceCurrency:"EGP",availability:"https://schema.org/InStock"}
      }))}};
    let j=document.getElementById("ldjson");if(!j){j=document.createElement("script");j.type="application/ld+json";j.id="ldjson";document.head.appendChild(j)}
    j.textContent=JSON.stringify(ld);
  }catch(e){}
}

const TPARAM=(new URLSearchParams(location.search).get("t")||"").trim();
async function ownerPage(){
  const ok=await DB.isAppAdmin();
  if(!ok){location.hash="#/";return}
  const __b3=C.BRAND;C.BRAND=PRODUCT();
  const list=await DB.t_teachers();
  const reqs=await DB.platformRequests().catch(()=>[]);
  const tot=list.reduce((a,t)=>a+(+t.rev||0),0),pend=list.reduce((a,t)=>a+(+t.pending||0),0);
  shell(`<main class="page"><div class="wrap"><h1 class="pt">المنصات</h1>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px">
   <div class="card stat" style="padding:12px 6px"><b style="font-size:30px">${list.length}</b><span style="font-size:12px">منصة</span></div>
   <div class="card stat" style="padding:12px 6px"><b style="font-size:30px">${Math.round(tot)}</b><span style="font-size:12px">محصل (جنيه)</span></div>
   <div class="card stat" style="padding:12px 6px"><b style="font-size:30px">${Math.round(pend)}</b><span style="font-size:12px">معلق (جنيه)</span></div>
  </div>
  ${reqs.length?`<h2 style="font-size:19px;margin:20px 0 10px">طلبات منصات (${reqs.length})</h2>${reqs.map(r=>`<div class="card" style="margin-bottom:10px"><div class="row" style="gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:160px"><b>${esc(r.name)}</b><div class="mini" dir="ltr">${esc(r.phone)}</div><div class="mini">${esc([r.subject,r.grade,r.governorate].filter(Boolean).join(" · "))}</div>${r.note?`<div class="mini" style="margin-top:4px">${esc(r.note)}</div>`:""}</div><span class="pill ${r.status==="new"?"gold":"ok"}">${r.status==="new"?"جديد":"تم التواصل"}</span><button class="btn sm red" data-reqdel="${esc(r.id)}">مسح</button></div></div>`).join("")}<button class="btn sm ghost" id="reqclear" style="margin-bottom:14px">مسح كل الطلبات</button>`:""}
  ${list.length?"":`<div class="card" style="margin-top:18px;text-align:center;padding:34px 18px"><h2 style="margin:10px 0 6px;font-size:22px">مفيش منصات لسه</h2><p class="mini" style="margin-bottom:16px;line-height:1.8">أول مدرس يسجل، منصته هتظهر هنا على طول. تقدر كمان تعمل منصة جديدة بنفسك.</p><a class="btn" href="#/start" style="display:inline-block;min-width:200px">ابدأ بمنصة</a></div>`}
  ${list.map(t=>`<div class="card" style="margin-bottom:10px"><div class="row" style="gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:150px"><b>${esc(t.teacher||t.name)}</b><div class="mini" dir="ltr">${esc(t.phone||"")}</div><div class="mini">${t.students} طالب · ${t.courses} كورس · ${Math.round(+t.rev||0)} جنيه</div></div><span class="pill ${t.active?"ok":"bad"}">${t.active?"شغال":"موقوف"}</span><button class="btn sm ${t.active?"red":"ghost"}" data-tact="${t.id}" data-v="${t.active?0:1}">${t.active?"إيقاف":"تشغيل"}</button><a class="btn sm ghost" href="?t=${esc(t.slug)}">فتح</a><button class="btn sm dark" data-sup="${t.id}" data-slug="${esc(t.slug)}" data-nm="${esc(t.teacher||t.name)}">دخول دعم</button></div></div>`).join("")}
  </div></main>`,"owner");
    document.querySelectorAll("[data-reqdel]").forEach(b=>b.onclick=async()=>{if(!confirm("مسح الطلب ده؟"))return;try{await DB.delPlatformRequest(b.dataset.reqdel);toast("تم مسح الطلب");window.APP.route()}catch(e){toast("مش قادر أمسح")}});
  const rcl=document.getElementById("reqclear");if(rcl)rcl.onclick=async()=>{if(!confirm("مسح كل طلبات المنصات؟ الخطوة دي مش بترجع"))return;try{await DB.clearPlatformRequests();toast("اتمسحت كل الطلبات");window.APP.route()}catch(e){toast("مش قادر أمسح")}};
document.querySelectorAll(".tabbar,.bnav,.bottom-nav,footer").forEach(e=>e.remove());
  C.BRAND=__b3;
  let SUP=null;try{SUP=JSON.parse(localStorage.getItem("support_mode")||"null")}catch(e){}
  if(!(SUP&&SUP.sid)){try{const o=await DB.supportOpen();if(o&&o.sid){SUP=o;localStorage.setItem("support_mode",JSON.stringify(o))}}catch(e){}}
  if(SUP&&SUP.sid){
    const bar=document.createElement("div");
    bar.className="wrap";
    bar.innerHTML=`<div class="card" style="margin:12px 0;border-color:var(--gold)"><div class="row" style="flex-wrap:wrap;gap:8px"><span style="flex:1">انت في <b>وضع دعم</b> لمنصة ${esc(SUP.nm||"")} — بتشوف بس، وأي إجراء حساس متوقف.</span><a class="btn sm ghost" href="?t=${esc(SUP.slug||"")}" target="_blank" rel="noopener">افتح المنصة</a><button class="btn sm red" id="sup_end">إنهاء الدعم</button></div></div>`;
    const wrapEl=document.querySelector("main.page .wrap"); if(wrapEl) wrapEl.insertBefore(bar,wrapEl.firstChild);
    const eb=document.getElementById("sup_end");
    if(eb) eb.onclick=async()=>{try{await DB.supportEnd(SUP.sid)}catch(e){}localStorage.removeItem("support_mode");toast("اتنهى وضع الدعم");window.APP.route()};
  }
  document.querySelectorAll("[data-sup]").forEach(b=>b.onclick=async()=>{
    try{
      const sid=await DB.supportStart(b.dataset.sup);
      localStorage.setItem("support_mode",JSON.stringify({sid:sid,slug:b.dataset.slug,nm:b.dataset.nm,at:Date.now()}));
      window.open("?t="+b.dataset.slug,"_blank","noopener");
      toast("اتسجل دخول دعم — المنصة اتفتحت في تاب جديد");
      window.APP.route();
    }catch(x){toast(String(x&&x.message||x))}
  });
  document.querySelectorAll("[data-tact]").forEach(b=>b.onclick=async()=>{const on=b.dataset.v==="1";
    if(!confirm(on?"تشغيل المنصة؟":"إيقاف المنصة؟ الطلاب مش هيقدروا يدخلوها."))return;
    try{await DB.t_setTeacherActive(b.dataset.tact,on);toast(on?"اتشغلت":"اتوقفت");window.APP.route()}catch(x){toast(String(x))}});
}

const PRODUCT=()=>((window.CONFIG&&window.CONFIG.PRODUCT_NAME)||"منصة المدرسين");

async function landingPage(){
  const strip=me?`<div class="card" style="margin-bottom:14px;border-color:var(--gold)"><div class="row" style="flex-wrap:wrap;gap:8px"><span style="flex:1">انت داخل كـ${esc(me.name||"مستخدم")}${me.is_teacher?" (مدرس)":""}.</span><a class="btn sm" href="?t=${encodeURIComponent(DB.tenantSlug()||"")}#/teacher">افتح منصتك</a><a class="btn sm ghost" id="lp_out" href="#">تسجيل خروج</a></div></div>`:"";
  const DEMO="?t=3d054086";
  const feats=[
    ["كورسات ودروس مرتّبة","ارفع دروسك بالترتيب، نص وصور وملفات PDF، والفيديو من يوتيوب جوه المنصة.","M4 6h16M4 12h16M4 18h10"],
    ["امتحانات بتصحح لوحدها","اختيار من متعدد بيتصحح فورًا، والمقالي بتصححه بنفسك، ودرجات وتقارير جاهزة.","M9 12l2 2 4-4M12 3l9 4v6c0 5-4 7-9 8-5-1-9-3-9-8V7l9-4z"],
    ["تقارير لولي الأمر","لينك خاص لكل طالب: الحضور، الدرجات، والتقدم الأسبوعي.","M12 8a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6"],
    ["فلوسك بتروح لك مباشرة","الطالب بيحوّل على فودافون كاش أو إنستاباي، وانت بتأكد الطلب من لوحتك والكورس بيتفتح.","M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"],
    ["شغّالة على الموبايل","الطالب بيفتحها من موبايله زي أي تطبيق، من غير ما يحمّل حاجة.","M7 2h10a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2z"],
    ["باسمك ولونك","اسمك ولوجو ولون المنصة بتاعك، ومفيش أي علامة لمنصة تانية.","M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"]
  ];
  const steps=[["١","ابعت طلبك","املا الفورم تحت: اسمك، رقمك، المادة، والمرحلة اللي بتدرّسها."],
    ["٢","بنجهّز منصتك","بنعمل حسابك باسمك ولونك، وبنحوّل كورساتك وملازمك عليها."],
    ["٣","ابعت اللينك لطلابك","الطالب بيسجل برقمه، بتفتح له الكورس بعد ما يدفع، وبيتابع من موبايله."]];
  const gets=["كورسات ودروس بترتيبك","امتحانات وكويزات بتصحيح فوري","شهادات إتمام للطالب","تقرير أسبوعي لولي الأمر","لوحة مدرس فيها طلابك وفلوسك","وضع مساعدين (تصحيح ورد على الطلاب)"];
  const lims=["مفيش حماية نسخ ١٠٠٪ للفيديو — العلامة المائية باسم الطالب بس","الفيديو من يوتيوب (Unlisted) مش مستضاف عندنا","تحصيل الفلوس يدوي (فودافون كاش / إنستاباي) مش أونلاين بكارت","مفيش تطبيق على المتاجر — بتشتغل من المتصفح وتتضاف للشاشة الرئيسية"];
  const faq=[["المنصة مجانية فعلًا؟","أيوه. مفيش اشتراك ولا كارت. بنجهّز لك المنصة وبتستخدمها ببلاش."],
    ["الطلاب بيدخلوا إزاي؟","بيفتحوا لينك منصتك، بيسجلوا برقم موبايلهم، وانت بتديهم الوصول بعد ما يدفعوا لك."],
    ["أنا مش تقني — هعرف أستخدمها؟","أيوه. انت مش بتلمس أي كود. بتاخد لينك لوحة تحكم بلوجين، وكل حاجة بأزرار."],
    ["الفيديوهات بتتحمّل؟","الفيديو بيتحط من يوتيوب، وبيتعرض جوه المنصة بعلامة مائية باسم الطالب ورقمه."],
    ["بتاخد وقت قد إيه؟","من يوم ليومين من أول ما نبعت لك بياناتك."]];
  const __b=C.BRAND;C.BRAND=PRODUCT();
  shell(`<main class="page"><div class="wrap" style="max-width:860px">${strip}
  <section style="padding:14px 0 4px">
   <span class="pill gold" style="margin-bottom:12px;display:inline-block">مفيش عمولة على فلوس طلابك</span>
   <h1 style="font-size:33px;line-height:1.35;margin:6px 0 12px">منصتك التعليمية باسمك،<br>جاهزة في يومين</h1>
   <p style="color:var(--mute);line-height:1.95;margin-bottom:18px">كورسات ودروس فيديو، امتحانات بتصحح لوحدها، تقارير لولي الأمر، وطلابك بيدفعوا لك انت مباشرة. كل ده على لينك واحد باسمك.</p>
   <div class="row" style="gap:10px;flex-wrap:wrap"><a class="btn" href="#pf" style="min-width:190px;text-align:center">اطلب منصتك دلوقتي</a><a class="btn ghost" href="${DEMO}" target="_blank" rel="noopener" style="min-width:190px;text-align:center">شوف منصة شغّالة</a></div>
  </section>
  <section style="margin-top:30px"><h2 style="font-size:22px;margin-bottom:12px">إيه اللي بتاخده</h2>
   <div class="grid g3">${feats.map(f=>`<div class="card"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="var(--gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${f[2]}"/></svg><h3 style="margin:10px 0 6px;font-size:16px">${f[0]}</h3><p class="mini" style="line-height:1.8">${f[1]}</p></div>`).join("")}</div>
  </section>
  <section style="margin-top:30px"><h2 style="font-size:22px;margin-bottom:12px">بتشتغل إزاي</h2>
   ${steps.map(s=>`<div class="card" style="margin-bottom:10px"><div class="row" style="gap:12px;align-items:flex-start"><span style="font-size:22px;font-weight:800;color:var(--gold);min-width:26px">${s[0]}</span><div><b>${s[1]}</b><p class="mini" style="margin-top:4px;line-height:1.8">${s[2]}</p></div></div></div>`).join("")}
  </section>
  <section style="margin-top:30px"><h2 style="font-size:22px;margin-bottom:12px">كل ده جوه المنصة</h2>
   <div class="card"><ul style="margin:0;padding-inline-start:20px;line-height:2.1">${gets.map(g=>`<li>${g}</li>`).join("")}</ul></div>
  </section>
  <section style="margin-top:30px"><h2 style="font-size:22px;margin-bottom:12px">بصراحة — إيه اللي مش موجود</h2>
   <div class="card" style="border-color:var(--gold)"><ul style="margin:0;padding-inline-start:20px;line-height:2.1" class="mini">${lims.map(l=>`<li>${l}</li>`).join("")}</ul></div>
  </section>
  <section style="margin-top:30px"><h2 style="font-size:22px;margin-bottom:6px">منصة جاهزة تشوفها بعينك</h2>
   <p class="mini" style="line-height:1.9;margin-bottom:12px">دي منصة حقيقية شغّالة دلوقتي — نفس اللي هتاخدها، باسم المدرس ولونه.</p>
   <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:start">
    <img src="assets/demo-home.jpg" alt="الصفحة الرئيسية لمنصة مدرس" loading="lazy" style="width:100%;height:auto;display:block;border-radius:14px;border:1px solid rgba(255,255,255,.08)">
    <img src="assets/demo-course.jpg" alt="صفحة كورس فيها الدروس" loading="lazy" style="width:100%;height:auto;display:block;border-radius:14px;border:1px solid rgba(255,255,255,.08)">
   </div>
   <div style="margin-top:12px"><a class="btn ghost" href="${DEMO}" target="_blank" rel="noopener">افتح المنصة التجريبية</a></div>
  </section>
  <section style="margin-top:30px" id="pf">
   <h2 style="font-size:22px;margin-bottom:6px">اطلب منصتك</h2>
   <p class="mini" style="margin-bottom:12px;line-height:1.8">املا البيانات وهنكلمك على نفس الرقم.</p>
   <form class="card" id="pform">
    <label class="mini">الاسم</label><input class="inp" id="pf_name" placeholder="اسمك زي ما تحب يظهر على المنصة" maxlength="60" required>
    <label class="mini" style="margin-top:10px;display:block">رقم الموبايل (واتساب)</label><input class="inp" id="pf_phone" inputmode="tel" dir="ltr" placeholder="01xxxxxxxxx" maxlength="15" required>
    <div class="row" style="gap:10px;margin-top:10px"><div style="flex:1"><label class="mini">المادة</label><input class="inp" id="pf_subject" placeholder="إنجليزي" maxlength="40"></div><div style="flex:1"><label class="mini">المرحلة</label><input class="inp" id="pf_grade" placeholder="تالتة ثانوي" maxlength="40"></div></div>
    <label class="mini" style="margin-top:10px;display:block">المحافظة</label><input class="inp" id="pf_gov" placeholder="القاهرة" maxlength="40">
    <label class="mini" style="margin-top:10px;display:block">حاجة تحب تقولها؟ (اختياري)</label><textarea class="inp" id="pf_note" rows="3" maxlength="400" placeholder="عدد طلابك، عندك فيديوهات جاهزة، أي حاجة"></textarea>
    <button class="btn" style="margin-top:14px;width:100%">ابعت الطلب</button>
    <p class="mini" style="margin-top:8px;text-align:center">مفيش أي فلوس في الخطوة دي.</p>
   </form>
  </section>
  <section style="margin-top:30px"><h2 style="font-size:22px;margin-bottom:12px">أسئلة شائعة</h2>
  ${faq.map(x=>`<details class="card" style="margin-bottom:10px"><summary style="cursor:pointer;font-weight:700">${x[0]}</summary><p class="mini" style="margin-top:8px;line-height:1.85">${x[1]}</p></details>`).join("")}
  </section>
  <div style="margin-top:26px;text-align:center"><a class="btn" href="#pf" style="display:inline-block;min-width:200px">اطلب منصتك</a><p class="mini" style="margin-top:12px"><a href="sales.html">شوف الباقات والأسعار</a> · <a href="guide-hossam.html">دليل الاستخدام</a></p></div>
  </div></main>${footer()}`,"home");
  C.BRAND=__b;
  const __tb=document.querySelector(".tabbar");if(__tb)__tb.remove();
  const lo=document.getElementById("lp_out");if(lo)lo.onclick=async e=>{e.preventDefault();await DB.logout();me=null;window.APP.route()};
  const pf=document.getElementById("pform");
  if(pf) pf.onsubmit=async e=>{
    e.preventDefault();
    const g=id=>{const el=document.getElementById(id);return el?el.value.trim():""};
    const name=g("pf_name"),phone=g("pf_phone").replace(/[^\d+]/g,"");
    if(name.length<3) return toast("اكتب اسمك");
    if(phone.replace(/\D/g,"").length<8) return toast("اكتب رقم موبايل صح");
    const btn=pf.querySelector("button");btn.disabled=true;const t0=btn.textContent;btn.textContent="بنبعت...";
    try{
      await DB.requestPlatform({name,phone,subject:g("pf_subject")||null,grade:g("pf_grade")||null,governorate:g("pf_gov")||null,note:g("pf_note")||null});
      pf.outerHTML='<div class="card" style="border-color:var(--ok);text-align:center;padding:26px 16px"><h3 style="margin-bottom:8px">وصلنا طلبك</h3><p class="mini" style="line-height:1.9">هنكلمك على '+esc(phone)+' في أقرب وقت. لو مستعجل، ابعتلنا رسالة على نفس الرقم.</p></div>';
      toast("تم إرسال الطلب");
    }catch(x){btn.disabled=false;btn.textContent=t0;toast("حصلت مشكلة، جرب تاني")}
  };
}

async function route(){
  if(window.DB&&DB.needsLink&&DB.needsLink()){
    const hh=location.hash||"#/";
    if(!/^#\/(start|teacher-signup|teacher-login|login|signup)/.test(hh)) return landingPage();
    const loginish=/^#\/(login|student-login|teacher-login|teacher-signup|start)/.test(hh);
    if(!loginish){
      document.getElementById("app").innerHTML=`<div class="wrap" style="padding:48px 16px"><div class="card" style="text-align:center"><h2 style="margin-bottom:10px">افتح لينك المنصة</h2><p class="mini" style="line-height:1.9">الصفحة دي شغالة على لينك كل مدرس لوحده.<br>افتح اللينك اللي المدرس بعته لك (اللي فيه <b dir="ltr">?t=</b>)، وهتلاقي الكورسات والاسم واللوجو بتاعه.</p><a class="btn" href="#/login" style="margin-top:14px;display:inline-block">دخول بحسابي</a><a class="btn ghost" href="#/start" style="margin-top:10px;display:block">اعمل منصتك انت كمان (مجاني)</a></div></div>`;
      return;
    }
  }
  if(!$app.innerHTML.trim())$app.innerHTML='<div style="display:grid;place-items:center;min-height:70vh;color:var(--mute)">جاري التحميل...</div>';
  const [st,,sok]=await Promise.all([DB.settings(),refreshMe(),DB.sessionOk()]);
  Object.assign(C,BASE,st);applyTheme();
  try{if(!window.__seoDone){window.__seoDone=1;seoHead(await DB.courses().catch(()=>[]))}}catch(e){}
  const h=location.hash.replace(/^#\/?/,"").split("/");const [p,a,b]=h;
  if(me&&!sok){await DB.logout();me=null;toast("اتسجل دخول من جهاز تاني، سجل دخول من جديد");location.hash="#/login";return}
  try{
    if(!p){if(!TPARAM) return landingPage();return home()}
    if(p.split("?")[0]==="courses") return courses();
    if(p.split("?")[0]==="search") return searchPage();
    if(p==="owner") return ownerPage();
    if(p==="notifications") return notifPage();
    if(p==="essay") return essayPage(a);
    if(p==="course") return course(a);
    if(p==="lesson") return lesson(a);
    if(p==="quiz") return quiz(a);
    if(p==="login") return authPage("login");
    if(p==="signup") return authPage("signup");
    if(p==="teacher-login") return teacherLogin();
    if(p==="start") return startPlatform();
    if(p==="teacher-signup"){
      const ci=await DB.catalogInfo();
      if(ci&&ci.has_owner){toast("المنصة دي ليها مدرس بالفعل، سجل دخول");location.hash="#/teacher-login";return}
      return teacherSignup();
    }
    if(p==="me") return mePage();
    if(p==="parent") return parent(a);
    if(p==="plan") return plan();
    if(p==="leaderboard") return XP.leaderboard();
    if(p==="certificate") return XP.certificate(a);
    if(p==="verify") return XP.verify(a);
    if(p==="store") return XP.store();
    if(p==="homework") return XP.homework(a);
    if(p==="start") return startPage();
    if(p==="teacher") return teacher(a,b);
    notFound();
  }catch(e){console.error(e);shell(`<main class="page"><div class="wrap"><div class="err">حصل خطأ، جرب تاني.</div></div></main>`,"")}
}
window.addEventListener("hashchange",route);
function bar(text,onClick,opt){opt=opt||{};
  if(document.getElementById("pbar"))return;
  const d=document.createElement("div");d.id="pbar";
  d.style.cssText="position:fixed;inset-inline:12px;bottom:86px;z-index:60;background:linear-gradient(135deg,#e8c76a,#e8b84a);color:#1a1203;border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;font-weight:700;box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14px";
  d.innerHTML=`<span style="flex:1">${text}</span><button id="pbok" style="background:#1a1203;color:#f3d27a;border:0;border-radius:10px;padding:8px 12px;font-weight:800">${opt.label||"تحديث"}</button><button id="pbx" aria-label="إغلاق" style="background:transparent;border:0;color:#1a1203;font-size:20px;line-height:1">&#215;</button>`;
  document.body.appendChild(d);
  d.querySelector("#pbok").onclick=()=>{d.remove();if(onClick)onClick()};
  d.querySelector("#pbx").onclick=()=>{d.remove();if(opt.dismiss)opt.dismiss()};
}
window.__bar=bar;
let __ip=null;
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();__ip=e;
  if(localStorage.getItem("acad_install")==="1")return;
  bar("ثبّت المنصة على موبايلك وافتحها زي أي تطبيق",async()=>{
    try{__ip.prompt();const r=await __ip.userChoice;if(r&&r.outcome==="accepted")localStorage.setItem("acad_install","1")}catch(e){}
    __ip=null;
  },{label:"تثبيت",dismiss:()=>localStorage.setItem("acad_install","1")});
});
if("serviceWorker" in navigator){
  const hadCtrl=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then(reg=>{
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(!hadCtrl)return;
      if(sessionStorage.getItem("acad_reloaded")==="1")return;
      bar("المنصة اتحدثت، اضغط لإعادة التحميل",()=>{sessionStorage.setItem("acad_reloaded","1");location.reload()},{label:"إعادة تحميل"});
    });
    reg.addEventListener("updatefound",()=>{const w=reg.installing;if(!w)return;
      w.addEventListener("statechange",()=>{if(w.state==="installed"&&navigator.serviceWorker.controller)bar("فيه تحديث جديد للمنصة",()=>location.reload(),{label:"تحديث"});});});
  }).catch(()=>{});
}
})();

