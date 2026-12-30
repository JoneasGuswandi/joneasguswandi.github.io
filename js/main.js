{
  const daftar = [
    { id: "lulur",  nama: "Lulur kunyit",         menit: 90, harga: 185000, isi: "Kunyit dan beras tumbuk dibalurkan ke badan, lalu dibilas air hangat." },
    { id: "pijat",  nama: "Pijat tradisional",    menit: 60, harga: 130000, isi: "Pijat seluruh badan dengan minyak kelapa. Tekanannya bisa kamu pilih." },
    { id: "rempah", nama: "Mandi rempah",         menit: 45, harga: 95000,  isi: "Berendam air hangat dengan serai, daun pandan dan kayu manis." },
    { id: "rambut", nama: "Masker rambut kelapa", menit: 45, harga: 85000,  isi: "Santan dan minyak kelapa, ditutup handuk hangat." },
    { id: "kaki",   nama: "Rendam kaki jahe",     menit: 30, harga: 55000,  isi: "Rendaman jahe hangat ditambah pijat telapak kaki." },
  ];
  const $ = (id) => document.getElementById(id);
  const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
  const TUTUP = 20 * 60;

  $("list").innerHTML = daftar.map((t) => `
    <label class="item" data-menit="${t.menit}">
      <input type="checkbox" id="t-${t.id}" ${t.id === "lulur" ? "checked" : ""}>
      <h3>${t.nama} <em>${t.menit} menit</em></h3><b>${rupiah(t.harga)}</b><p>${t.isi}</p>
    </label>`).join("");

  const besok = new Date();
  besok.setDate(besok.getDate() + 1);
  const isoLokal = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
  $("tgl").min = isoLokal(new Date());
  $("tgl").value = isoLokal(besok);

  const jam = (m) => String(Math.floor(m / 60)).padStart(2, "0") + "." + String(m % 60).padStart(2, "0");
  let teks = "";

  const hitung = () => {
    const dipilih = daftar.filter((t) => $("t-" + t.id).checked);
    const menit = dipilih.reduce((a, t) => a + t.menit, 0);
    const [y, b, h] = $("tgl").value.split("-").map(Number);
    const tanggal = y ? new Date(y, b - 1, h) : null;
    // Paket sore: lulur + mandi rempah, Senin sampai Kamis
    const paketSore = dipilih.map((t) => t.id).join() === "lulur,rempah" && tanggal && tanggal.getDay() >= 1 && tanggal.getDay() <= 4;
    const total = paketSore ? 240000 : dipilih.reduce((a, t) => a + t.harga, 0);
    const mulai = +$("jam").value * 60;
    const lewat = mulai + menit > TUTUP;
    $("total").textContent = rupiah(total);
    $("salin").disabled = !dipilih.length || lewat;
    $("salin").style.opacity = $("salin").disabled ? 0.45 : 1;
    teks = "";
    if (!dipilih.length) { $("ringkas").textContent = "Centang perawatan yang kamu mau."; return; }
    if (lewat) { $("ringkas").textContent = `Selesainya jam ${jam(mulai + menit)}, padahal kami tutup jam 20.00. Pilih jam yang lebih awal.`; return; }
    const hari = tanggal ? tanggal.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" }) : "tanggal menyusul";
    $("ringkas").textContent = `${dipilih.map((t) => t.nama).join(" + ")}\n${hari}\nJam ${jam(mulai)} sampai ${jam(mulai + menit)}, total ${menit} menit${paketSore ? "\nHarga Paket sore" : ""}`;
    teks = `Halo Lulurasa, saya mau pesan:\n${$("ringkas").textContent}\nPerkiraan harga ${rupiah(total)}`;
  };

  const saring = () => {
    const batas = +document.querySelector("[name=waktu]:checked").value;
    document.querySelectorAll(".item").forEach((el) => {
      el.hidden = +el.dataset.menit > batas && !el.querySelector("input").checked;
    });
  };

  document.addEventListener("input", () => { saring(); hitung(); });
  $("salin").onclick = () => navigator.clipboard.writeText(teks)
    .then(() => { $("info").textContent = "Ringkasan tersalin."; })
    .catch(() => { $("info").textContent = "Belum tersalin. Blok teks di atas lalu salin manual."; });

  document.querySelectorAll("[data-paket]").forEach((a) => a.addEventListener("click", () => {
    const isi = a.dataset.paket.split(",");
    daftar.forEach((t) => { $("t-" + t.id).checked = isi.includes(t.id); });
    saring(); hitung();
  }));

  const nav = document.querySelector(".top nav");
  const menu = $("menu");
  const setMenu = (buka) => { nav.classList.toggle("buka", buka); menu.setAttribute("aria-expanded", buka); menu.textContent = buka ? "Tutup" : "Menu"; };
  menu.onclick = () => setMenu(!nav.classList.contains("buka"));
  nav.onclick = () => setMenu(false);

  hitung();
}
