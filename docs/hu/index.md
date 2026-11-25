---
hide:
  - navigation
  - toc
---

# PyMT5 SDK dokumentáció

> ℹ️ **Account ID / Session ID**: A `Connect` / `ConnectEx` hívással való csatlakozáskor a MetaRPC automatikusan létrehoz egy terminál-munkamenet GUID-ot, és azt a `terminalInstanceGuid` mezőben adja vissza. Nem kell meghívni a `GetId`-t, és nem kell `id` fejlécet megadni csatlakozás előtt. A további hívások (például feliratkozások vagy megbízások) automatikusan ezt a munkamenet-azonosítót használják.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Teljes Python SDK a MetaTrader 5 kereskedés automatizálásához gRPC &amp; REST felett — csatlakozz, streamelj élő tickeket, és hajts végre ügyleteket bármely Python alkalmazásból.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-rétegek</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST protokoll</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">felhőterminál</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">futtatókörnyezet</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Kezdés</div>
      <div class="hx-gcTitle">Gyors kezdés</div>
      <p class="hx-gcDesc">Első projekted a nulláról 10 perc alatt. Csatlakozz, olvasd ki az egyenleget, nyiss ügyletet.</p>
      <div class="hx-gcCount">10 perc · gyakorlat</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Tanulás</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Új vagy itt? Kezdd a telepítéssel, konfigurációval és az SDK felépítésének áttekintésével.</p>
      <div class="hx-gcCount">telepítés · áttekintés</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architektúra</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Architektúra-áttekintés — hogyan illeszkedik az alacsony, közepes és sugar réteg.</p>
      <div class="hx-gcCount">struktúra · rétegek</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ökoszisztéma</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Tükrözz egy stratégiát számlák között — hogyan párosul a PyMT5 a PyCopierrel (master → followers).</p>
      <div class="hx-gcCount">másoló · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hivatkozás · Alacsony szint</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Közvetlen gRPC / protobuf réteg. Maximális kontroll minden kérés és válasz felett.</p>
      <div class="hx-gcCount">nyers gRPC · teljes kontroll</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hivatkozás · Középszint</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Letisztult wrapper az MT5Account felett natív Python típusokkal és kényelmes metódusokkal.</p>
      <div class="hx-gcCount">30–50%-kal kevesebb kód</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hivatkozás · Magas szint</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Egysoros műveletek, kockázatalapú méretezés és okos alapértelmezések.</p>
      <div class="hx-gcCount">egysoros · kockázat szerint</div>
    </div>
  </a>

</div>

</div>
