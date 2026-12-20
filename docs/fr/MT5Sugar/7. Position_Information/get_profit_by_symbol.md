# Obtenir le profit par symbole (`get_profit_by_symbol`)

> **Méthode Sugar :** renvoie le profit/la perte latent total d'un symbole précis.

**Informations sur l'API :**

* **Méthode :** `sugar.get_profit_by_symbol(symbol)`
* **Renvoie :** le P&L flottant total du symbole sous forme de float
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading (par exemple "EURUSD") |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `float` | P&L flottant total du symbole dans la devise du compte (positif = profit, négatif = perte) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Additionne le profit/la perte de toutes les positions du symbole spécifié
- Renvoie le P&L latent total pour ce symbole
- Renvoie 0.0 s'il n'y a aucune position pour le symbole
- Calculé dans la devise du compte

**Comportements clés :**

- Correspondance de symbole sensible à la casse
- Inclut à la fois les positions BUY et SELL
- Renvoie 0.0 s'il n'y a aucune position correspondante
- P&L flottant (latent) uniquement

---

## ⚡ Sous le capot

```
MT5Sugar.get_profit_by_symbol()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtre par symbole
    ↓ additionne pos.profit où pos.symbol == symbol
    ↓ renvoie le total
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders()
2. Sugar filtre position_infos par symbole
3. Additionne pos.profit des positions correspondantes
4. Renvoie la somme totale (0.0 s'il n'y a aucune correspondance)

**Fichiers associés :**
- Sugar : `src/pymt5/mt5_sugar.py:1383`
- Service : `src/pymt5/mt5_service.py:742`

---

## Quand l'utiliser

**Utilisez `get_profit_by_symbol()` quand :**

- Vous surveillez la performance propre à un symbole
- Vous gérez le risque par symbole
- Vous comparez la rentabilité entre symboles
- Vous appliquez des stratégies centrées sur un symbole

**À ne pas utiliser quand :**

- Vous avez besoin du profit total pour tous les symboles (utilisez `get_total_profit()`)
- Vous avez besoin du profit d'une position précise (utilisez position.profit)
- Vous avez besoin du profit réalisé (utilisez les méthodes d'historique)

---

## 🔗 Exemples

### Exemple 1 : P&L de base par symbole

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir le profit pour EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"Profit EURUSD : ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"Perte EURUSD : ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD au seuil de rentabilité ou aucune position")
```

### Exemple 2 : comparer la performance des symboles

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Performance par symbole :")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "profit" if profit > 0 else "perte"
            print(f"  {symbol} : ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol} : aucune position")
```

### Exemple 3 : stop loss propre à un symbole

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Fermer EURUSD si la perte dépasse $50

    # Ouvrir des positions EURUSD
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Surveillance de {symbol} pour une perte max de ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L {symbol} : ${profit:.2f}")

        if profit <= max_loss:
            print(f"Perte max atteinte, fermeture de toutes les positions {symbol}")

            # Fermer toutes les positions du symbole
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} positions {symbol} fermées")
            break

        await asyncio.sleep(5)
```

---

## Pièges courants

**Piège 1 : symbole sensible à la casse**
```python
# ERREUR : la casse du symbole compte
profit = await sugar.get_profit_by_symbol("eurusd")
# Renvoie 0.0 si les positions sont "EURUSD"
```

**Solution :** utilisez des symboles en majuscules
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Piège 2 : attendre None au lieu de 0**
```python
# Renvoie 0.0 s'il n'y a aucune position, pas None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 est falsy
    print("Il y a un profit/une perte")
```

**Solution :** comparez explicitement
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"P&L EURUSD : ${profit:.2f}")
else:
    print("EURUSD à plat ou aucune position")
```

**Piège 3 : ne pas vérifier l'existence de positions**
```python
# Obtenir le profit d'un symbole sans positions
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Renvoie 0.0, impossible de distinguer entre :
# 1. Aucune position
# 2. Positions au seuil de rentabilité
```

**Solution :** vérifiez d'abord le nombre de positions
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} positions : ${profit:.2f}")
else:
    print("Aucune position XAUUSD")
```

---

## Astuces

**Astuce 1 : trouver le symbole le plus/moins performant**
```python
# Obtenir tous les symboles tradés
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Trouver le plus performant
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Meilleur : {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Pire : {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Astuce 2 : exposition par symbole avec P&L**
```python
async def symbol_exposure(sugar, symbol):
    """Obtenir les informations complètes d'exposition d'un symbole."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Utilisation
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']} : {exposure['count']} pos, "
      f"{exposure['volume']} lots, ${exposure['profit']:.2f}")
```

**Astuce 3 : fermer un symbole s'il est non rentable**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Fermer les positions des symboles dont la perte dépasse le seuil."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"{closed} positions {symbol} fermées (perte : ${profit:.2f})")
```

---

## 📚 Voir aussi

- [get_total_profit](get_total_profit.md) - Profit total tous symboles
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtenir les positions d'un symbole
- [count_open_positions](count_open_positions.md) - Compter par symbole
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tout fermer pour un symbole
