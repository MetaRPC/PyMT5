---
hide:
  - navigation
  - toc
---

# Documentația SDK PyMT5

> ℹ️ **Account ID / Session ID**: La conectarea prin `Connect` / `ConnectEx`, MetaRPC generează automat un GUID de sesiune a terminalului și îl returnează în `terminalInstanceGuid`. Nu este nevoie să apelați `GetId` sau să furnizați un antet `id` înainte de conectare. Apelurile ulterioare (precum abonamentele sau cererile de ordine) folosesc automat acest ID de sesiune.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python complet pentru automatizarea tranzacționării pe MetaTrader 5 prin gRPC &amp; REST — conectați-vă, transmiteți tick-uri live și executați tranzacții din orice aplicație Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">straturi API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protocol REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal cloud</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">mediu de execuție</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Începeți</div>
      <div class="hx-gcTitle">Start rapid</div>
      <p class="hx-gcDesc">Primul tău proiect de la zero în 10 minute. Conectează-te, citește soldul, plasează o tranzacție.</p>
      <div class="hx-gcCount">10 min · practic</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Învață</div>
      <div class="hx-gcTitle">Primii pași</div>
      <p class="hx-gcDesc">Nou aici? Începe cu instalarea, configurarea și o privire de ansamblu asupra structurii SDK.</p>
      <div class="hx-gcCount">instalare · prezentare</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arhitectură</div>
      <div class="hx-gcTitle">Harta proiectului</div>
      <p class="hx-gcDesc">Prezentare a arhitecturii — cum se îmbină straturile jos, mediu și sugar.</p>
      <div class="hx-gcCount">structură · straturi</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ecosistem</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Oglindește o strategie între conturi — cum se combină PyMT5 cu PyCopier (master → followers).</p>
      <div class="hx-gcCount">copiator · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referință · Nivel jos</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Strat gRPC / protobuf direct. Control maxim asupra fiecărei cereri și răspuns.</p>
      <div class="hx-gcCount">gRPC brut · control total</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referință · Nivel mediu</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Wrapper curat peste MT5Account cu tipuri Python native și metode comode.</p>
      <div class="hx-gcCount">cu 30–50% mai puțin cod</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referință · Nivel înalt</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operații pe o linie, dimensionare după risc și valori implicite inteligente.</p>
      <div class="hx-gcCount">o linie · după risc</div>
    </div>
  </a>

</div>

</div>
