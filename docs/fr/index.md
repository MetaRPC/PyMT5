---
hide:
  - navigation
  - toc
---

# Documentation du SDK PyMT5

> ℹ️ **Account ID / Session ID**: Lors de la connexion via `Connect` / `ConnectEx`, MetaRPC génère automatiquement un GUID de session de terminal et le renvoie dans `terminalInstanceGuid`. Il n'est pas nécessaire d'appeler `GetId` ni de fournir un en-tête `id` avant de se connecter. Les appels suivants (abonnements ou requêtes d'ordres) utilisent automatiquement cet ID de session.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">SDK Python complet pour l'automatisation du trading MetaTrader 5 via gRPC &amp; REST — connectez-vous, streamez les ticks en direct et exécutez des ordres depuis n'importe quelle application Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">couches d'API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protocole REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">terminal cloud</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">environnement</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Démarrer</div>
      <div class="hx-gcTitle">Démarrage rapide</div>
      <p class="hx-gcDesc">Votre premier projet de zéro en 10 minutes. Connectez-vous, lisez votre solde, passez un ordre.</p>
      <div class="hx-gcCount">10 min · pratique</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Apprendre</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Nouveau ici ? Commencez par l'installation, la configuration et un aperçu de l'organisation du SDK.</p>
      <div class="hx-gcCount">installation · aperçu</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architecture</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Aperçu de l'architecture — comment s'articulent les couches bas niveau, intermédiaire et sugar.</p>
      <div class="hx-gcCount">structure · couches</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Écosystème</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Répliquez une stratégie entre comptes — comment PyMT5 s'associe à PyCopier (master → followers).</p>
      <div class="hx-gcCount">copieur · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Référence · Bas niveau</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Couche gRPC / protobuf directe. Contrôle maximal sur chaque requête et réponse.</p>
      <div class="hx-gcCount">gRPC brut · contrôle total</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Référence · Intermédiaire</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Wrapper propre sur MT5Account avec des types Python natifs et des méthodes pratiques.</p>
      <div class="hx-gcCount">30–50% de code en moins</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Référence · Haut niveau</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Opérations en une ligne, dimensionnement par risque et valeurs par défaut intelligentes.</p>
      <div class="hx-gcCount">une ligne · par risque</div>
    </div>
  </a>

</div>

</div>
