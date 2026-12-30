function alertKustom(pesan, judul = "Informasi", tipe = "info") {
  let dlg = document.getElementById("lw-alert-dialog");

  // Jika elemen belum ada di HTML, buat otomatis agar bisa dipakai di halaman mana saja
  if (!dlg) {
    dlg = document.createElement("dialog");
    dlg.id = "lw-alert-dialog";
    dlg.className = "lw-alert";
    dlg.innerHTML = `
      <div class="lw-alert-box">
        <div class="lw-alert-header">
          <strong id="lw-alert-judul"></strong>
        </div>
        <p id="lw-alert-pesan"></p>
        <div class="lw-alert-aksi">
          <button type="button" class="btn btn-gelap" id="lw-alert-ok">OK</button>
        </div>
      </div>
    `;
    document.body.appendChild(dlg);
  }

  dlg.classList.remove("lw-alert-sukses", "lw-alert-error", "lw-alert-info");
  dlg.classList.add(`lw-alert-${tipe}`);

  document.getElementById("lw-alert-judul").textContent = judul;
  document.getElementById("lw-alert-pesan").textContent = pesan;

  const btnOk = document.getElementById("lw-alert-ok");
  btnOk.onclick = () => {
    if (typeof dlg.close === "function" && dlg.open) dlg.close();
    dlg.removeAttribute("open");
  };

  if (typeof dlg.showModal === "function") dlg.showModal();
  else dlg.setAttribute("open", "");
}