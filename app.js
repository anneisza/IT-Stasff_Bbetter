/* =====================================================
   app.js – logika aplikasi IT Support (data tiket, navigasi,
   daftar, detail, modal). Data contoh ada di bagian paling atas.
   ===================================================== */
const STAFF = ["Dian Sastro","Sinta","Budi"];
const ME = "Anne";
const $ = s => document.querySelector(s);
const esc = t => String(t).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const now = () => { const d = new Date(), p = n => String(n).padStart(2,"0"); return `2026-12-09 ${p(d.getHours())}:${p(d.getMinutes())}`; };
const bucket = d => d<=2 ? "New" : d<=5 ? "Normal" : "Aged";
const ST = {assigned:["Assigned","--st-assigned"],inprogress:["In Progress","--st-progress"],resolved:["Resolved","--st-resolved"],done:["Done","--st-done"]};
const CAT = {NI:"Network & Infrastructure",AA:"Account & Access",HW:"Hardware",SI:"Systems & Applications"};

/* ---------- Data tiket (id, pelapor, keluhan, status, marker, umur hari, tanggal, belum dibaca) ---------- */
const ROWS = [
 ["NI-12","Andi","Wi-Fi ruang dosen lantai 2 tidak bisa terhubung","inprogress","Edited",2,"9 Des",1],
 ["AA-07","Surya","Tidak bisa login akun kampus","assigned","Transferred from",4,"9 Des",1],
 ["HW-03","Dono","Komputer mati","inprogress","Returned",8,"8 Des"],
 ["SI-21","Kasino","Aplikasi akademik error saat input nilai","assigned","Transferred to",8,"8 Des"],
 ["NI-09","Indro","Internet lambat di lab komputer","assigned","-",8,"8 Des"],
 ["NI-15","Ruri","LAN ruang kelas B terputus","assigned","-",8,"8 Des"],
 ["AA-03","Wafa","Akun terkunci setelah salah sandi","assigned","-",8,"8 Des"],
 ["HW-04","Celi","Wi-Fi ruang dosen lantai 1 tidak bisa terhubung","assigned","-",8,"8 Des"],
 ["HW-05","Paramitha","Wi-Fi ruang dosen lantai 2 tidak bisa terhubung","assigned","-",8,"8 Des"],
 ["HW-06","Siwa","Wi-Fi ruang dosen lantai 3 tidak bisa terhubung","assigned","-",8,"8 Des"],
 ["NI-16","Bayu","LAN ruang kelas E terputus","assigned","-",9,"7 Des"],
 ["HW-07","Siwa","Wi-Fi ruang dosen lantai 2 tidak bisa terhubung","resolved","-",8,"8 Des"],
 ["AA-04","Tika","Lupa kata sandi email kampus","assigned","-",9,"7 Des"],
 ["SI-22","Joko","Data mahasiswa tidak tampil di portal","assigned","-",9,"7 Des"],
 ["HW-08","Fani","Proyektor ruang 3 tidak menyala","assigned","-",9,"7 Des"],
 ["NI-17","Gita","VPN kampus tidak bisa tersambung","inprogress","-",9,"7 Des"],
 ["HW-09","Hadi","Printer ruang tata usaha macet","inprogress","-",9,"7 Des"],
 ["AA-05","Lina","Permintaan akun baru dosen","done","-",10,"6 Des"],
 ["SI-23","Maman","Jadwal kuliah tidak sinkron","done","-",10,"6 Des"],
 ["NI-18","Opik","Hotspot perpustakaan lambat","done","-",10,"6 Des"],
 ["HW-10","Putri","Keyboard lab 2 rusak","resolved","-",10,"6 Des"],
 ["AA-06","Reza","Email kampus tidak bisa mengirim","resolved","-",10,"6 Des"],
 ["SI-24","Sari","Login SIAKAD ditolak","assigned","-",11,"5 Des"],
 ["NI-19","Tono","Switch gedung B mati","inprogress","-",11,"5 Des"]];
/* [umur hari, tanggal] – supaya setiap status punya tiket New, Normal, dan Aged */
const ADJ = {"NI-09":[1,"9 Des"],"NI-15":[3,"9 Des"],"HW-09":[4,"9 Des"],"NI-17":[5,"8 Des"],"HW-07":[2,"9 Des"],"HW-10":[4,"8 Des"],"AA-05":[1,"9 Des"],"SI-23":[3,"8 Des"]};
const mkTickets = () => ROWS.map(r => ({id:r[0],reporter:r[1],complaint:r[2],status:r[3],marker:r[4],days:(ADJ[r[0]]||[r[5],r[6]])[0],date:(ADJ[r[0]]||[r[5],r[6]])[1],unread:!!r[7],
  category:CAT[r[0].slice(0,2)],view:"ok",solution:"",from:"",to:"",returned:false,banner:"",toast:"",long:false}));
let T = mkTickets();

const base = () => [
  {t:"2026-12-07 10:00", m:"Router lantai 2 dicek, kabel LAN lepas dari port PoE switch", a:"foto_router_lt2.jpg"},
  {t:"2026-12-08 14:30", m:"Kabel dipasang ulang, menunggu uji koneksi"}];
const SOL = "Menyambungkan kembali kabel LAN ke switch PoE dan memverifikasi konektivitas Wi-Fi di ruang dosen lantai 2.";
const longHist = () => [...base(),
  {t:"2026-12-08 16:15", m:"Pelapor dihubungi untuk konfirmasi kondisi koneksi."},
  {t:"2026-12-08 17:00", m:"Koneksi Wi-Fi diuji kembali dari ruang dosen lantai 2.", a:"hasil_uji.pdf"},
  {t:"2026-12-09 08:30", m:"Sinyal access point diperiksa pada beberapa titik ruangan."},
  ...Array.from({length:7},(_,i)=>({t:`2026-12-0${i<4?8:9} ${9+i}:45`, m:`Pemantauan stabilitas koneksi, pengecekan ke-${i+1}.`}))
].sort((a,b)=>a.t.localeCompare(b.t));

/* Isi riwayat tiket lain saat pertama dibuka */
function ensure(t){
  if(t.hist) return;
  const ni = t.id==="NI-12", sol = ni ? SOL : "Masalah ditangani dan sudah diverifikasi oleh staf IT.";
  const gen = [{t:"2026-12-08 09:30",m:"Tiket diterima dan diperiksa oleh staf IT"},{t:"2026-12-08 13:00",m:"Penanganan awal dilakukan, menunggu verifikasi"}];
  t.hist = t.status==="assigned" ? [] : (ni ? base() : gen);
  if(t.marker==="Transferred from"){ t.from="Sinta"; t.banner="This ticket has been transferred to you from Sinta. You can now continue working on it."; t.hist.push({t:"2026-12-09 08:00",m:`Ticket transferred from Sinta to ${ME}`}); }
  if(t.marker==="Transferred to"){ t.to="Dian Sastro"; t.hist.push({t:"2026-12-09 08:00",m:`Ticket transferred from ${ME} to Dian Sastro`}); }
  if(t.marker==="Returned"){ t.returned=true; t.hist.push({t:"2026-12-08 16:30",m:"Ticket marked as Resolved"},{t:"2026-12-09 09:00",m:"Ticket returned for further resolution"}); }
  if(t.status==="resolved"){ t.solution=sol; t.hist.push({t:"2026-12-08 16:30",m:sol}); }
  if(t.status==="done"){ t.solution=sol; t.hist.push({t:"2026-12-08 16:30",m:"Ticket marked as Resolved"},{t:"2026-12-09 16:00",m:"Ticket confirmed by client and marked as Done"}); }
}

/* Skenario demo untuk halaman detail (memakai tiket NI-12) */
const SCN = {
  assigned:   {label:"Assigned (belum ada progres)", s:{status:"assigned",marker:"-",hist:[]}},
  inprogress: {label:"In Progress", s:{status:"inprogress",marker:"Edited",hist:base()}},
  long:       {label:"In Progress (riwayat panjang)", s:{status:"inprogress",marker:"Edited",hist:longHist(),days:5,long:true}},
  from:       {label:"Transferred from (diterima dari Sinta)", s:{status:"assigned",marker:"Transferred from",from:"Sinta",banner:"This ticket has been transferred to you from Sinta. You can now continue working on it.",
                hist:[...base(),{t:"2026-12-08 14:45",m:`Ticket transferred from Sinta to ${ME}`}]}},
  to:         {label:"Transferred to (view only)", s:{status:"inprogress",marker:"Transferred to",to:"Dian Sastro",
                hist:[...base(),{t:"2026-12-08 14:50",m:`Ticket transferred from ${ME} to Dian Sastro`}]}},
  resolved:   {label:"Resolved (menunggu CS)", s:{status:"resolved",marker:"Edited",solution:SOL,hist:[...base(),{t:"2026-12-08 16:30",m:SOL}]}},
  done:       {label:"Done", s:{status:"done",marker:"Edited",solution:SOL,
                hist:[...base(),{t:"2026-12-08 16:30",m:"Ticket marked as Resolved"},{t:"2026-12-09 16:00",m:"Ticket confirmed by client and marked as Done"}]}},
  returned:   {label:"Returned (dikembalikan CS)", s:{status:"inprogress",marker:"Returned",returned:true,
                hist:[...base(),{t:"2026-12-08 16:30",m:"Ticket marked as Resolved"},{t:"2026-12-09 16:00",m:"Ticket returned for further resolution"}]}},
  dloading:   {label:"Detail: loading", s:{view:"loading",status:"inprogress",hist:base()}},
  derror:     {label:"Detail: loading gagal", s:{view:"error",status:"inprogress",hist:base()}}
};
const LSCN = {
  list:{label:"Daftar tiket (normal)"}, empty:{label:"Daftar: belum ada tiket"}, noresult:{label:"Daftar: pencarian tanpa hasil"},
  searcherr:{label:"Daftar: pencarian gagal"}, lloading:{label:"Daftar: loading"}, lerror:{label:"Daftar: loading gagal"}, notifs:{label:"Halaman notifikasi"}};
$("#scn").innerHTML = `<optgroup label="Daftar tiket">${Object.entries(LSCN).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join("")}</optgroup>
  <optgroup label="Detail tiket">${Object.entries(SCN).map(([k,v])=>`<option value="${k}">${v.label}</option>`).join("")}</optgroup>`;

/* ---------- State & navigasi ---------- */
let V = "list", S = null;
const L = {q:"",st:"all",age:"",page:1,per:10,menu:"",view:"ok",empty:false,searchErr:false};
const resetL = () => Object.assign(L,{q:"",st:"all",age:"",page:1,per:10,menu:"",view:"ok",empty:false,searchErr:false});

function show(v, t){
  V = v; closeNP();
  if(t){ S = t; ensure(t); t.unread = false; t.toast = ""; }
  render(); window.scrollTo(0,0);
}
function openTicket(id){
  const t = T.find(x => x.id===id); if(!t) return;
  show("detail", t);
  if(t.view==="ok"){ t.view="loading"; render(); setTimeout(()=>{ t.view="ok"; if(S===t&&V==="detail") render(); }, 450); }
}
function runScenario(k){
  resetL(); T = mkTickets();
  if(LSCN[k]){
    if(k==="empty") L.empty = true;
    if(k==="noresult") L.q = "Antek-antek aseng";
    if(k==="searcherr"){ L.q = "Antek-antek aseng"; L.searchErr = true; }
    if(k==="lloading") L.view = "loading";
    if(k==="lerror") L.view = "error";
    return show(k==="notifs" ? "notifs" : "list");
  }
  const t = T[0]; Object.assign(t, structuredClone(SCN[k].s)); t.unread = false;
  show("detail", t);
}
$("#scn").onchange = e => runScenario(e.target.value);

function render(){
  const app = $("#app");
  app.classList.remove("page-list","page-detail","page-notifs");
  app.classList.add(V==="list" ? "page-list" : V==="notifs" ? "page-notifs" : "page-detail");
  if(V==="list") renderList(); else if(V==="notifs") renderNotifs(); else renderDetail();
  $("#csbtns").innerHTML = V==="detail" && S.view==="ok" && S.status==="resolved"
    ? `<button data-cs="done">CS: Konfirmasi</button> <button data-cs="return">CS: Kembalikan</button>` : "";
}
const loadingHTML = txt => `<div class="center"><div class="spin"></div><i>${txt}</i></div>`;
const errorHTML = (h,p,id) => `<div class="center"><b>${h}</b><i>${p}</i><button class="btn primary" id="${id}">Reload page</button></div>`;

/* ---------- Notifikasi ---------- */
const NF = [["New ticket","SI-21","Aplikasi akademik error saat input nilai"],["Transferred from","AA-07","Tiket dioper ke Anda"],["Returned","HW-03","Tiket dikembalikan"],["REMINDER!","NI-16","LAN ruang kelas E terputus"]];
const niHTML = n => `<button class="ni" data-go="list"><b>${n[0]}</b><span>${n[1]} · ${n[2]}</span></button>`;
function toggleNP(){
  const open = !$("#np").innerHTML;
  $("#np").innerHTML = open ? `<div class="np" role="dialog" aria-label="Notifications"><h4>Notifications</h4><div class="nl">${NF.map(niHTML).join("")}</div><button class="all" data-go="notifs">See all</button></div>` : "";
  $("#bell").setAttribute("aria-expanded", open);
}
function closeNP(){ $("#np").innerHTML = ""; $("#bell").setAttribute("aria-expanded","false"); }
$("#bell").onclick = e => { e.stopPropagation(); toggleNP(); };
function renderNotifs(){
  $("#app").innerHTML = `<button class="back" data-go="list">← Complaint Ticket</button><h1 class="page" style="margin-top:0">Notifications</h1>
    <div class="nbox">${[...NF,...NF,...NF].map(niHTML).join("")}</div>`;
}

/* ---------- Daftar tiket ---------- */
function filtered(){
  const tok = L.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const inSt = t => L.st==="all" || (L.st==="inc" ? ["assigned","inprogress"].includes(t.status)
    : L.st==="com" ? ["resolved","done"].includes(t.status) : t.status===L.st);
  return T.filter(t => {
    const hay = (t.id+" "+t.id.replace("-","")+" "+t.reporter+" "+t.complaint).toLowerCase();
    return tok.every(w => hay.includes(w)) && inSt(t) && (!L.age || bucket(t.days)===L.age);
  }).sort((a,b) => parseInt(b.date) - parseInt(a.date));
}
function renderList(){
  const app = $("#app");
  if(L.view==="loading"){ app.innerHTML = loadingHTML("Loading complaint ticket…"); return setTimeout(()=>{ if(L.view==="loading"&&V==="list"){ L.view="ok"; render(); }}, 1200); }
  if(L.view==="error"){ app.innerHTML = errorHTML("Failed to load complaint ticket!","Something went wrong while loading the ticket list. Please try again.","reload");
    return $("#reload").onclick = () => { L.view="loading"; render(); }; }
  app.innerHTML = `<h1 class="page">Complaint Ticket</h1>
    <label class="search"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ink-soft)" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
      <input id="q" type="search" placeholder="Search by Ticket ID, reporter, or complaint…" aria-label="Search tickets" value="${esc(L.q)}"></label>
    <div class="chips" id="chips"></div><div id="res"></div>`;
  $("#q").oninput = e => { L.q = e.target.value; L.page = 1; L.searchErr = false; drawRes(); };
  drawChips(); drawRes();
}
function dd(key, label, opts, cur, cls=""){
  const hit = opts.find(o => o[0]===cur);
  return `<div class="dd ${cls}"><button class="fc ${hit?"on":""} ${cls}" data-menu="${key}" aria-haspopup="true">${hit?hit[1]:label} ▾</button>
    ${L.menu===key?`<div class="menu">${opts.map(o=>`<button class="${o[0]===cur?"sel":""}" data-f="${key}:${o[0]}">${o[1]}</button>`).join("")}</div>`:""}</div>`;
}
function drawChips(){
  $("#chips").innerHTML = `<button class="fc ${L.st==="all"?"on":""}" data-f="all">All</button>`
    + dd("inc","Incompleted",[["inc","All incompleted"],["assigned","Assigned"],["inprogress","In Progress"]],L.st)
    + dd("com","Completed",[["com","All completed"],["resolved","Resolved"],["done","Done"]],L.st)
    + dd("age","Age",[["New","New (0–2 days)"],["Normal","Normal (3–5 days)"],["Aged","Aged (> 5 days)"]],L.age,"gap");
}
function drawRes(){
  const all = L.empty ? [] : filtered(), total = all.length, pages = Math.max(1, Math.ceil(total/L.per));
  L.page = Math.min(L.page, pages);
  const from = (L.page-1)*L.per, rows = all.slice(from, from+L.per);
  let body;
  if(L.searchErr) body = `<div class="msg"><b>Failed to search tickets!</b><i>Something went wrong while applying your search or filters. Please try again.</i></div>`;
  else if(L.empty) body = `<div class="msg"><b>No tickets assigned yet!</b><i>You don’t have any tickets assigned to you right now. New tickets will appear here once they are assigned.</i></div>`;
  else if(!total) body = `<div class="msg"><b>No tickets found!</b><i>We couldn’t find any tickets matching your search or filters. Try checking your spelling or using different keywords.</i></div>`;
  else body = rows.map(t => `<button class="trow grid8 ${t.unread?"":"read"}" data-open="${t.id}">
      <b>${t.id}</b><b>${esc(t.reporter)}</b><span class="l">${esc(t.complaint)}</span>
      <span><span class="pill ag ag-${bucket(t.days)}">${bucket(t.days)}</span></span>
      <span><span class="pill st" style="--c:var(${ST[t.status][1]})">${ST[t.status][0]}</span></span>
      <span>${t.marker==="-"?"-":`<span class="pill mk">${t.marker}</span>`}</span>
      <b>${t.date}</b><span aria-hidden="true">›</span></button>`).join("");
  const shown = !L.searchErr && total>0;
  const pbtn = (p,l,dis,on) => `<button data-p="${p}" ${dis?"disabled":""} class="${on?"on":""}">${l}</button>`;
  $("#res").innerHTML = `<div class="tbox"><div class="tin"><div class="grid8 thead"><span>Ticket ID</span><span>Reporter</span><span style="text-align:left">Complaint</span><span>Age</span><span>Status</span><span>Marker</span><span>Date</span><span></span></div>${body}</div></div>
    ${shown?`<div class="pager"><span>Showing ${from+1}–${from+rows.length} of ${total} tickets</span><div class="r">
      <span>Rows per page:</span><select id="per" aria-label="Rows per page">${[5,10,15,20].map(n=>`<option ${n===L.per?"selected":""}>${n}</option>`).join("")}</select>
      ${pbtn(1,"First",L.page===1)}${pbtn(L.page-1,"←",L.page===1)}
      ${Array.from({length:pages},(_,i)=>pbtn(i+1,i+1,false,i+1===L.page)).join("")}
      ${pbtn(L.page+1,"→",L.page===pages)}${pbtn(pages,"Last",L.page===pages)}</div></div>`:""}`;
  const per = $("#per"); if(per) per.onchange = e => { L.per = +e.target.value; L.page = 1; drawRes(); };
}

/* ---------- Detail tiket ---------- */
function renderDetail(){
  const app = $("#app");
  if(S.view==="loading"){ app.innerHTML = `<button class="back" data-go="list">← Complaint Ticket</button>` + loadingHTML("Loading ticket details…"); return; }
  if(S.view==="error"){ app.innerHTML = `<button class="back" data-go="list">← Complaint Ticket</button>` + errorHTML("Failed to load ticket details!","Something went wrong while loading the ticket details. Please try again.","reload");
    return $("#reload").onclick = () => { S.view="loading"; render(); setTimeout(()=>{ S.view="ok"; if(V==="detail") render(); }, 900); }; }
  const [stLabel, stVar] = ST[S.status];
  const viewOnly = !!S.to || S.status==="resolved" || S.status==="done";
  let acts = "";
  if(!viewOnly) acts = S.status==="assigned"
    ? `<button class="btn" data-a="process">${S.from?"Resume":"Process"}</button><button class="btn" data-a="transfer">Transfer</button>`
    : `<button class="btn" data-a="report">Report</button><button class="btn" data-a="resolve">Resolve</button><button class="btn" data-a="transfer">Transfer</button>`;
  let banner = S.banner;
  if(S.to) banner = `This ticket has been transferred to ${S.to}. You can only view it.`;
  if(S.status==="resolved") banner = "Waiting for Customer Service confirmation";
  if(S.status==="done") banner = "This ticket is marked as Done as the resolution has been confirmed by the client.";
  const tag = S.to ? "Transferred to" : S.from ? "Transferred from" : S.returned ? "Returned" : "";
  const last = S.from ? ["Previous Staff",S.from] : ["New Staff",S.to||"-"];
  const items = [...S.hist].reverse().map(h => `<li class="${h.isNew?"new":""}"><time>${h.t}</time>${esc(h.m)}${h.a?`<span class="chip" tabindex="0" role="button" data-att="${esc(h.a)}">lampiran</span>`:""}</li>`).join("");
  const histHTML = !S.hist.length
    ? `<div class="empty"><b>No progress history yet!</b><i>Progress updates will appear here once work on this ticket begins.</i></div>`
    : `${S.long?`<p class="foot" style="margin:-12px 0 14px">${S.hist.length} updates · Newest first</p>`:""}<ul class="tl ${S.long?"scroll":""}">${items}</ul>${S.long?`<p class="foot">Showing 5 of ${S.hist.length} updates · Scroll to view more.</p>`:""}`;
  const cd = new Date(2026,11,9-S.days), p = n => String(n).padStart(2,"0");
  app.innerHTML = `<button class="back" data-go="list">← Complaint Ticket</button>
    ${S.toast?`<div class="banner ok" role="status">✓ ${esc(S.toast)}<button class="x" aria-label="Tutup" data-a="closetoast">×</button></div>`:""}
    <div class="titlebar"><h1>${S.id}</h1><span class="badge" style="--c:var(${stVar})">${stLabel}</span><div class="age">Age: <span class="ag ag-${bucket(S.days)}">${bucket(S.days)} · ${S.days} days</span></div>
    <div class="actions">${acts}</div>
    ${banner?`<div class="banner">${esc(banner)}</div>`:""}
    <div class="grid">
      <section class="card ${viewOnly?"locked":""}" aria-label="Detail tiket">
        ${tag?`<div class="tag">${tag}</div>`:""}
        <dl>
          <div class="f"><dt>Reporter</dt><dd>${esc(S.reporter)}</dd></div>
          <div class="f"><dt>Contact</dt><dd>0812345678980</dd></div>
          <div class="f"><dt>Category</dt><dd>${S.category}</dd></div>
          <div class="f"><dt>Complaint</dt><dd>${esc(S.complaint)}</dd></div>
          <div class="f"><dt>Created Date</dt><dd>${p(cd.getDate())}-12-2026</dd></div>
          <div class="f"><dt>Solution</dt><dd>${S.solution?esc(S.solution):"-"}</dd></div>
          <div class="f"><dt>${last[0]}</dt><dd>${last[1]}</dd></div>
        </dl>
      </section>
      <section class="card ${viewOnly?"locked":""}" aria-label="Progress history">
        <h2>Progress History</h2>${histHTML}
        ${S.returned?`<p class="note"><b>Note:</b><br>This ticket has been returned because the issue isn’t fully resolved yet. Please review and follow up.</p>`:""}
      </section>
    </div>`;
}

/* ---------- Klik global ---------- */
document.addEventListener("click", e => {
  const el = e.target;
  if(!el.closest(".bellw")) closeNP();
  if(V==="list" && L.menu && !el.closest(".dd")){ L.menu=""; drawChips(); }
  const go = el.closest("[data-go]"); if(go) return show(go.dataset.go);
  const op = el.closest("[data-open]"); if(op) return openTicket(op.dataset.open);
  const mn = el.closest("[data-menu]"); if(mn){ L.menu = L.menu===mn.dataset.menu ? "" : mn.dataset.menu; return drawChips(); }
  const f = el.closest("[data-f]");
  if(f){ const [k,v] = f.dataset.f.split(":"); L.menu = ""; L.page = 1; L.searchErr = false;
    if(k==="all"){ L.st="all"; L.age=""; }
    else if(k==="age") L.age = L.age===v ? "" : v;
    else L.st = L.st===v ? "all" : v;
    drawChips(); return drawRes(); }
  const pg = el.closest("[data-p]"); if(pg){ L.page = +pg.dataset.p; return drawRes(); }
  const cs = el.closest("[data-cs]");
  if(cs){
    if(cs.dataset.cs==="done"){ S.status="done"; S.hist.push({t:now(),m:"Ticket confirmed by client and marked as Done"}); }
    else { S.status="inprogress"; S.returned=true; S.marker="Returned"; S.solution=""; S.hist.push({t:now(),m:"Ticket returned for further resolution"}); }
    return render();
  }
  const att = el.closest("[data-att]"); if(att) return preview(att.dataset.att);
  const a = el.closest("[data-a]")?.dataset.a;
  if(a==="closetoast"){ S.toast=""; render(); }
  if(a==="process"){ S.status="inprogress"; S.banner=""; S.hist.push({t:now(),m:S.from?"Resumed working on this ticket":"Ticket status changed to In Progress",isNew:true}); render(); }
  if(a==="report") reportModal();
  if(a==="resolve") resolveModal();
  if(a==="transfer") transferModal();
});

/* ---------- Modal ---------- */
function dlg(html, small){
  $("#modal").innerHTML = `<div class="ov" id="ov"><div class="modal ${small?"sm":""}" role="dialog" aria-modal="true">${html}</div></div>`;
  $("#ov").addEventListener("mousedown", e => { if(e.target.id==="ov") close(); });
  const f = $("#modal").querySelector("textarea,input"); if(f) f.focus();
}
const close = () => { $("#modal").innerHTML = ""; };
document.addEventListener("keydown", e => { if(e.key==="Escape"){ close(); closeNP(); } });

function preview(name){
  const pdf = /\.pdf$/i.test(name);
  dlg(`<h3>${esc(name)}</h3><div class="preview">${pdf
    ? `<svg width="90" height="110" viewBox="0 0 90 110" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 4h46l24 24v78H10z"/><path d="M56 4v24h24"/><text x="45" y="78" text-anchor="middle" font-size="22" fill="currentColor" stroke="none">PDF</text></svg>`
    : `<svg width="120" height="100" viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="104" height="84" rx="12"/><circle cx="84" cy="32" r="8"/><path d="M16 80l32-34 22 22 14-14 20 24"/></svg>`}</div>
    <div class="row"><button class="btn primary" onclick="close()">Close</button></div>`);
}
const ICON_UP = `<svg class="upi" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V5M7 10l5-5 5 5M4 19h16"/></svg>`;
const ICON_ERR = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>`;

function reportModal(state={}){
  const {txt="",file=null,failed=false,fileErr=""} = state;
  const emptyTxt = failed && !txt.trim();
  dlg(`<h3>Report Progress</h3>
    ${failed?`<div class="errbox" role="alert">${ICON_ERR}<span>Failed to submit progress report. Please fix the errors below and try again.</span></div>`:""}
    <label for="rt">Progress Details <span aria-hidden="true">*</span></label>
    <textarea id="rt" class="${emptyTxt?"bad":""}" placeholder="Describe the progress update…">${esc(txt)}</textarea>
    ${emptyTxt?`<p class="err">Progress details are required</p>`:""}
    <label style="margin-top:20px">Attachment (optional)</label>
    <div class="drop ${fileErr?"bad":""}" id="dz" tabindex="0">${ICON_UP}${file
      ? `<strong>${esc(file.name)} (${(file.size/1048576).toFixed(1)} MB)</strong>${fileErr?`<span>${esc(fileErr)}</span>`:"<span>Click to replace</span>"}`
      : `<span>Click to upload or drag and drop</span><span>JPG, PNG, or PDF (max. 5MB)</span>`}</div>
    <input type="file" id="fi" hidden>
    <p class="hint"><i>Timestamp will be recorded automatically</i></p>
    <div class="row"><button class="btn" onclick="close()">Cancel</button><button class="btn primary" id="go">Submit Report</button></div>`);
  const cur = () => ({txt:$("#rt").value,file});
  const pick = f => { const bad = !/\.(jpe?g|png|pdf)$/i.test(f.name) || f.size>5*1048576;
    reportModal({...cur(),file:f,failed:bad,fileErr:bad?"File exceeds 5 MB limit or unsupported format. Allowed: JPG, PNG, PDF":""}); };
  $("#dz").onclick = () => $("#fi").click();
  $("#fi").onchange = e => e.target.files[0] && pick(e.target.files[0]);
  $("#dz").ondragover = e => { e.preventDefault(); $("#dz").classList.add("over"); };
  $("#dz").ondragleave = () => $("#dz").classList.remove("over");
  $("#dz").ondrop = e => { e.preventDefault(); e.dataTransfer.files[0] && pick(e.dataTransfer.files[0]); };
  $("#go").onclick = () => {
    const c = cur();
    if(!c.txt.trim() || fileErr) return reportModal({...c,failed:true,fileErr});
    S.hist.push({t:now(),m:c.txt.trim(),a:c.file?.name,isNew:true});
    if(S.marker==="-") S.marker = "Edited";
    S.toast = "Progress report saved successfully."; close(); render();
  };
}

function resolveModal(v=""){
  dlg(`<h3>Resolve Ticket</h3>
    <label for="sv">Solution <span aria-hidden="true">*</span></label>
    <textarea id="sv" placeholder="Describe the final solution…">${esc(v)}</textarea>
    <p class="hint">This ticket will be marked as resolved once confirmed by Customer Service.</p>
    <div class="row"><button class="btn" onclick="close()">Cancel</button><button class="btn primary" id="go" ${v.trim()?"":"disabled"}>Continue</button></div>`);
  const ta = $("#sv"); ta.setSelectionRange(v.length,v.length);
  ta.oninput = () => { $("#go").disabled = !ta.value.trim(); };
  $("#go").onclick = () => {
    const val = ta.value.trim();
    dlg(`<h3>Are you sure you want to resolve this ticket?</h3>
      <p class="hint" style="margin:24px 0">Ticket ${S.id} will be marked as Resolved and await confirmation from Customer Service.</p>
      <div class="row"><button class="btn" id="no">Cancel</button><button class="btn primary" id="yes">Yes, resolve</button></div>`, true);
    $("#no").onclick = () => resolveModal(val);
    $("#yes").onclick = () => { S.status="resolved"; S.solution=val; S.returned=false; if(S.marker==="Returned") S.marker="-"; S.hist.push({t:now(),m:val,isNew:true}); close(); render(); };
  };
}

function transferModal(){
  let pick = "";
  dlg(`<h3>Transfer Ticket?</h3>
    <label for="ci">New staff</label>
    <div class="combo"><input id="ci" placeholder="Choose a new staff" autocomplete="off"><ul id="cl"></ul></div>
    <p class="hint">Progress history is retained and the ticket status remains unchanged.</p>
    <div class="row"><button class="btn" onclick="close()">Cancel</button><button class="btn primary" id="go" disabled>Continue</button></div>`);
  const draw = () => { const q = $("#ci").value.toLowerCase();
    $("#cl").innerHTML = STAFF.filter(n=>n.toLowerCase().includes(q)).map(n=>`<li class="${n===pick?"on":""}" data-n="${n}">${n}</li>`).join("") || `<li>No staff found</li>`; };
  draw();
  $("#ci").oninput = () => { pick=""; $("#go").disabled = true; draw(); };
  $("#cl").onclick = e => { const n = e.target.dataset.n; if(!n) return; pick=n; $("#ci").value=n; $("#go").disabled=false; draw(); };
  $("#go").onclick = () => {
    dlg(`<h3>Are you sure you want to transfer this ticket?</h3>
      <p class="hint" style="margin:24px 0">Ticket ${S.id} will be transferred to ${esc(pick)}. After transfer, you cannot add progress.</p>
      <div class="row"><button class="btn" id="no">Cancel</button><button class="btn primary" id="yes">Yes, transfer</button></div>`, true);
    $("#no").onclick = transferModal;
    $("#yes").onclick = () => { S.to=pick; S.marker="Transferred to"; S.hist.push({t:now(),m:`Ticket transferred from ${ME} to ${pick}`,isNew:true}); close(); render(); };
  };
}

/* Mulai dari daftar tiket, dengan loading singkat */
L.view = "loading"; render();
