## on_symbol_tick — Comment ça marche

---

## 📌 Vue d'ensemble

`on_symbol_tick()` est une méthode de streaming de bas niveau conçue pour recevoir **des données de tick brutes en temps réel** pour un ou plusieurs symbols.

La méthode donne accès à chaque tick du marché (bid / ask), mais **n'effectue aucun calcul et ne conserve aucun état**. Toutes les métriques dérivées, les analyses et la logique de trading sont implémentées exclusivement du côté utilisateur.

Dans cet exemple, le stream de ticks est utilisé pour **collecter des statistiques de spread bid-ask** sur une période de temps fixe.

---

## Signature de la méthode

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Caractéristiques principales :

* méthode de streaming asynchrone (`async for`)
* renvoie un stream de mises à jour de ticks
* ne dispose d'aucun mécanisme d'arrêt intégré
* la durée de vie est entièrement contrôlée par l'utilisateur

---

## 🧩 Exemple de code — Suivre les statistiques de spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Statistiques de spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol} :")
            print(f"  Ticks reçus : {len(values)}")
            print(f"  Spread moyen : {avg_spread * 10000:.1f} pips")
            print(f"  Spread min : {min(values) * 10000:.1f} pips")
            print(f"  Spread max : {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Préparer le stockage des données

```python
spreads = defaultdict(list)
```

Une structure est créée pour accumuler les données utilisateur :

* clé — nom du symbole de trading
* valeur — liste des valeurs de spread enregistrées

La méthode `on_symbol_tick()` **n'agrège ni ne conserve d'historique**, donc toutes les statistiques sont collectées manuellement.

---

### 2️⃣ Gérer la durée de vie du stream

```python
cancel_event = asyncio.Event()
```

Le stream ne dispose d'aucun mécanisme de terminaison intégré.

La durée de vie du stream est entièrement contrôlée par l'utilisateur via `cancellation_event`.

---

### 3️⃣ Terminaison basée sur un minuteur asynchrone

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Coroutine auxiliaire :

* s'exécute en parallèle du traitement des ticks
* attend l'intervalle de temps spécifié
* termine correctement le stream sans exception

---

### 4️⃣ S'abonner au stream de ticks

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

À cette étape :

* un abonnement est créé pour les symbols spécifiés
* le serveur commence à envoyer des mises à jour de ticks
* chaque itération de la boucle correspond à un tick du marché

La méthode renvoie un **stream d'événements**, et non l'état du marché.

---

### 5️⃣ Traitement des ticks du côté utilisateur

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

C'est ici que s'exécute toute la logique métier :

* calcul des valeurs dérivées
* agrégation des données
* préparation des analyses

L'API agit exclusivement comme source de données dans ce processus.

---

### 6️⃣ Terminaison du stream et post-traitement

Une fois `cancel_event` déclenché :

* le stream de données se termine correctement
* le code utilisateur passe à l'analyse
* tous les calculs nécessaires sont effectués

---

### 7️⃣ Post-traitement et affichage des statistiques

```python
print("\n=== Statistiques de spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol} :")
    print(f"  Ticks reçus : {len(values)}")
    print(f"  Spread moyen : {avg_spread * 10000:.1f} pips")
    print(f"  Spread min : {min(values) * 10000:.1f} pips")
    print(f"  Spread max : {max(values) * 10000:.1f} pips")
```

À cette étape, le stream est déjà terminé, et le code travaille **exclusivement avec les données accumulées**.

Ce qui suit est effectué ici :

* parcours de tous les symbols pour lesquels des ticks ont été reçus
* analyse des valeurs de spread collectées
* calcul des métriques agrégées

---

#### Nombre de ticks reçus

```python
len(values)
```

Indique :

* combien d'événements de marché ont été reçus
* la densité réelle du stream
* une évaluation indirecte de la liquidité du symbole pour la période sélectionnée

---

#### Spread moyen

```python
avg_spread = sum(values) / len(values)
```

La valeur moyenne est calculée **après la fin du stream** :

* l'API ne fournit pas d'agrégats prêts à l'emploi
* les calculs sont effectués du côté utilisateur
* la formule peut être modifiée selon les besoins

Conversion en pips :

```python
avg_spread * 10000
```

— il s'agit d'une convention utilisateur, et non d'une fonction de l'API.

---

#### Spread minimum et maximum

```python
min(values)
max(values)
```

Permet de :

* évaluer la plage de fluctuation du spread
* identifier les valeurs extrêmes
* comparer le comportement de différents symbols

---

## Modèle de responsabilité final

**`on_symbol_tick()`** :

* livre des événements de marché bruts
* n'interprète pas les données
* ne gère pas la durée de vie
* ne conserve pas d'historique

**Le code utilisateur** :

* gère l'abonnement
* détermine la durée de traitement
* calcule les métriques
* construit des analyses ou des stratégies

---

## Résumé

Cet exemple illustre le schéma de streaming de données brutes :

**s'abonner → recevoir les ticks bruts → accumuler les données → calculer les statistiques**

Points clés :

* `on_symbol_tick()` livre des ticks de marché bruts (bid/ask), et non des métriques dérivées
* chaque tick est un événement de marché atomique
* le code utilisateur est responsable de :
  * stocker l'historique des ticks
  * calculer les valeurs dérivées (spread, moyennes, min/max)
  * déterminer la durée de vie du stream
  * post-traiter les données accumulées

L'API agit uniquement comme source de données, tandis que toute l'analyse, l'agrégation et l'interprétation restent entièrement du côté utilisateur.
