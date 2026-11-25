---
hide:
  - navigation
  - toc
---

# PyMT5 SDK-documentatie

> ℹ️ **Account ID / Session ID**: Bij verbinden via `Connect` / `ConnectEx` genereert MetaRPC automatisch een terminal-sessie-GUID en geeft die terug in `terminalInstanceGuid`. Je hoeft `GetId` niet aan te roepen of een `id`-header mee te sturen vóór het verbinden. Volgende aanroepen (zoals abonnementen of orderverzoeken) gebruiken dit sessie-ID automatisch.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Volledige Python-SDK voor MetaTrader 5-handelsautomatisering via gRPC &amp; REST — verbind, stream live ticks en voer orders uit vanuit elke Python-toepassing.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-lagen</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST-protocol</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">cloudterminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Aan de slag</div>
      <div class="hx-gcTitle">Snelstart</div>
      <p class="hx-gcDesc">Je eerste project vanaf nul in 10 minuten. Verbind, lees je saldo, plaats een order.</p>
      <div class="hx-gcCount">10 min · praktisch</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Leren</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Nieuw hier? Begin met installatie, configuratie en een overzicht van de SDK-opbouw.</p>
      <div class="hx-gcCount">installatie · overzicht</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architectuur</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Architectuuroverzicht — hoe de low-level-, mid-level- en sugar-lagen samenkomen.</p>
      <div class="hx-gcCount">structuur · lagen</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ecosysteem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Spiegel een strategie tussen accounts — hoe PyMT5 samenwerkt met PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referentie · Low-level</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Directe gRPC / protobuf-laag. Maximale controle over elk verzoek en antwoord.</p>
      <div class="hx-gcCount">ruwe gRPC · volledige controle</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referentie · Mid-level</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Nette wrapper over MT5Account met native Python-types en handige methoden.</p>
      <div class="hx-gcCount">30–50% minder code</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referentie · High-level</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Eén-regel-operaties, risicogebaseerde sizing en slimme standaardwaarden.</p>
      <div class="hx-gcCount">één regel · risico-sizing</div>
    </div>
  </a>

</div>

</div>
