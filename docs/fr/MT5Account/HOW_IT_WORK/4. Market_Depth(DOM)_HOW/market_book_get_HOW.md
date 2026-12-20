## market_book_get — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `market_book_get()` pour obtenir **l'instantané actuel de la profondeur de marché (DOM)** et effectuer des **calculs de liquidité personnalisés** par côté BUY et SELL.

Dans ce scénario, le DOM est utilisé comme source de l'état instantané du marché, tandis que toute l'analyse et l'interprétation sont effectuées du côté client.

---

## Signature de la méthode

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* la méthode est asynchrone et appelée avec `await`
* renvoie **l'instantané actuel du DOM**, et non un stream de mises à jour
* n'agrège ni n'analyse les données
* suppose que l'abonnement au DOM est déjà ouvert

---

## 🧩 Exemple de code — Calculer la liquidité totale

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. Ouvrir le DOM
        await account.market_book_add(symbol)

        # 2. Obtenir un instantané actuel du DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Calculer le volume total par côté
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITÉ] {symbol}")
        print(f"  Niveaux totaux du DOM : {len(dom_data.mql_book_infos)}")
        print(f"  Volume du côté BUY : {buy_volume:.2f} lots")
        print(f"  Volume du côté SELL : {sell_volume:.2f} lots")
        print(f"  Volume total : {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY : {buy_percent:.1f}% | SELL : {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Forte liquidité du côté BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Forte liquidité du côté SELL")
            else:
                print("  [SIGNAL] Liquidité équilibrée")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Cet exemple montre un calcul complet de liquidité au niveau utilisateur, basé sur les données du DOM.

---

## 🟢 Explication détaillée

---

### 1️⃣ Ouvrir le DOM

```python
await account.market_book_add(symbol)
```

À cette étape :

* le terminal commence à maintenir le carnet d'ordres du symbole
* sans cet appel, `market_book_get` peut renvoyer des données vides

---

### 2️⃣ Obtenir un instantané du DOM

```python
dom_data = await account.market_book_get(symbol)
```

La méthode renvoie :

* une liste de niveaux d'ordres `mql_book_infos`
* chaque élément représente un niveau du carnet d'ordres

Il s'agit d'**un instantané instantané**, et non d'un stream.

---

### 3️⃣ Séparer les ordres par côté

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Le type d'ordre détermine le côté du marché :

* SELL — offres de liquidité
* BUY — demande de liquidité

L'interprétation du type est effectuée par l'utilisateur.

---

### 4️⃣ Agrégation des volumes

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

À cette étape :

* les volumes sont additionnés par côté
* l'API n'effectue pas l'agrégation

---

### 5️⃣ Analyse au niveau utilisateur

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Les valeurs seuils :

* sont choisies par l'utilisateur
* n'ont pas de valeurs fixes dans l'API

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`market_book_get()`** :

* renvoie l'état actuel du carnet d'ordres
* ne conserve pas d'historique
* ne calcule pas la liquidité
* ne génère pas de signaux

**Le code utilisateur** :

* agrège les volumes
* calcule les pourcentages
* interprète l'équilibre entre l'offre et la demande

---

## Résumé

Cet exemple illustre le schéma d'analyse du DOM :

> **obtenir l'instantané du carnet d'ordres → agréger les niveaux → évaluer la liquidité → tirer des conclusions**

La méthode `market_book_get()` fournit les données brutes du DOM, tandis que toute l'analyse et les signaux sont entièrement construits du côté utilisateur.
