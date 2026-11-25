---
hide:
  - navigation
  - toc
---

# Dokumentace SDK PyMT5

> ℹ️ **Account ID / Session ID**: Při připojení přes `Connect` / `ConnectEx` MetaRPC automaticky vygeneruje GUID relace terminálu a vrátí jej v `terminalInstanceGuid`. Není třeba volat `GetId` ani posílat hlavičku `id` před připojením. Následná volání (jako odběry nebo příkazy) používají toto ID relace automaticky.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Kompletní Python SDK pro automatizaci obchodování na MetaTrader 5 přes gRPC &amp; REST — připojte se, streamujte živé ticky a provádějte obchody z jakékoli aplikace v Pythonu.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">vrstvy API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protokol REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">cloudový terminál</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">běhové prostředí</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Začněte</div>
      <div class="hx-gcTitle">Rychlý start</div>
      <p class="hx-gcDesc">Váš první projekt od nuly za 10 minut. Připojte se, přečtěte zůstatek, zadejte obchod.</p>
      <div class="hx-gcCount">10 min · prakticky</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Učte se</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Nováček? Začněte instalací, konfigurací a přehledem struktury SDK.</p>
      <div class="hx-gcCount">instalace · přehled</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architektura</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Přehled architektury — jak do sebe zapadají vrstvy nízká, střední a sugar.</p>
      <div class="hx-gcCount">struktura · vrstvy</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosystém</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Zrcadlete strategii mezi účty — jak PyMT5 spolupracuje s PyCopier (master → followers).</p>
      <div class="hx-gcCount">kopírovač · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reference · Nízká úroveň</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Přímá vrstva gRPC / protobuf. Maximální kontrola nad každým požadavkem a odpovědí.</p>
      <div class="hx-gcCount">čisté gRPC · plná kontrola</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reference · Střední úroveň</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Čistý wrapper nad MT5Account s nativními typy Pythonu a pohodlnými metodami.</p>
      <div class="hx-gcCount">o 30–50% méně kódu</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Reference · Vysoká úroveň</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Jednořádkové operace, dimenzování podle rizika a chytré výchozí hodnoty.</p>
      <div class="hx-gcCount">jeden řádek · dle rizika</div>
    </div>
  </a>

</div>

</div>
