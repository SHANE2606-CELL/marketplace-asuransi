//Slider
const slides = [
  {
    title: "Asuransi Mobil — Proteksi Lengkap",
    desc: "Lindungi mobil Anda. Bandingkan produk dari berbagai insurer di marketplace kami.",
    bg: src="images/car.jpg",
    link: "detailMobil.html",
    btn: "Lihat Detail"
  },
  {
    title: "Asuransi Kesehatan",
    desc: "Perlindungan kesehatan untuk Anda dan keluarga.",
    bg: src="images/hospital.jpg",
    link: "detailKesehatan.html",
    btn: "Lihat Detail"
  },
  {
    title: "Asuransi Jiwa",
    desc: "Jamin masa depan orang tercinta.",
    bg: src="images/family.jpg",
    link: "detailJiwa.html",
    btn: "Lihat Detail"
  }
];

let currentSlide = 0;
const hero = document.getElementById("hero");
const heroText = document.getElementById("heroText");
const nextBtn = document.getElementById("nextSlide");
const prevBtn = document.getElementById("prevSlide");
const dotsWrap = document.getElementById("dots");
let slideInterval;

function buildDots(){
  if(!dotsWrap) return;
  dotsWrap.innerHTML = "";
  slides.forEach((s,i)=>{
    const b = document.createElement("button");
    if(i===0) b.classList.add("active");
    b.addEventListener("click", ()=> showSlide(i));
    dotsWrap.appendChild(b);
  });
}

function showSlide(i){
  currentSlide = (i + slides.length) % slides.length;
  const s = slides[currentSlide];
  if(hero) hero.style.backgroundImage = `url(${s.bg})`;
  if(heroText) heroText.innerHTML = `
    <h2>${s.title}</h2>
    <p>${s.desc}</p>
    <a href="${s.link}" class="btn">${s.btn}</a>
  `;
  if(dotsWrap){
    Array.from(dotsWrap.children).forEach((d,idx)=> d.classList.toggle("active", idx===currentSlide));
  }
}

function nextSlide(){ showSlide(currentSlide + 1); }
function prevSlide(){ showSlide(currentSlide - 1); }

function startSlider(){
  if(slideInterval) clearInterval(slideInterval);
  slideInterval = setInterval(nextSlide, 5000);
}

if(hero && heroText){
  buildDots();
  showSlide(0);
  startSlider();
  if(nextBtn) nextBtn.addEventListener("click", ()=>{ nextSlide(); startSlider(); });
  if(prevBtn) prevBtn.addEventListener("click", ()=>{ prevSlide(); startSlider(); });
}

//Authentication
function emailValid(email){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function nameValid(name){ return /^[A-Za-z\s]{3,32}$/.test(name); }
function phoneValid(phone){ return /^08\d{8,14}$/.test(phone); }
function saveUser(user){
  const users = JSON.parse(localStorage.getItem("users")||"[]");
  users.push(user);
  localStorage.setItem("users", JSON.stringify(users));
}
function findUserByEmail(email){
  const users = JSON.parse(localStorage.getItem("users")||"[]");
  return users.find(u=>u.email===email);
}

//Signup
const signupForm = document.getElementById("signupForm");
if(signupForm){
  signupForm.addEventListener("submit", e=>{
    e.preventDefault();
    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const pass = document.getElementById("signupPassword").value;
    const confirm = document.getElementById("signupConfirm").value;
    const phone = document.getElementById("signupPhone").value.trim();
    const msg = document.getElementById("signupMsg");

    if(!email || !pass || !name || !phone){ msg.textContent = "Semua field harus diisi"; return; }
    if(!emailValid(email)){ msg.textContent = "Format email tidak valid"; return; }
    if(pass.length < 8){ msg.textContent = "Password minimal 8 karakter"; return; }
    if(pass !== confirm){ msg.textContent = "Password dan konfirmasi tidak cocok"; return; }
    if(!nameValid(name)){ msg.textContent = "Nama harus 3-32 karakter dan tidak mengandung angka"; return; }
    if(!phoneValid(phone)){ msg.textContent = "Nomor HP harus dimulai 08 dan 10-16 digit"; return; }
    if(findUserByEmail(email)){ msg.textContent = "Email sudah terdaftar"; return; }

    saveUser({name,email,pass,phone});
    msg.style.color = "green";
    msg.textContent = "Pendaftaran berhasil! Silakan login.";
    signupForm.reset();
  });
}

//Login
const loginForm = document.getElementById("loginForm");
if(loginForm){
  loginForm.addEventListener("submit", e=>{
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const pass = document.getElementById("loginPassword").value;
    const msg = document.getElementById("loginMsg");
    if(!email || !pass){ msg.textContent = "Email dan password harus diisi"; return; }
    if(!emailValid(email)){ msg.textContent = "Format email tidak valid"; return; }
    const user = findUserByEmail(email);
    if(!user || user.pass !== pass){ msg.style.color="red"; msg.textContent = "Email atau password salah"; return; }
    localStorage.setItem("session", JSON.stringify({email:user.email,name:user.name}));
    msg.style.color="green";
    msg.textContent = "Login berhasil — mengalihkan...";
    setTimeout(()=> location.href="index.html", 700);
  });
}

//Asuransi Mobil
const fotoInput = document.getElementById("fotoFiles");
const preview = document.getElementById("preview");
if(fotoInput && preview){
  fotoInput.addEventListener("change", ()=>{
    preview.innerHTML = "";
    const files = Array.from(fotoInput.files).slice(0,6);
    files.forEach(f=>{
      const url = URL.createObjectURL(f);
      const img = document.createElement("img");
      img.src = url;
      preview.appendChild(img);
    });
  });
}

function calculateCarPremium({harga,tahun}){
  const now = new Date().getFullYear();
  const umur = now - Number(tahun);
  const x = Number(harga);
  let premi = 0;
  if(umur >=0 && umur <=3) premi = 0.025 * x;
  else if(umur > 3 && umur <=5){
    premi = (x < 200_000_000)? 0.04 * x : 0.03 * x;
  } else if(umur > 5) premi = 0.05 * x;
  return {premi, umur};
}

const hitungBtn = document.getElementById("hitungBtn");
const mobilForm = document.getElementById("mobilForm");
if(hitungBtn && mobilForm){
  hitungBtn.addEventListener("click", ()=>{
    const harga = document.getElementById("harga").value;
    const tahun = document.getElementById("tahun").value;
    const premiEl = document.getElementById("premiHasil");
    if(!harga || !tahun){ premiEl.textContent="Isi tahun dan harga terlebih dahulu"; return; }
    const {premi, umur} = calculateCarPremium({harga,tahun});
    premiEl.textContent = `Umur mobil: ${umur} tahun — Premi per tahun: Rp ${Number(premi).toLocaleString("id-ID")}`;
    premiEl.style.color = "#0b63e6";
  });
}

if(mobilForm){
  mobilForm.addEventListener("submit", e=>{
    e.preventDefault();
    const data = {
      product:"Asuransi Mobil",
      merk: document.getElementById("merk").value.trim(),
      jenis: document.getElementById("jenis").value.trim(),
      tahun: document.getElementById("tahun").value.trim(),
      harga: Number(document.getElementById("harga").value),
      plat: document.getElementById("plat").value.trim(),
      mesin: document.getElementById("mesin").value.trim(),
      rangka: document.getElementById("rangka").value.trim(),
      pemilik: document.getElementById("pemilik").value.trim(),
      waktu: new Date().toISOString(),
      fotos:[]
    };
    const files = Array.from(fotoInput.files).slice(0,6);
    const readers = files.map(f=> new Promise(res=>{
      const r = new FileReader(); r.onload=()=>res(r.result); r.readAsDataURL(f);
    }));
    Promise.all(readers).then(imgUrls=>{
      data.fotos = imgUrls;
      const calc = calculateCarPremium({harga:data.harga, tahun:data.tahun});
      data.premi = calc.premi; data.umur = calc.umur;
      data.detail = data.merk+" "+data.jenis;
      localStorage.setItem("checkout", JSON.stringify(data));
      location.href="checkout.html";
    });
  });
}

//Asuransi Kesehatan
function calculateKesehatanPremium({gaji, umur}){
  if(umur < 30) return gaji*0.01;
  else if(umur <= 45) return gaji*0.015;
  return gaji*0.02;
}

const kesehatanForm = document.getElementById("kesehatanForm");
if(kesehatanForm){
  const btn = document.getElementById("hitungKesehatanBtn");
  const out = document.getElementById("premiKesehatanHasil");
  btn.addEventListener("click", ()=>{
    const umur = Number(document.getElementById("kesehatanUmur").value);
    const gaji = Number(document.getElementById("kesehatanGaji").value);
    if(!umur || !gaji){ out.textContent="Isi umur dan gaji"; return; }
    const premi = calculateKesehatanPremium({gaji,umur});
    out.textContent = `Premi per bulan: Rp ${premi.toLocaleString("id-ID")}`;
  });
  kesehatanForm.addEventListener("submit", e=>{
    e.preventDefault();
    const nama = document.getElementById("kesehatanNama").value.trim();
    const umur = Number(document.getElementById("kesehatanUmur").value);
    const gaji = Number(document.getElementById("kesehatanGaji").value);
    const premi = calculateKesehatanPremium({gaji,umur});
    const data = {product:"Asuransi Kesehatan", detail:nama, premi, period:"per bulan"};
    localStorage.setItem("checkout", JSON.stringify(data));
    location.href="checkout.html";
  });
}

//Asuransi Jiwa
function calculateJiwaPremium({gaji, umur}){
  if(umur < 30) return gaji*0.015;
  else if(umur <= 50) return gaji*0.02;
  return gaji*0.03;
}

const jiwaForm = document.getElementById("jiwaForm");
if(jiwaForm){
  const btn = document.getElementById("hitungJiwaBtn");
  const out = document.getElementById("premiJiwaHasil");
  btn.addEventListener("click", ()=>{
    const umur = Number(document.getElementById("jiwaUmur").value);
    const gaji = Number(document.getElementById("jiwaGaji").value);
    if(!umur || !gaji){ out.textContent="Isi umur dan gaji"; return; }
    const premi = calculateJiwaPremium({gaji,umur});
    out.textContent = `Premi per bulan: Rp ${premi.toLocaleString("id-ID")}`;
  });
  jiwaForm.addEventListener("submit", e=>{
    e.preventDefault();
    const nama = document.getElementById("jiwaNama").value.trim();
    const umur = Number(document.getElementById("jiwaUmur").value);
    const gaji = Number(document.getElementById("jiwaGaji").value);
    const premi = calculateJiwaPremium({gaji,umur});
    const data = {product:"Asuransi Jiwa", detail:nama, premi, period:"per bulan"};
    localStorage.setItem("checkout", JSON.stringify(data));
    location.href="checkout.html";
  });
}

//Checkout
const checkoutSummary = document.getElementById("checkoutSummary");
const payBtn = document.getElementById("payBtn");
const checkoutMsg = document.getElementById("checkoutMsg");

if(checkoutSummary){
  const c = JSON.parse(localStorage.getItem("checkout") || "null");
  if(!c){
    checkoutSummary.innerHTML = `<p>Tidak ada pesanan. Kembali ke <a href="index.html">halaman utama</a>.</p>`;
  } else {
    let html = "";
    if(c.product==="Asuransi Mobil"){
      html = `
        <h3>${c.merk} — ${c.jenis}</h3>
        <p>Pemilik: ${c.pemilik} • Plat: ${c.plat}</p>
        <p>Umur mobil: ${c.umur} tahun</p>
        <p style="font-weight:700">Premi per tahun: Rp ${c.premi.toLocaleString("id-ID")}</p>
      `;
      c.period="per tahun";
    } else {
      html = `
        <h3>${c.product}</h3>
        <p>Peserta: ${c.detail}</p>
        <p style="font-weight:700">Premi ${c.period||"per bulan"}: Rp ${c.premi.toLocaleString("id-ID")}</p>
      `;
    }
    checkoutSummary.innerHTML = html;
  }
}

if(payBtn){
  payBtn.addEventListener("click", ()=>{
    const c = JSON.parse(localStorage.getItem("checkout") || "null");
    if(!c){ checkoutMsg.textContent="Tidak ada pesanan"; return; }
    const history = JSON.parse(localStorage.getItem("history")||"[]");
    const entry = {
      id:"ORD"+Date.now(),
      product:c.product,
      detail:c.detail || (c.merk+" "+c.jenis),
      date:new Date().toLocaleString(),
      price:c.premi,
      period:c.period||"per bulan",
      status:"Lunas"
    };
    history.unshift(entry);
    localStorage.setItem("history", JSON.stringify(history));
    localStorage.removeItem("checkout");
    checkoutMsg.style.color="green";
    checkoutMsg.textContent="Pembayaran berhasil! Mengarahkan...";
    setTimeout(()=> location.href="history.html",900);
  });
}

//History
const historyList = document.getElementById("historyList");
if(historyList){
  const history = JSON.parse(localStorage.getItem("history")||"[]");
  if(history.length===0){
    historyList.innerHTML = "<p class='muted'>Belum ada histori pembelian.</p>";
  } else {
    historyList.innerHTML="";
    history.forEach(h=>{
      const div=document.createElement("div");
      div.className="hist";
      div.innerHTML=`
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
          <div>
            <h4 style="margin:0">${h.product} — ${h.detail}</h4>
            <p class="muted" style="margin:4px 0">${h.date}</p>
          </div>
          <div style="text-align:right">
            <div style="font-weight:700">Rp ${h.price.toLocaleString("id-ID")} <span class="muted">(${h.period})</span></div>
            <div class="muted">${h.status}</div>
          </div>
        </div>
      `;
      historyList.appendChild(div);
    });
  }
}
