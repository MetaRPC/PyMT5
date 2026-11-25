---
hide:
  - navigation
  - toc
---

# PyMT5 SDK-dokumentation

> ℹ️ **Account ID / Session ID**: Vid anslutning via `Connect` / `ConnectEx` genererar MetaRPC automatiskt ett terminalsessions-GUID och returnerar det i `terminalInstanceGuid`. Du behöver inte anropa `GetId` eller ange en `id`-header före anslutning. Efterföljande anrop (som prenumerationer eller orderförfrågningar) använder detta sessions-ID automatiskt.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Komplett Python-SDK för handelsautomation i MetaTrader 5 via gRPC &amp; REST — anslut, strömma live-tickar och utför affärer från valfri Python-applikation.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-lager</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST-protokoll</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">molnterminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">körmiljö</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Kom igång</div>
      <div class="hx-gcTitle">Snabbstart</div>
      <p class="hx-gcDesc">Ditt första projekt från grunden på 10 minuter. Anslut, läs saldot, lägg en order.</p>
      <div class="hx-gcCount">10 min · praktiskt</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Lär dig</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Ny här? Börja med installation, konfiguration och en översikt av hur SDK:n är uppbyggd.</p>
      <div class="hx-gcCount">installation · översikt</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arkitektur</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Arkitekturöversikt — hur låg-, mellan- och sugar-lagren hänger ihop.</p>
      <div class="hx-gcCount">struktur · lager</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosystem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Spegla en strategi mellan konton — hur PyMT5 kombineras med PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referens · Låg nivå</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Direkt gRPC / protobuf-lager. Maximal kontroll över varje förfrågan och svar.</p>
      <div class="hx-gcCount">rå gRPC · full kontroll</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referens · Mellannivå</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Ren wrapper över MT5Account med inbyggda Python-typer och bekväma metoder.</p>
      <div class="hx-gcCount">30–50% mindre kod</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referens · Hög nivå</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Enradsoperationer, riskbaserad storlek och smarta standardvärden.</p>
      <div class="hx-gcCount">enrad · riskstorlek</div>
    </div>
  </a>

</div>

</div>
