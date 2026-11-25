---
hide:
  - navigation
  - toc
---

# Documentazione dell'SDK PyMT5

> ℹ️ **Account ID / Session ID**: Durante la connessione tramite `Connect` / `ConnectEx`, MetaRPC genera automaticamente un GUID di sessione del terminale e lo restituisce in `terminalInstanceGuid`. Non è necessario chiamare `GetId` né fornire un header `id` prima di connettersi. Le chiamate successive (come sottoscrizioni o richieste di ordini) usano automaticamente questo ID di sessione.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python completo per l'automazione del trading su MetaTrader 5 via gRPC &amp; REST — connettiti, trasmetti tick in tempo reale ed esegui operazioni da qualsiasi applicazione Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">livelli API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protocollo REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminale cloud</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Inizia</div>
      <div class="hx-gcTitle">Avvio rapido</div>
      <p class="hx-gcDesc">Il tuo primo progetto da zero in 10 minuti. Connettiti, leggi il saldo, apri un'operazione.</p>
      <div class="hx-gcCount">10 min · pratico</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Impara</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Nuovo qui? Inizia con installazione, configurazione e una panoramica dell'organizzazione dell'SDK.</p>
      <div class="hx-gcCount">setup · panoramica</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architettura</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Panoramica dell'architettura — come si combinano i livelli basso, intermedio e sugar.</p>
      <div class="hx-gcCount">struttura · livelli</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ecosistema</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Replica una strategia tra account — come PyMT5 si abbina a PyCopier (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Riferimento · Basso livello</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Livello gRPC / protobuf diretto. Massimo controllo su ogni richiesta e risposta.</p>
      <div class="hx-gcCount">gRPC grezzo · controllo totale</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Riferimento · Livello intermedio</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Wrapper pulito su MT5Account con tipi Python nativi e metodi comodi.</p>
      <div class="hx-gcCount">30–50% di codice in meno</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Riferimento · Alto livello</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operazioni in una riga, dimensionamento per rischio e impostazioni intelligenti.</p>
      <div class="hx-gcCount">una riga · per rischio</div>
    </div>
  </a>

</div>

</div>
