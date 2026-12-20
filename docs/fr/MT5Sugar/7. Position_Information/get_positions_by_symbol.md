# Obtenir les positions par symbole (`get_positions_by_symbol`)

> **Méthode Sugar :** renvoie toutes les positions d'un symbole précis.

**Informations sur l'API :**

* **Méthode :** `sugar.get_positions_by_symbol(symbol)`
* **Renvoie :** une liste de positions pour le symbole (peut être vide)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_positions_by_symbol(self, symbol: str)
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
| `list[PositionInfo]` | Liste des positions du symbole (liste vide s'il n'y en a aucune) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Filtre toutes les positions ouvertes par symbole
- Renvoie la liste des positions correspondantes
- Renvoie une liste vide s'il n'y a aucune correspondance
- Correspondance de symbole sensible à la casse

**Comportements clés :**

- Renvoie une liste (peut être vide)
- Une correspondance exacte du symbole est requise
- Inclut à la fois les positions BUY et SELL
- Plusieurs positions pour un même symbole sont prises en charge

---

## ⚡ Sous le capot

```
MT5Sugar.get_positions_by_symbol()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtre position_infos
    ↓ pos.symbol == symbol
    ↓ renvoie la liste filtrée
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders()
2. Sugar filtre position_infos par symbole
3. Renvoie la liste des positions correspondantes
4. Renvoie une liste vide s'il n'y a aucune correspondance

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1353`
- Service : `src/pymt5/mt5_service.py:742`

---

## Quand l'utiliser

**Utilisez `get_positions_by_symbol()` quand :**

- Vous gérez les positions d'un symbole précis
- Vous calculez l'exposition propre à un symbole
- Vous fermez toutes les positions d'un symbole
- Vous appliquez des stratégies centrées sur un symbole

**À ne pas utiliser quand :**

- Vous avez besoin de toutes les positions (utilisez `get_open_positions()`)
- Vous avez seulement besoin du décompte (utilisez `count_open_positions(symbol)`)
- Vous vérifiez seulement l'existence (utilisez `has_open_position(symbol)`)

---

## 🔗 Exemples

### Exemple 1 : obtenir les positions EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir toutes les positions EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Aucune position EURUSD")
    else:
        print(f"Positions EURUSD : {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket} : {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Sortie :
# Positions EURUSD : 2
#   #123456 : BUY 0.1 lots, $12.50
#   #123457 : SELL 0.05 lots, -$3.20
```

### Exemple 2 : fermer toutes les positions d'un symbole

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Obtenir toutes les positions GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Fermeture de {len(positions)} positions {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Fermée #{pos.ticket}")

    print(f"{closed}/{len(positions)} positions fermées")
```

### Exemple 3 : analyse de l'exposition par symbole

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Calculer l'exposition nette
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calculer le P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Exposition {symbol} :")
        print(f"  BUY : {buy_volume} lots")
        print(f"  SELL : {sell_volume} lots")
        print(f"  NET : {net_volume:+.2f} lots")
        print(f"  P&L : ${total_profit:.2f}")
```

---

## Pièges courants

**Piège 1 : sensibilité à la casse**
```python
# ERREUR : la casse du symbole compte
positions = await sugar.get_positions_by_symbol("eurusd")
# Renvoie [] si les positions sont "EURUSD"
```

**Solution :** utilisez des noms de symboles en majuscules
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# ou
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Piège 2 : supposer que la liste n'est jamais vide**
```python
# ERREUR : plante s'il n'y a aucune position
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError si vide
```

**Solution :** vérifiez si la liste est vide
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Aucune position EURUSD")
```

**Piège 3 : modifier pendant l'itération**
```python
# ERREUR : fermer des positions pendant l'itération
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # La liste ne se mettra pas à jour pendant l'itération
```

**Solution :** collectez d'abord les tickets
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Astuces

**Astuce 1 : calculer la position nette**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calculer l'exposition nette (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"Net LONG : {net} lots")
elif net < 0:
    print(f"Net SHORT : {abs(net)} lots")
else:
    print("À plat (couvert)")
```

**Astuce 2 : trouver la plus grosse position**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Plus grosse position : #{largest.ticket} ({largest.volume} lots)")
```

**Astuce 3 : vérifier tous les symboles d'un coup**
```python
async def analyze_all_symbols(sugar):
    """Analyser l'exposition de tous les symboles tradés."""
    all_positions = await sugar.get_open_positions()

    # Regrouper par symbole
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol} : {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Voir aussi

- [get_open_positions](get_open_positions.md) - Obtenir toutes les positions
- [get_position_by_ticket](get_position_by_ticket.md) - Obtenir une position précise
- [count_open_positions](count_open_positions.md) - Compter par symbole
- [get_profit_by_symbol](get_profit_by_symbol.md) - Profit par symbole
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tout fermer pour un symbole
