---
hide:
  - navigation
  - toc
---

# PyMT5 SDK -dokumentaatio

> ℹ️ **Account ID / Session ID**: Yhdistettäessä `Connect` / `ConnectEx` -kutsulla MetaRPC luo automaattisesti päätteen istunnon GUID:n ja palauttaa sen kentässä `terminalInstanceGuid`. Sinun ei tarvitse kutsua `GetId`-metodia tai antaa `id`-otsaketta ennen yhdistämistä. Seuraavat kutsut (kuten tilaukset tai toimeksiannot) käyttävät tätä istunto-ID:tä automaattisesti.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Täydellinen Python-SDK MetaTrader 5 -kaupankäynnin automatisointiin gRPC &amp; REST -yhteyksillä — yhdistä, suoratoista live-tickejä ja toteuta kauppoja mistä tahansa Python-sovelluksesta.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-kerrokset</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST-protokolla</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">pilvipääte</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">ajoympäristö</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Aloita</div>
      <div class="hx-gcTitle">Pika-aloitus</div>
      <p class="hx-gcDesc">Ensimmäinen projektisi alusta 10 minuutissa. Yhdistä, lue saldo, tee toimeksianto.</p>
      <div class="hx-gcCount">10 min · käytäntö</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Opi</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Uusi täällä? Aloita asennuksesta, määrityksistä ja yleiskatsauksesta SDK:n rakenteeseen.</p>
      <div class="hx-gcCount">asennus · yleiskatsaus</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arkkitehtuuri</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Arkkitehtuurin yleiskatsaus — miten matala, keski- ja sugar-kerros sopivat yhteen.</p>
      <div class="hx-gcCount">rakenne · kerrokset</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosysteemi</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Peilaa strategia tilien välillä — miten PyMT5 toimii PyCopierin kanssa (master → followers).</p>
      <div class="hx-gcCount">kopioija · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Viite · Matala taso</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Suora gRPC / protobuf -kerros. Maksimaalinen hallinta jokaiseen pyyntöön ja vastaukseen.</p>
      <div class="hx-gcCount">raaka gRPC · täysi hallinta</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Viite · Keskitaso</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Siisti kääre MT5Accountin päälle natiiveilla Python-tyypeillä ja kätevillä metodeilla.</p>
      <div class="hx-gcCount">30–50% vähemmän koodia</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Viite · Korkea taso</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Yhden rivin operaatiot, riskipohjainen koko ja älykkäät oletukset.</p>
      <div class="hx-gcCount">yksi rivi · riskikoko</div>
    </div>
  </a>

</div>

</div>
