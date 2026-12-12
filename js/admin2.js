// تبويبات الحضور والمتجر والتقارير للمدرس. بتتحمل بعد admin.js.
(function(){
const {esc,toast,fdate,wa,C,DB}=window.APP;const XT=window.XT;const $=id=>document.getElementById(id);
const old=window.AdminTabs;
window.AdminTabs=role=>{
  const base=old(role);const extra=[["attendance","الحضور والغياب"],["store","المتجر"],["bundles","الحزم"],["live","الحصص اللايف"],["parents","أولياء الأمور"],["essays","المقالي"],["reports","التقارير"]];
  const allow={owner:null,assistant:["attendance","store","reports"],moderator:[]}[role];
  const add=allow?extra.filter(t=>allow.includes(t[0])):extra;
  const i=base.findIndex(t=>t[0]==="students");const out=base.slice();out.splice(i<0?out.length:i+1,0,...add);return out;
};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const ST=[["present","حاضر"],["late","متأخر"],["absent","غايب"]];
let attCourse="",attDay="";
XT.attendance=async(arg,cs)=>{
  if(!cs.length)return `<div class="empty-state">أضف كورس الأول.</div>`;
  attCourse=attCourse&&cs.some(c=>c.id===attCourse)?attCourse:cs[0].id;attDay=attDay||today();
  const sheet=await DB.t_attSheet(attCourse,attDay);const sum=await DB.t_attSummary(attCourse);
  return `<div class="card" style="margin-bottom:16px"><div class="row" style="flex-wrap:wrap"><select class="inp" id="ac" style="width:auto">${cs.map(c=>`<option value="${c.id}" ${c.id===attCourse?"selected":""}>${esc(c.title)}</option>`).join("")}</select><input class="inp" type="date" id="ad" value="${attDay}" style="width:auto"><span class="mini">الطلاب المشتركين في الكورس بس بيظهروا</span></div></div>
  <form id="af2" class="card"><h3 style="margin-bottom:10px">كشف يوم ${esc(attDay)}</h3>${sheet.length?`<div class="scroll-x"><table class="t"><tr><th>الطالب</th><th>الحالة</th><th>ملاحظة</th></tr>${sheet.map(s=>`<tr data-sid="${s.student_id}"><td>${esc(s.name)}</td><td>${ST.map(x=>`<label style="margin-inline-end:10px"><input type="radio" name="st-${s.student_id}" value="${x[0]}" ${s.status===x[0]?"checked":""}> ${x[1]}</label>`).join("")}</td><td><input class="inp" data-note value="${esc(s.note||"")}" maxlength="120"></td></tr>`).join("")}</table></div><div class="row" style="margin-top:12px"><button type="button" class="btn sm ghost" id="allp">الكل حاضر</button><button class="btn sm">حفظ الكشف</button></div>`:`<div class="empty-state">مفيش طلاب مشتركين في الكورس ده.</div>`}</form>
  <h3 style="margin:18px 0 8px">ملخص الحضور للكورس</h3>${sum.length?`<div class="scroll-x"><table class="t"><tr><th>الطالب</th><th>حضر</th><th>اتأخر</th><th>غاب</th></tr>${sum.map(x=>`<tr><td>${esc(x.name)}</td><td>${x.present}</td><td>${x.late}</td><td>${x.absent}</td></tr>`).join("")}</table></div>`:`<div class="empty-state">لسه مفيش حضور مسجل.</div>`}`;
};
const prodForm=p=>`<form id="pf2" class="card" style="margin-bottom:16px"><h3>${p.id?"تعديل منتج":"منتج جديد"}</h3><label class="f">الاسم</label><input class="inp" id="pn" value="${esc(p.title||"")}" required><label class="f">الوصف</label><textarea class="inp" id="pd">${esc(p.descr||"")}</textarea><label class="f">السعر (نص حر)</label><input class="inp" id="pp" value="${esc(p.price||"")}" placeholder="150 جنيه"><label class="f">صورة المنتج</label><div class="row"><button type="button" class="btn sm ghost" id="ppick">ارفع صورة من جهازك</button><button type="button" class="btn sm ghost" id="pdel">امسح الصورة</button></div><input type="hidden" id="pi" value="${esc(p.image||"")}"><div id="pprev" style="margin-top:10px">${p.image?`<img src="${esc(p.image)}" alt="" style="width:100%;max-width:320px;border-radius:12px">`:""}</div><label class="f"><input type="checkbox" id="pa" ${p.active===false?"":"checked"}> ظاهر في المتجر</label><div class="row" style="margin-top:10px"><button class="btn sm">حفظ</button>${p.id?`<a class="btn sm ghost" href="#/teacher/store">إلغاء</a>`:""}</div></form>`;
const OST={new:"جديد",confirmed:"تم التأكيد",delivered:"تم التسليم",cancelled:"ملغي"};
XT.store=async(arg)=>{
  const ps=await DB.products();const os=await DB.t_orders();const edit=arg?ps.find(p=>p.id===arg):null;
  return `<div class="card" style="margin-bottom:16px"><p class="mini">المتجر طلبات يدوية: الطالب يطلب، وانت بتتواصل معاه على الموبايل وتتفقوا على الدفع والتسليم. مفيش دفع أونلاين.</p></div>${prodForm(edit||{})}
  <h3 style="margin-bottom:8px">المنتجات (${ps.length})</h3>${ps.map(p=>`<div class="q-item"><div class="row"><b>${esc(p.title)}</b><span class="mini">${esc(p.price||"")}</span>${p.active===false?`<span class="pill bad">مخفي</span>`:""}<span class="sp"></span><a class="btn sm ghost" href="#/teacher/store/${p.id}">تعديل</a><button class="btn sm red" data-dp="${p.id}">حذف</button></div></div>`).join("")||`<div class="empty-state">مفيش منتجات.</div>`}
  <h3 style="margin:18px 0 8px">الطلبات (${os.length})</h3>${os.map(o=>`<div class="q-item"><div class="row" style="flex-wrap:wrap"><b>${esc(o.product||"")}</b><span>${esc(o.student||"")}</span><span class="mini" dir="ltr">${esc(o.phone||"")}</span><span class="pill">${OST[o.status]||o.status}</span><span class="sp"></span><select class="inp" data-os="${o.id}" style="width:auto">${Object.keys(OST).map(k=>`<option value="${k}" ${k===o.status?"selected":""}>${OST[k]}</option>`).join("")}</select>${o.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(o.phone.replace(/^0/,"20"),"بخصوص طلبك: "+(o.product||""))}">واتساب</a>`:""}</div>${o.address?`<p class="mini" style="margin-top:6px">العنوان: ${esc(o.address)}</p>`:""}${o.note?`<p class="mini">${esc(o.note)}</p>`:""}</div>`).join("")||`<div class="empty-state">مفيش طلبات.</div>`}`;
};

XT.revCSV=async()=>{
  try{
    const ps=await DB.t_payments();
    if(!ps.length){toast("مفيش مدفوعات تتصدر");return}
    const q=v=>`"${String(v==null?"":v).replace(/"/g,'""')}"`;
    const st={pending:"معلق",approved:"مقبول",rejected:"مرفوض"};
    const rows=[["التاريخ","الطالب","الموبايل","الكورس","المبلغ (جنيه)","الحالة","المرجع","ملاحظة"]];
    for(const x of ps) rows.push([x.at?new Date(+x.at).toISOString().slice(0,10):"",x.student,x.phone,x.course,x.amount,st[x.status]||x.status,x.reference,x.note]);
    const total=ps.filter(x=>x.status==="approved").reduce((t,x)=>t+Number(x.amount||0),0);
    rows.push([]);rows.push(["الإجمالي المحصل","","","",total,"","",""]);
    const csv="\ufeff"+rows.map(r=>r.map(q).join(",")).join("\r\n");
    const u=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=u;a.download="revenue.csv";a.click();URL.revokeObjectURL(u);
    toast("اتنزل ملف الإيرادات ("+ps.length+" عملية)");
  }catch(e){toast("مش قادر أصدّر: "+(e.message||e))}
};

let PARENTS=[];
XT.parentsCSV=()=>{
  if(!PARENTS.length){toast("مفيش طلاب");return}
  const q=v=>`"${String(v==null?"":v).replace(/"/g,'""')}"`;
  const rows=[["الاسم","الموبايل","موبايل ولي الأمر","دروس آخر ٧ أيام","كويزات آخر ٧ أيام","متوسط الدرجات %","حضور ٧ أيام","غياب ٧ أيام","دروس خلصها","إجمالي دروس الكورسات","لينك ولي الأمر"]];
  for(const s of PARENTS) rows.push([s.name,s.phone,s.parent_phone,s.lessons7,s.quizzes7,s.avg7,s.present7,s.absent7,s.done_total,s.lessons_total,location.origin+location.pathname+"?t="+encodeURIComponent(DB.tenantSlug()||"")+"#/parent/"+s.token]);
  const csv="\ufeff"+rows.map(r=>r.map(q).join(",")).join("\r\n");
  const u=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=u;a.download="parent-reports.csv";a.click();URL.revokeObjectURL(u);
  toast("اتنزل تقرير أولياء الأمور ("+PARENTS.length+" طالب)");
};
XT.essays=async()=>{
  const es=await DB.t_essays();
  const pend=es.filter(x=>!x.graded);
  return `<div class="row" style="margin-bottom:12px"><h3 style="margin:0">إجابات مقالية (${es.length})</h3><span class="sp"></span><span class="pill ${pend.length?"bad":"ok"}">${pend.length} محتاجة تصحيح</span></div>
  ${es.map(x=>`<div class="q-item" style="margin-bottom:12px"><div class="row" style="flex-wrap:wrap"><b style="flex:1">${esc(x.student||"")}</b><span class="mini">${esc(x.quiz||"")}</span>${x.graded?`<span class="pill ok">${x.score}/${x.total}</span>`:`<span class="pill bad">محتاج تصحيح</span>`}</div>
   ${(x.answers||[]).map((a,i)=>`<div style="margin-top:8px"><p class="mini"><b>${i+1}. ${esc(((x.questions||[])[i]||{}).q||"")}</b></p><div class="card" style="background:var(--surface2);margin-top:4px;white-space:pre-wrap">${esc(a||"")}</div></div>`).join("")}
   <div class="row" style="margin-top:10px;gap:8px;flex-wrap:wrap"><input class="inp" data-sc="${x.id}" inputmode="numeric" placeholder="الدرجة من ${x.total}" value="${x.graded?x.score:""}" style="max-width:120px"><input class="inp sp" data-cm="${x.id}" placeholder="تعليق للطالب" value="${esc(x.comment||"")}"><button class="btn sm" data-gr="${x.id}">${x.graded?"تعديل الدرجة":"حفظ الدرجة"}</button></div></div>`).join("")||`<div class="empty-state">مفيش إجابات مقالية لسه.</div>`}`;
};

XT.parents=async()=>{
  PARENTS=await DB.t_parentReports();
  const need=PARENTS.filter(s=>((s.lessons7||0)+(s.quizzes7||0))===0);
  const absent=PARENTS.filter(s=>(s.absent7||0)>0);
  const link=s=>location.origin+location.pathname+"?t="+encodeURIComponent(DB.tenantSlug()||"")+"#/parent/"+s.token;
  const msg=s=>`تقرير ${s.name} الأسبوعي على ${C.BRAND}: خلص ${s.lessons7||0} درس، وعمل ${s.quizzes7||0} كويز بمتوسط ${s.quizzes7?(s.avg7||0)+"%":"-"}. حضور ${s.present7||0} وغياب ${s.absent7||0}. تقرير المتابعة الكامل: ${link(s)}`;
  return `<div class="row" style="margin-bottom:12px"><h3 style="margin:0">أولياء الأمور (${PARENTS.length} طالب)</h3><span class="sp"></span><button class="btn sm ghost" onclick="XT.parentsCSV()">تصدير CSV</button></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px"><div class="card stat" style="padding:12px 6px"><b style="font-size:26px">${PARENTS.length}</b><span style="font-size:12px">طلاب</span></div><div class="card stat" style="padding:12px 6px"><b style="font-size:26px">${need.length}</b><span style="font-size:12px">مفتحوش حاجة</span></div><div class="card stat" style="padding:12px 6px"><b style="font-size:26px">${absent.length}</b><span style="font-size:12px">عندهم غياب</span></div></div>
  <div class="scroll-x" style="margin-top:14px"><table class="t"><tr><th>الطالب</th><th>آخر ٧ أيام</th><th>الحضور</th><th>التقدم</th><th>ولي الأمر</th></tr>
  ${PARENTS.map(s=>`<tr><td><b>${esc(s.name||"")}</b><br><span class="mini" dir="ltr">${esc(s.phone||"")}</span></td>
    <td>${s.lessons7||0} درس · ${s.quizzes7||0} كويز${s.quizzes7?` · ${s.avg7}%`:""}</td>
    <td>${s.present7||0} حاضر${s.absent7?` · <span style="color:var(--bad)">${s.absent7} غايب</span>`:""}</td>
    <td>${s.done_total||0} من ${s.lessons_total||0}</td>
    <td><div class="row" style="gap:6px;flex-wrap:wrap">${s.parent_phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(String(s.parent_phone).replace(/^0/,"20"),msg(s))}">واتساب</a>`:`<span class="mini">مفيش رقم</span>`}<button class="btn sm ghost" data-cp="${esc(s.token)}">نسخ اللينك</button></div></td></tr>`).join("")||`<tr><td colspan="5" class="empty-state">مفيش طلاب لسه.</td></tr>`}</table></div>
  <p class="mini" style="margin-top:12px">الرسالة بتتبعت من رقم المدرس على واتساب ولي الأمر وفيها ملخص الأسبوع ولينك التقرير الكامل. مفيش إرسال تلقائي — المدرس بيراجع ويبعت.</p>`;
};

XT.live=async(arg,cs)=>{
  const ls=await DB.t_live();
  const now=Date.now();
  return `<div class="card"><h3>حصة لايف جديدة</h3>
  <p class="mini">حدد الميعاد وحط لينك الحصة (Zoom أو Google Meet أو بث يوتيوب). الطالب المشترك بيشوفها في صفحة الكورس.</p>
  <form id="lf2">
   <label class="f">الكورس</label><select class="inp" id="lc"><option value="">كل الكورسات</option>${cs.map(c=>`<option value="${c.id}">${esc(c.title)}</option>`).join("")}</select>
   <label class="f">عنوان الحصة</label><input class="inp" id="lt2" placeholder="مراجعة الوحدة الأولى" required>
   <label class="f">الميعاد</label><input class="inp" id="ls2" type="datetime-local" required>
   <label class="f">المدة (دقيقة)</label><input class="inp" id="lm" inputmode="numeric" value="60">
   <label class="f">لينك الحصة</label><input class="inp" id="lu" dir="ltr" placeholder="https://meet.google.com/...">
   <button class="btn sm" style="margin-top:12px">حفظ الحصة</button>
  </form></div>
  <h3 style="margin:18px 0 8px">الحصص (${ls.length})</h3>
  ${ls.map(l=>`<div class="q-item"><div class="row" style="flex-wrap:wrap"><b style="flex:1">${esc(l.title)}</b><span class="pill ${(+l.starts_at>now)?"gold":"bad"}">${new Date(+l.starts_at).toLocaleString("ar-EG-u-nu-latn",{dateStyle:"short",timeStyle:"short"})}</span><span class="sp"></span>${l.url?`<a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(l.url)}">اللينك</a>`:""}<button class="btn sm red" data-dl2="${l.id}">حذف</button></div><p class="mini" style="margin-top:4px">${esc(l.course||"كل الكورسات")} - ${l.minutes} دقيقة</p></div>`).join("")||`<div class="empty-state">مفيش حصص لسه.</div>`}`;
};

XT.bundles=async(arg,cs)=>{
  const bs=await DB.t_bundles();
  const ed=arg?bs.find(b=>b.id===arg):null;
  const sel=ed?(ed.course_ids||[]):[];
  return `<div class="card"><h3>${ed?"تعديل حزمة":"حزمة جديدة"}</h3>
  <p class="mini">الحزمة = أكتر من كورس بسعر واحد. الطالب يدفع مرة واحدة وتتفتح له الكورسات كلها.</p>
  <form id="bf">
   <label class="f">اسم الحزمة</label><input class="inp" id="bt" value="${esc(ed?ed.title:"")}" required>
   <label class="f">وصف قصير (اختياري)</label><input class="inp" id="bd" value="${esc(ed?ed.descr:"")}">
   <label class="f">السعر (جنيه)</label><input class="inp" id="bp" inputmode="numeric" value="${esc(ed?ed.price:"")}">
   <label class="f">الكورسات اللي في الحزمة</label>
   <div class="card" style="background:var(--surface2)">${cs.map(c=>`<label class="row" style="padding:6px 0"><input type="checkbox" class="bc" value="${c.id}" ${sel.includes(c.id)?"checked":""}> <span>${esc(c.title)}</span></label>`).join("")||`<p class="mini">ضيف كورس الأول.</p>`}</div>
   <div class="row" style="margin-top:12px"><button class="btn sm">${ed?"حفظ التعديل":"إنشاء الحزمة"}</button>${ed?`<a class="btn sm ghost" href="#/teacher/bundles">إلغاء</a>`:""}</div>
  </form></div>
  <h3 style="margin:18px 0 8px">الحزم (${bs.length})</h3>
  ${bs.map(b=>`<div class="q-item"><div class="row" style="flex-wrap:wrap"><b>${esc(b.title)}</b><span class="mini">${(b.courses||[]).length} كورس</span><span class="pill gold">${esc(b.price||"")} جنيه</span><span class="sp"></span><a class="btn sm ghost" href="#/teacher/bundles/${b.id}">تعديل</a><button class="btn sm red" data-db="${b.id}">حذف</button></div><p class="mini" style="margin-top:4px">${(b.courses||[]).map(c=>esc(c.title)).join(" + ")||"مفيش كورسات"}</p></div>`).join("")||`<div class="empty-state">مفيش حزم لسه.</div>`}`;
};

XT.reports=async()=>{
  const a=await DB.t_analytics();
  let rv={total:0,month:0,pending:0,count:0,monthly:[],courses:[],expiring:[]};
  try{rv=await DB.t_revenue()}catch(e){}
  const money=v=>Number(v||0).toLocaleString("ar-EG-u-nu-latn");
  const revBlock=`<div class="row" style="margin:6px 0 8px"><h3 style="margin:0">الإيرادات</h3><span class="sp"></span><button class="btn sm ghost" onclick="XT.revCSV()">تصدير CSV</button></div>
  <div class="grid g3"><div class="card stat"><b>${money(rv.total)}</b><span>إجمالي المحصل (جنيه)</span></div><div class="card stat"><b>${money(rv.month)}</b><span>الشهر ده</span></div><div class="card stat"><b>${money(rv.pending)}</b><span>معلق (لسه ما اتأكدش)</span></div></div>
  ${(rv.courses||[]).length?`<div class="card" style="margin-top:12px"><h3>إيراد كل كورس</h3>${rv.courses.map(c=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(c.title)}</span><span class="mini">${c.n} دفع</span><b>${money(c.v)}</b></div>`).join("")}</div>`:""}
  ${(rv.monthly||[]).length?`<div class="card" style="margin-top:12px"><h3>كل شهر</h3>${rv.monthly.map(m=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1" dir="ltr">${esc(m.m)}</span><b>${money(m.v)}</b></div>`).join("")}</div>`:""}
  ${(rv.expiring||[]).length?`<div class="card" style="margin-top:16px;border-color:var(--bad)"><h3>اشتراكات بتنتهي خلال 7 أيام (${rv.expiring.length})</h3>${rv.expiring.map(x=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line);gap:6px"><b style="flex:1">${esc(x.student)}</b><span class="mini">${esc(x.course)}</span><span class="pill bad">${fdate(x.until)}</span>${x.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(intl(x.phone),"اشتراكك في "+(x.course||"")+" قرب يخلص، تحب نجدد؟")}">تذكير</a>`:""}</div>`).join("")}</div>`:`<div class="card" style="margin-top:16px"><h3>اشتراكات بتنتهي خلال 7 أيام</h3><p class="mini" style="margin-top:6px">مفيش اشتراكات قربت تخلص.</p></div>`}`;
  const suplog=await DB.staffSupportLog();
  const supCard=suplog.length?`<div class="card" style="margin-top:16px;border-color:var(--gold)"><h3>دخول الدعم لمنصتك</h3><p class="mini" style="margin:4px 0 8px">كل مرة حد من فريق المنصة الأم يدخل منصتك كدعم بتتسجل هنا.</p>${suplog.slice(0,10).map(x=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(x.who||"")}</span><span class="mini">${fdate(x.at)}</span>${x.ended?"":`<span class="pill gold">مفتوح</span>`}</div>`).join("")}</div>`:"";
  const flags=await DB.staffQuizFlags();
  const bar=(v,m)=>`<div style="background:#ffffff14;border-radius:8px;height:10px;min-width:80px;flex:1"><div style="width:${m?Math.round(100*v/m):0}%;height:100%;border-radius:8px;background:var(--gold,#e8b84a)"></div></div>`;
  const mx=Math.max(1,...(a.courses||[]).map(c=>+c.enrolled));
  return `${revBlock}${supCard}<div class="grid g3" style="margin-top:12px"><div class="card stat"><b>${a.students}</b><span>إجمالي الطلاب</span></div><div class="card stat"><b>${a.new_7d}</b><span>جدد آخر 7 أيام</span></div><div class="card stat"><b>${a.active_7d}</b><span>نشطين آخر 7 أيام</span></div></div>
  <div class="grid g3" style="margin-top:12px"><div class="card stat"><b>${a.pending_payments}</b><span>طلبات دفع معلقة</span></div><div class="card stat"><b>${a.new_orders}</b><span>طلبات متجر جديدة</span></div><div class="card stat"><b>${(a.courses||[]).length}</b><span>كورسات</span></div></div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">المشتركين في كل كورس</h3>${(a.courses||[]).map(c=>`<div class="row" style="margin:8px 0"><span style="min-width:150px">${esc(c.title)}</span>${bar(+c.enrolled,mx)}<b>${c.enrolled}</b><span class="mini">${c.lessons} درس</span></div>`).join("")||`<div class="empty-state">لسه مفيش كورسات.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">أكتر الدروس مشاهدة</h3>${(a.lessons||[]).map(l=>`<div class="row" style="margin:6px 0"><span style="flex:1">${esc(l.title)} <span class="mini">(${esc(l.course)})</span></span><span class="pill">${l.views} مشاهدة</span><span class="pill ok">${l.done} خلصوه</span></div>`).join("")||`<div class="empty-state">لسه مفيش بيانات.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">متوسط الكويزات</h3>${(a.quizzes||[]).map(z=>`<div class="row" style="margin:6px 0"><span style="flex:1">${esc(z.title)}</span><span class="mini">${z.attempts} محاولة</span>${bar(+z.avg,100)}<b>${z.avg}%</b></div>`).join("")||`<div class="empty-state">لسه مفيش محاولات.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">طلاب محتاجين متابعة (مشتركين ومبقاش لهم نشاط 14 يوم)</h3>${(a.at_risk||[]).map(s=>`<div class="row" style="margin:6px 0"><b>${esc(s.name)}</b><span class="mini" dir="ltr">${esc(s.phone||"")}</span><span class="mini">${s.last?"آخر نشاط "+fdate(s.last):"مدخلش خالص"}</span><span class="sp"></span>${s.phone?`<a class="btn sm dark" target="_blank" rel="noopener" href="${wa(String(s.phone).replace(/^0/,"20"),"أهلاً "+s.name+"، معاك "+C.TEACHER_NAME+". واحشنا، تحب نساعدك في حاجة؟")}">واتساب</a>`:""}</div>`).join("")||`<div class="empty-state">ممتاز: مفيش حد متأخر.</div>`}</div>
  <div class="card" style="margin-top:16px"><h3 style="margin-bottom:10px">الأوائل</h3>${(a.top||[]).map((s,i)=>`<div class="row" style="margin:6px 0"><span>${i+1}.</span><b style="flex:1">${esc(s.name)}</b><span class="pill gold">${Math.round(s.points)} نقطة</span></div>`).join("")||`<div class="empty-state">لسه مفيش بيانات.</div>`}</div>${flags.length?`<div class="card" style="margin-top:16px;border-color:var(--bad)"><h3 style="margin-bottom:10px">كويزات فيها خروج من الصفحة (${flags.length})</h3><p class="mini" style="margin-bottom:8px">النظام بيسجل كل مرة الطالب يخرج من صفحة الكويز أو يبدّل تبويب.</p>${flags.slice(0,20).map(f=>`<div class="row" style="margin:6px 0"><b style="flex:1">${esc(f.student)}</b><span class="mini">${esc(f.quiz)}</span><span class="pill bad">${f.away} خروج</span>${f.total?`<span class="mini">${f.score}/${f.total}</span>`:""}</div>`).join("")}</div>`:""}`;
};
const prevWire=XT.wire;
XT.wire=(tab,arg,cs)=>{
  if(prevWire)prevWire(tab,arg,cs);const go=()=>window.APP.route();
  if(tab==="attendance"){
    const rr=()=>{attCourse=$("ac").value;attDay=$("ad").value||today();go()};$("ac").onchange=rr;$("ad").onchange=rr;
    const ap=$("allp");if(ap)ap.onclick=()=>document.querySelectorAll('#af2 input[value="present"]').forEach(i=>i.checked=true);
    const f=$("af2");if(f)f.onsubmit=async e=>{e.preventDefault();const marks=[];document.querySelectorAll("#af2 tr[data-sid]").forEach(tr=>{const sel=tr.querySelector("input[type=radio]:checked");if(sel)marks.push({student_id:tr.dataset.sid,status:sel.value,note:tr.querySelector("[data-note]").value})});
      if(!marks.length){toast("اختار حالة لطالب واحد على الأقل");return}try{const n=await DB.t_markAtt(attCourse,attDay,marks);toast("تم حفظ "+n+" طالب");go()}catch(x){toast(String(x))}};
  }
  if(tab==="essays"){
    document.querySelectorAll("[data-gr]").forEach(b=>b.onclick=async()=>{const id=b.dataset.gr;
      const sc=document.querySelector(`[data-sc="${id}"]`).value, cm=document.querySelector(`[data-cm="${id}"]`).value;
      try{await DB.t_gradeEssay(id,[],+sc||0,cm);toast("اتحفظت الدرجة");go()}catch(x){toast(String(x))}});
  }
  if(tab==="parents"){
    document.querySelectorAll("[data-cp]").forEach(b=>b.onclick=()=>{const u=location.origin+location.pathname+"?t="+encodeURIComponent(DB.tenantSlug()||"")+"#/parent/"+b.dataset.cp;try{navigator.clipboard.writeText(u)}catch(e){}toast("اتنسخ لينك ولي الأمر")});
  }
  if(tab==="live"){
    const lf=$("lf2"); if(lf) lf.onsubmit=async e=>{e.preventDefault();
      try{const dt=new Date($("ls2").value);await DB.t_saveLive({course_id:$("lc").value||"",title:$("lt2").value,starts_at:dt.toISOString(),minutes:+$("lm").value||60,url:$("lu").value});toast("اتحفظت الحصة");go()}catch(x){toast(String(x))}};
    document.querySelectorAll("[data-dl2]").forEach(b=>b.onclick=async()=>{if(confirm("حذف الحصة؟")){try{await DB.t_delLive(b.dataset.dl2);toast("اتحذفت");go()}catch(x){toast(String(x))}}});
  }
  if(tab==="bundles"){
    const bf=$("bf"); if(bf) bf.onsubmit=async e=>{e.preventDefault();
      const ids=[...document.querySelectorAll(".bc:checked")].map(x=>x.value);
      if(!ids.length){toast("اختار كورس واحد على الأقل");return}
      try{await DB.t_saveBundle({id:arg||undefined,title:$("bt").value,descr:$("bd").value,price:$("bp").value,course_ids:ids,active:true});toast("تم حفظ الحزمة");location.hash="#/teacher/bundles";go()}catch(x){toast(String(x))}};
    document.querySelectorAll("[data-db]").forEach(b=>b.onclick=async()=>{if(confirm("حذف الحزمة؟")){try{await DB.t_delBundle(b.dataset.db);toast("تم الحذف");go()}catch(x){toast(String(x))}}});
  }
  if(tab==="store"){
    const ppick=$("ppick");if(ppick)ppick.onclick=async()=>{try{const u=await window.XT.pickImageFor({w:1000,h:1000,type:"image/jpeg",title:"صورة المنتج"},"product");$("pi").value=u;$("pprev").innerHTML=`<img src="${esc(u)}" alt="" style="width:100%;max-width:320px;border-radius:12px">`;toast("الصورة اترفعت، اضغط حفظ")}catch(x){if(String(x)!=="اتلغى")toast(String(x))}};
    const pdel=$("pdel");if(pdel)pdel.onclick=()=>{$("pi").value="";$("pprev").innerHTML=""};
    const f=$("pf2");if(f)f.onsubmit=async e=>{e.preventDefault();try{await DB.t_saveProduct({id:arg||undefined,title:$("pn").value,descr:$("pd").value,price:$("pp").value,image:$("pi").value,active:$("pa").checked});toast("تم الحفظ");location.hash="#/teacher/store";go()}catch(x){toast(String(x))}};
    document.querySelectorAll("[data-dp]").forEach(b=>b.onclick=async()=>{if(confirm("حذف المنتج؟")){try{await DB.t_delProduct(b.dataset.dp);toast("تم الحذف");go()}catch(x){toast(String(x))}}});
    document.querySelectorAll("[data-os]").forEach(s=>s.onchange=async()=>{try{await DB.t_setOrder(s.dataset.os,s.value);toast("تم التحديث");go()}catch(x){toast(String(x))}});
  }
};
window.APP.start();
})();
