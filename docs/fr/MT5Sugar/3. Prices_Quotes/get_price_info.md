# Obtenir les informations complètes sur le prix (`get_price_info`)

> **Méthode Sugar :** retourne les données de prix complètes (BID, ASK, spread, timestamp) en un seul appel.

**Informations sur l'API :**

* **Méthode :** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Retourne :** la dataclass `PriceInfo` avec bid, ask, spread, time, symbol
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Nom du symbole (utilise le défaut si non spécifié) |

---

## Valeur de retour

| Champ | Type | Description |
|-------|------|-------------|
| `symbol` | `str` | Nom du symbole |
| `bid` | `float` | Prix BID actuel (prix de vente) |
| `ask` | `float` | Prix ASK actuel (prix d'achat) |
| `spread` | `float` | Spread actuel (ask - bid) |
| `time` | `datetime` | Timestamp du prix |

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Récupère les données de tick complètes depuis le terminal MT5
- Calcule le spread automatiquement
- Retourne une dataclass PriceInfo structurée
- Utilise le symbole par défaut si non spécifié

**Comportements clés :**

- Lève `ValueError` si aucun symbole n'est spécifié et qu'aucun défaut n'est défini
- Retourne des données de marché en temps réel
- Le spread est calculé (et non issu du champ spread du terminal)

---

## ⚡ Sous le capot

```
MT5Sugar.get_price_info()
    ↓ appelle
MT5Service.get_symbol_tick()
    ↓ appelle
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar valide le symbole (utilise le défaut ou lève une erreur)
2. Le service récupère le tick via la couche Account
3. Le compte envoie la requête gRPC au terminal
4. Sugar enveloppe le résultat dans la dataclass PriceInfo avec le spread calculé

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Quand l'utiliser

**Utilisez `get_price_info()` lorsque :**

- Vous avez besoin d'un instantané complet du prix avec timestamp
- Vous construisez des systèmes de surveillance des prix
- Vous devez journaliser les données de prix avec l'heure exacte
- Vous voulez des données structurées plutôt que des appels séparés

**Ne l'utilisez pas lorsque :**

- Vous n'avez besoin que du BID ou de l'ASK (utilisez `get_bid()` ou `get_ask()`)
- Vous n'avez besoin que du spread (utilisez `get_spread()`)
- Vous avez besoin de mises à jour en streaming (utilisez plutôt le streaming du profit des positions)

---

## 🔗 Exemples

### Exemple 1 : Informations de prix de base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir les infos de prix complètes
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Time: {price.time}")

    await sugar.disconnect()

# Sortie :
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### Exemple 2 : Prix pour un symbole précis

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir les prix de plusieurs symboles
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Exemple 3 : Système de journalisation des prix

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Journaliser les prix toutes les 5 secondes
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Pièges courants

**Piège 1 : Aucun symbole par défaut défini**
```python
# ERREUR : aucun symbole spécifié
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Lève une ValueError
```

**Solution :** spécifiez toujours un symbole ou définissez un défaut
```python
# Option 1 : définir un défaut
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Option 2 : le passer explicitement
price = await sugar.get_price_info("EURUSD")
```

**Piège 2 : Utiliser des données de prix périmées**
```python
# Le prix est un instantané, il ne se met pas à jour en direct
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Affiche le vieux prix d'il y a 60 secondes
```

**Solution :** récupérez toujours des données fraîches avant utilisation
```python
# Obtenir un nouvel instantané au besoin
price = await sugar.get_price_info()
print(price.bid)  # Prix actuel
```

---

## Astuces de pro

**Astuce 1 : Données structurées pour un accès facile**

```python
price = await sugar.get_price_info()

# Accès propre à tous les champs
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Astuce 2 : Utiliser pour la validation du prix**

```python
price = await sugar.get_price_info()

# Vérifier si le spread est trop large
if price.spread > 0.0005:  # 5 pips pour EURUSD
    print(f"Attention : spread large détecté ({price.spread})")
```

**Astuce 3 : Combiner avec les infos du symbole**

```python
# Obtenir le prix et calculer dans la devise du compte
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Utiliser le prix avec les décimales du symbole pour un formatage correct
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Voir aussi

- [get_bid](get_bid.md) - Obtenir uniquement le prix BID
- [get_ask](get_ask.md) - Obtenir uniquement le prix ASK
- [get_spread](get_spread.md) - Obtenir uniquement le spread
- [wait_for_price](wait_for_price.md) - Attendre une mise à jour du prix avec délai
