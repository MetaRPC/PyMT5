---
hide:
  - navigation
  - toc
---

# Dokumentasi PyMT5 SDK

> ℹ️ **Account ID / Session ID**: Apabila menyambung melalui `Connect` / `ConnectEx`, MetaRPC secara automatik menjana GUID sesi terminal dan mengembalikannya dalam `terminalInstanceGuid`. Tiada keperluan untuk memanggil `GetId` atau membekalkan pengepala `id` sebelum menyambung. Panggilan berikutnya (seperti langganan atau permintaan order) menggunakan session ID ini secara automatik.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python lengkap untuk automasi dagangan MetaTrader 5 melalui gRPC &amp; REST — sambung, striming tick langsung, dan laksanakan dagangan dari mana-mana aplikasi Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">Lapisan API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ Protokol REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">Terminal Awan</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">Runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Mula</div>
      <div class="hx-gcTitle">Permulaan Pantas</div>
      <p class="hx-gcDesc">Projek pertama anda dari awal dalam 10 minit. Sambung, baca baki anda, buka satu dagangan.</p>
      <div class="hx-gcCount">10 min · amali</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Belajar</div>
      <div class="hx-gcTitle">Bermula</div>
      <p class="hx-gcDesc">Baharu di sini? Mulakan dengan persediaan, konfigurasi dan gambaran keseluruhan tentang cara SDK disusun.</p>
      <div class="hx-gcCount">persediaan · gambaran keseluruhan</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Seni Bina</div>
      <div class="hx-gcTitle">Peta Projek</div>
      <p class="hx-gcDesc">Gambaran keseluruhan seni bina — bagaimana lapisan peringkat rendah, peringkat pertengahan dan sugar bergabung.</p>
      <div class="hx-gcCount">struktur · lapisan</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosistem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Cerminkan satu strategi merentas akaun — bagaimana PyMT5 berpasangan dengan PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Rujukan · Peringkat rendah</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Lapisan gRPC / protobuf langsung. Kawalan maksimum ke atas setiap permintaan dan respons.</p>
      <div class="hx-gcCount">gRPC mentah · kawalan penuh</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Rujukan · Peringkat pertengahan</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Pembalut bersih di atas MT5Account dengan jenis Python asli dan kaedah mudah.</p>
      <div class="hx-gcCount">30–50% kurang kod</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Rujukan · Peringkat tinggi</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operasi satu baris, penentuan saiz berasaskan risiko dan tetapan lalai pintar untuk strategi pantas.</p>
      <div class="hx-gcCount">satu baris · penentuan saiz risiko</div>
    </div>
  </a>

</div>

</div>
