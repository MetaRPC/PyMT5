---
hide:
  - navigation
  - toc
---

# Dokumentasi SDK PyMT5

> ℹ️ **Account ID / Session ID**: Semasa menyambung melalui `Connect` / `ConnectEx`, MetaRPC menjana GUID sesi terminal secara automatik dan memulangkannya dalam `terminalInstanceGuid`. Anda tidak perlu memanggil `GetId` atau menyediakan pengepala `id` sebelum menyambung. Panggilan seterusnya (seperti langganan atau permintaan pesanan) menggunakan ID sesi ini secara automatik.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python lengkap untuk automasi dagangan MetaTrader 5 melalui gRPC &amp; REST — sambung, strim tick langsung dan laksanakan dagangan dari mana-mana aplikasi Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">lapisan API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protokol REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal awan</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">persekitaran larian</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Mula</div>
      <div class="hx-gcTitle">Mula pantas</div>
      <p class="hx-gcDesc">Projek pertama anda dari awal dalam 10 minit. Sambung, baca baki, buka dagangan.</p>
      <div class="hx-gcCount">10 min · praktikal</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Belajar</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Baru di sini? Mulakan dengan pemasangan, konfigurasi dan gambaran keseluruhan struktur SDK.</p>
      <div class="hx-gcCount">pemasangan · gambaran</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Seni bina</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Gambaran seni bina — bagaimana lapisan rendah, pertengahan dan sugar bergabung.</p>
      <div class="hx-gcCount">struktur · lapisan</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosistem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Cerminkan strategi antara akaun — bagaimana PyMT5 berganding dengan PyCopier (master → followers).</p>
      <div class="hx-gcCount">penyalin · master → followers</div>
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
      <p class="hx-gcDesc">Pembalut kemas di atas MT5Account dengan jenis Python asli dan kaedah mudah.</p>
      <div class="hx-gcCount">30–50% kurang kod</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Rujukan · Peringkat tinggi</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operasi satu baris, penentuan saiz berdasarkan risiko dan lalai pintar.</p>
      <div class="hx-gcCount">satu baris · ikut risiko</div>
    </div>
  </a>

</div>

</div>
