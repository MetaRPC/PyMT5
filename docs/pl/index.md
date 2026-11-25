---
hide:
  - navigation
  - toc
---

# Dokumentacja SDK PyMT5

> ℹ️ **Account ID / Session ID**: Podczas łączenia przez `Connect` / `ConnectEx` MetaRPC automatycznie generuje GUID sesji terminala i zwraca go w `terminalInstanceGuid`. Nie trzeba wywoływać `GetId` ani podawać nagłówka `id` przed połączeniem. Kolejne wywołania (np. subskrypcje lub zlecenia) używają tego ID sesji automatycznie.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Kompletny SDK Python do automatyzacji handlu na MetaTrader 5 przez gRPC &amp; REST — łącz się, strumieniuj ticki na żywo i realizuj zlecenia z dowolnej aplikacji Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">warstwy API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protokół REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal w chmurze</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">środowisko</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Zacznij</div>
      <div class="hx-gcTitle">Szybki start</div>
      <p class="hx-gcDesc">Twój pierwszy projekt od zera w 10 minut. Połącz się, odczytaj saldo, złóż zlecenie.</p>
      <div class="hx-gcCount">10 min · praktyka</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Naucz się</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Nowy tutaj? Zacznij od instalacji, konfiguracji i przeglądu struktury SDK.</p>
      <div class="hx-gcCount">instalacja · przegląd</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architektura</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Przegląd architektury — jak łączą się warstwy niska, średnia i sugar.</p>
      <div class="hx-gcCount">struktura · warstwy</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ekosystem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Odwzoruj strategię między kontami — jak PyMT5 współpracuje z PyCopier (master → followers).</p>
      <div class="hx-gcCount">kopiarka · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Dokumentacja · Niski poziom</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Bezpośrednia warstwa gRPC / protobuf. Maksymalna kontrola nad każdym żądaniem i odpowiedzią.</p>
      <div class="hx-gcCount">czysty gRPC · pełna kontrola</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Dokumentacja · Średni poziom</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Czysty wrapper nad MT5Account z natywnymi typami Python i wygodnymi metodami.</p>
      <div class="hx-gcCount">30–50% mniej kodu</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Dokumentacja · Wysoki poziom</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operacje w jednej linii, dobór wielkości wg ryzyka i inteligentne domyślne ustawienia.</p>
      <div class="hx-gcCount">jedna linia · wg ryzyka</div>
    </div>
  </a>

</div>

</div>
