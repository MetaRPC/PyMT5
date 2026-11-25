---
hide:
  - navigation
  - toc
---

# PyMT5 SDK-dokumentation

> ℹ️ **Account ID / Session ID**: Ved tilslutning via `Connect` / `ConnectEx` genererer MetaRPC automatisk en terminal-sessions-GUID og returnerer den i `terminalInstanceGuid`. Du behøver ikke at kalde `GetId` eller angive en `id`-header før tilslutning. Efterfølgende kald (såsom abonnementer eller ordreanmodninger) bruger dette sessions-ID automatisk.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Komplet Python-SDK til handelsautomatisering i MetaTrader 5 via gRPC &amp; REST — opret forbindelse, stream live-ticks og udfør handler fra enhver Python-applikation.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-lag</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST-protokol</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">skyterminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Kom godt i gang</div>
      <div class="hx-gcTitle">Hurtig start</div>
      <p class="hx-gcDesc">Dit første projekt fra bunden på 10 minutter. Opret forbindelse, læs saldoen, placer en ordre.</p>
      <div class="hx-gcCount">10 min · praktisk</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Lær</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Ny her? Start med installation, konfiguration og et overblik over, hvordan SDK'et er opbygget.</p>
      <div class="hx-gcCount">opsætning · overblik</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arkitektur</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Arkitekturoverblik — hvordan lav-, mellem- og sugar-lagene passer sammen.</p>
      <div class="hx-gcCount">struktur · lag</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Økosystem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Spejl en strategi mellem konti — hvordan PyMT5 kombineres med PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reference · Lavt niveau</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Direkte gRPC / protobuf-lag. Maksimal kontrol over hver forespørgsel og svar.</p>
      <div class="hx-gcCount">rå gRPC · fuld kontrol</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reference · Mellemniveau</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Ren wrapper over MT5Account med native Python-typer og praktiske metoder.</p>
      <div class="hx-gcCount">30–50% mindre kode</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reference · Højt niveau</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Enkeltlinjeoperationer, risikobaseret størrelse og smarte standardværdier.</p>
      <div class="hx-gcCount">én linje · risikostørrelse</div>
    </div>
  </a>

</div>

</div>
