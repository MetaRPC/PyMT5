---
hide:
  - navigation
  - toc
---

# Dokumentasyon ng PyMT5 SDK

> ℹ️ **Account ID / Session ID**: Kapag kumokonekta sa pamamagitan ng `Connect` / `ConnectEx`, awtomatikong gumagawa ang MetaRPC ng terminal session GUID at ibinabalik ito sa `terminalInstanceGuid`. Hindi mo kailangang tawagin ang `GetId` o magbigay ng `id` header bago kumonekta. Ang mga susunod na tawag (tulad ng mga subscription o order request) ay awtomatikong gumagamit ng session ID na ito.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Kumpletong Python SDK para sa automation ng trading sa MetaTrader 5 sa pamamagitan ng gRPC &amp; REST — kumonekta, mag-stream ng live na ticks, at mag-execute ng mga trade mula sa anumang Python application.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">mga layer ng API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST protocol</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">cloud terminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Magsimula</div>
      <div class="hx-gcTitle">Mabilis na simula</div>
      <p class="hx-gcDesc">Ang iyong unang proyekto mula sa simula sa loob ng 10 minuto. Kumonekta, basahin ang balanse, maglagay ng trade.</p>
      <div class="hx-gcCount">10 min · praktikal</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Matuto</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Bago rito? Magsimula sa setup, configuration at pangkalahatang-ideya ng pagkakaayos ng SDK.</p>
      <div class="hx-gcCount">setup · pangkalahatan</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arkitektura</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Pangkalahatang-ideya ng arkitektura — kung paano nagkakasya ang low-level, mid-level at sugar na layer.</p>
      <div class="hx-gcCount">istruktura · mga layer</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosistema</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">I-mirror ang isang strategy sa iba't ibang account — paano nagpapares ang PyMT5 sa PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reperensya · Low-level</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Direktang gRPC / protobuf layer. Pinakamataas na kontrol sa bawat request at response.</p>
      <div class="hx-gcCount">raw gRPC · buong kontrol</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reperensya · Mid-level</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Malinis na wrapper sa MT5Account na may native na Python types at maginhawang mga method.</p>
      <div class="hx-gcCount">30–50% mas kaunting code</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reperensya · High-level</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Mga one-liner na operasyon, risk-based sizing at matatalinong default.</p>
      <div class="hx-gcCount">one-liner · batay sa risk</div>
    </div>
  </a>

</div>

</div>
