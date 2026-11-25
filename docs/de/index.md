---
hide:
  - navigation
  - toc
---

# PyMT5 SDK Dokumentation

> ℹ️ **Account ID / Session ID**: Beim Verbinden über `Connect` / `ConnectEx` generiert MetaRPC automatisch eine Terminal-Session-GUID und gibt sie in `terminalInstanceGuid` zurück. Es ist nicht nötig, `GetId` aufzurufen oder vor dem Verbinden einen `id`-Header zu übergeben. Nachfolgende Aufrufe (etwa Abonnements oder Order-Anfragen) verwenden diese Session-ID automatisch.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Vollständiges Python SDK für die Handelsautomatisierung in MetaTrader 5 über gRPC &amp; REST — verbinden, Live-Ticks streamen und Trades aus jeder Python-Anwendung ausführen.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-Schichten</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST-Protokoll</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">Cloud-Terminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">Laufzeitumgebung</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Erste Schritte</div>
      <div class="hx-gcTitle">Schnellstart</div>
      <p class="hx-gcDesc">Ihr erstes Projekt von Grund auf in 10 Minuten. Verbinden, Kontostand lesen, einen Trade platzieren.</p>
      <div class="hx-gcCount">10 Min · praktisch</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Lernen</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Neu hier? Beginnen Sie mit Einrichtung, Konfiguration und einer Übersicht, wie das SDK aufgebaut ist.</p>
      <div class="hx-gcCount">Einrichtung · Übersicht</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architektur</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Architekturübersicht — wie die Low-Level-, Mid-Level- und Sugar-Schichten zusammenpassen.</p>
      <div class="hx-gcCount">Struktur · Schichten</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ökosystem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Spiegeln Sie eine Strategie über Konten hinweg — wie PyMT5 mit PyCopier zusammenspielt (Master → Follower).</p>
      <div class="hx-gcCount">Copier · Master → Follower</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referenz · Low-Level</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Direkte gRPC-/protobuf-Schicht. Maximale Kontrolle über jede Anfrage und Antwort.</p>
      <div class="hx-gcCount">reines gRPC · volle Kontrolle</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referenz · Mid-Level</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Saubere Wrapper-Schicht über MT5Account mit nativen Python-Typen und Komfortmethoden.</p>
      <div class="hx-gcCount">30–50 % weniger Code</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referenz · High-Level</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operationen in einer Zeile, risikobasierte Volumenberechnung und intelligente Standardwerte für schnelle Strategien.</p>
      <div class="hx-gcCount">Einzeiler · Risiko-Sizing</div>
    </div>
  </a>

</div>

</div>
