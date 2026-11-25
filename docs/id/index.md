---
hide:
  - navigation
  - toc
---

# Dokumentasi SDK PyMT5

> ℹ️ **Account ID / Session ID**: Saat terhubung melalui `Connect` / `ConnectEx`, MetaRPC otomatis membuat GUID sesi terminal dan mengembalikannya di `terminalInstanceGuid`. Tidak perlu memanggil `GetId` atau menyediakan header `id` sebelum terhubung. Panggilan berikutnya (seperti langganan atau permintaan order) menggunakan ID sesi ini secara otomatis.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python lengkap untuk otomatisasi trading MetaTrader 5 via gRPC &amp; REST — hubungkan, streaming tick langsung, dan eksekusi order dari aplikasi Python mana pun.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">lapisan API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protokol REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal cloud</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Mulai</div>
      <div class="hx-gcTitle">Mulai cepat</div>
      <p class="hx-gcDesc">Proyek pertama Anda dari nol dalam 10 menit. Hubungkan, baca saldo, buka order.</p>
      <div class="hx-gcCount">10 mnt · praktik</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Belajar</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Baru di sini? Mulai dengan instalasi, konfigurasi, dan gambaran struktur SDK.</p>
      <div class="hx-gcCount">instalasi · ikhtisar</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arsitektur</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Ikhtisar arsitektur — bagaimana lapisan rendah, menengah, dan sugar menyatu.</p>
      <div class="hx-gcCount">struktur · lapisan</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosistem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Cerminkan strategi antar akun — bagaimana PyMT5 berpasangan dengan PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referensi · Level rendah</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Lapisan gRPC / protobuf langsung. Kontrol maksimal atas setiap permintaan dan respons.</p>
      <div class="hx-gcCount">gRPC mentah · kontrol penuh</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referensi · Level menengah</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Pembungkus rapi di atas MT5Account dengan tipe Python native dan metode praktis.</p>
      <div class="hx-gcCount">30–50% lebih sedikit kode</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referensi · Level tinggi</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operasi satu baris, penentuan ukuran berbasis risiko, dan default cerdas.</p>
      <div class="hx-gcCount">satu baris · berbasis risiko</div>
    </div>
  </a>

</div>

</div>
