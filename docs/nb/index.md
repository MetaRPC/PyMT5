---
hide:
  - navigation
  - toc
---

# PyMT5 SDK-dokumentasjon

> ℹ️ **Account ID / Session ID**: Ved tilkobling via `Connect` / `ConnectEx` genererer MetaRPC automatisk en terminal-økt-GUID og returnerer den i `terminalInstanceGuid`. Du trenger ikke å kalle `GetId` eller oppgi en `id`-header før tilkobling. Etterfølgende kall (som abonnementer eller ordreforespørsler) bruker denne økt-ID-en automatisk.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Komplett Python-SDK for handelsautomatisering i MetaTrader 5 via gRPC &amp; REST — koble til, strøm live-ticks og utfør handler fra enhver Python-applikasjon.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-lag</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST-protokoll</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">skyterminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">kjøremiljø</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Kom i gang</div>
      <div class="hx-gcTitle">Hurtigstart</div>
      <p class="hx-gcDesc">Ditt første prosjekt fra bunnen av på 10 minutter. Koble til, les saldoen, legg inn en ordre.</p>
      <div class="hx-gcCount">10 min · praktisk</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Lær</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Ny her? Start med installasjon, konfigurasjon og en oversikt over hvordan SDK-en er organisert.</p>
      <div class="hx-gcCount">oppsett · oversikt</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arkitektur</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Arkitekturoversikt — hvordan lav-, mellom- og sugar-lagene passer sammen.</p>
      <div class="hx-gcCount">struktur · lag</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Økosystem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Speil en strategi mellom kontoer — hvordan PyMT5 kombineres med PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referanse · Lavnivå</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Direkte gRPC / protobuf-lag. Maksimal kontroll over hver forespørsel og respons.</p>
      <div class="hx-gcCount">rå gRPC · full kontroll</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referanse · Mellomnivå</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Ren wrapper over MT5Account med native Python-typer og praktiske metoder.</p>
      <div class="hx-gcCount">30–50% mindre kode</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referanse · Høynivå</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Enlinjeoperasjoner, risikobasert størrelse og smarte standardverdier.</p>
      <div class="hx-gcCount">én linje · risikostørrelse</div>
    </div>
  </a>

</div>

</div>
