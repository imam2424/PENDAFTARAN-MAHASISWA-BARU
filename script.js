// =========================================================
// Konfigurasi Google Apps Script
// =========================================================
// GANTI URL DI BAWAH INI DENGAN WEB APP URL DARI GOOGLE APPS SCRIPT ANDA
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxwELFajRJ2GlaSEA8f5DhPVz_ICBzCtKfNv3b8-EUYY2cHqWwRzxkHQzYnvBTBn08BQQ/exec";

document.addEventListener("DOMContentLoaded", () => {
    // Referensi Elemen UI
    const viewBeranda = document.getElementById("view-beranda");
    const viewForm = document.getElementById("view-form");
    const viewSukses = document.getElementById("view-sukses");

    const btnMulaiDaftar = document.getElementById("btn-mulai-daftar");
    const btnBackHome = document.getElementById("btn-back-home");
    const btnKembaliAwal = document.getElementById("btn-kembali-awal");
    const btnCetak = document.getElementById("btn-cetak");

    const pmbForm = document.getElementById("pmb-form");
    const loadingOverlay = document.getElementById("loading-overlay");

    // =========================================================
    // Navigasi Tampilan (Views)
    // =========================================================
    function switchView(viewToShow) {
        // Sembunyikan semua
        viewBeranda.classList.add("hidden");
        viewBeranda.classList.remove("active-view");

        viewForm.classList.add("hidden");
        viewForm.classList.remove("active-view");

        viewSukses.classList.add("hidden");
        viewSukses.classList.remove("active-view");

        // Tampilkan yang dipilih
        viewToShow.classList.remove("hidden");

        // Sedikit delay untuk efek transisi
        setTimeout(() => {
            viewToShow.classList.add("active-view");
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 50);
    }

    btnMulaiDaftar.addEventListener("click", () => {
        switchView(viewForm);
    });

    btnBackHome.addEventListener("click", (e) => {
        e.preventDefault();
        if (confirm("Apakah Anda yakin ingin membatalkan pengisian form? Data yang belum dikirim akan hilang.")) {
            switchView(viewBeranda);
            pmbForm.reset();
        }
    });

    btnKembaliAwal.addEventListener("click", () => {
        switchView(viewBeranda);
        pmbForm.reset();
    });

    // =========================================================
    // Fungsi Cetak / Download PDF
    // =========================================================
    btnCetak.addEventListener("click", () => {
        window.print();
    });

    // =========================================================
    // Submit Form & Kirim ke Google Sheets
    // =========================================================
    pmbForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Validasi SCRIPT_URL
        if (SCRIPT_URL === "YOUR_WEB_APP_URL_HERE") {
            alert("⚠️ PERHATIAN: Anda belum mengganti SCRIPT_URL di dalam script.js dengan URL Web App Google Apps Script Anda. Data tidak dapat disimpan.");
            return;
        }

        // Ambil data langsung menggunakan ID Elemen agar sinkron 100% dengan Google Apps Script Anda
        const dataObj = {
            nama: document.getElementById('namaLengkap').value,
            nik: document.getElementById('nik').value,
            jk: document.getElementById('jenisKelamin').value,
            // Menggabungkan tempat lahir dan tanggal lahir menjadi format "Kota, YYYY-MM-DD" agar dibaca di server
            ttl: document.getElementById('tempatLahir').value + ", " + document.getElementById('tanggalLahir').value,
            agama: document.getElementById('agama').value,
            alamat: document.getElementById('alamat').value,
            hp: document.getElementById('noHp').value,
            email: document.getElementById('email').value,
            sekolah: document.getElementById('asalSekolah').value,
            tahun_lulus: document.getElementById('tahunLulus').value,
            jurusan: document.getElementById('jurusan').value
        };

        // Tampilkan loading
        loadingOverlay.classList.remove("hidden");

        try {
            // Mengubah objek menjadi format URLSearchParams agar doPost di Apps Script bisa membacanya dengan tepat
            const urlParams = new URLSearchParams(dataObj);

            const response = await fetch(SCRIPT_URL, {
                method: "POST",
                body: urlParams,
                mode: "no-cors", // Tambahkan ini untuk menembus proteksi CORS browser
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded"
                }
            });

            // Karena menggunakan no-cors, kita tidak bisa membaca json response langsung dari google.
            // Kita langsung anggap sukses jika tidak ada error jaringan crash/failed fetch.
            const dataObjLokal = {
                noPendaftaran: "PMB-" + Math.floor(1000 + Math.random() * 9000),
                timestamp: new Date().toLocaleString("id-ID")
            };

            tampilkanDataSukses(dataObjLokal, dataObj);
            switchView(viewSukses);

        } catch (error) {
            console.error("Error:", error);
            alert("Terjadi kesalahan: " + error.message + "\nPastikan Google Apps Script sudah di-deploy dengan benar.");
        } finally {
            // Sembunyikan loading
            loadingOverlay.classList.add("hidden");
        }
    });

    // =========================================================
    // Menampilkan Data ke Bukti Pendaftaran
    // =========================================================
    function tampilkanDataSukses(serverData, sentData) {
        // Menggunakan kembalian data dari server atau data lokal sebagai fallback jika kosong
        document.getElementById("res-nopendaftaran").textContent = serverData.noPendaftaran || "Memuat...";
        document.getElementById("res-nama").textContent = sentData.nama || "-";
        document.getElementById("res-nik").textContent = sentData.nik || "-";

        // Format Tampilan TTL di halaman sukses ("Kota, DD-MM-YYYY")
        const tempat = document.getElementById('tempatLahir').value;
        const tanggalRaw = document.getElementById('tanggalLahir').value;
        const ttlFormatted = `${tempat}, ${formatTanggal(tanggalRaw)}`;
        document.getElementById("res-ttl").textContent = ttlFormatted;

        document.getElementById("res-jk").textContent = sentData.jk || "-";
        document.getElementById("res-agama").textContent = sentData.agama || "-";
        document.getElementById("res-alamat").textContent = sentData.alamat || "-";

        const kontak = `${sentData.hp} / ${sentData.email}`;
        document.getElementById("res-kontak").textContent = kontak;

        document.getElementById("res-jurusan").textContent = sentData.jurusan || "-";
        document.getElementById("res-sekolah").textContent = sentData.sekolah || "-";
        document.getElementById("res-tahunlulus").textContent = sentData.tahun_lulus || "-";
        document.getElementById("res-tanggal").textContent = serverData.timestamp || new Date().toLocaleString("id-ID");
    }

    // Fungsi bantu format tanggal YYYY-MM-DD ke DD-MM-YYYY
    function formatTanggal(dateString) {
        if (!dateString) return "";
        const parts = dateString.split("-");
        if (parts.length === 3) {
            return `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        return dateString;
    }
});