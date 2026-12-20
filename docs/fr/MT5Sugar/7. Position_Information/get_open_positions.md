# Obtenir toutes les positions ouvertes (`get_open_positions`)

> **Méthode Sugar :** renvoie la liste de toutes les positions actuellement ouvertes.

**Informations sur l'API :**

* **Méthode :** `sugar.get_open_positions()`
* **Renvoie :** une liste d'objets position
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_open_positions(self)
```

---

## 🔽 Paramètres d'entrée

Aucun

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `list[PositionInfo]` | Liste de toutes les positions ouvertes (liste vide s'il n'y en a aucune) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère toutes les positions actuellement ouvertes depuis le terminal
- Les renvoie sous forme de liste Python
- Chaque position contient l'information complète (ticket, symbole, volume, profit, etc.)
- Renvoie une liste vide s'il n'y a aucune position ouverte

**Comportements clés :**

- Renvoie les véritables objets position (pas un résumé)
- La liste peut être vide (aucune position)
- Chaque position a : ticket, symbol, type, volume, price_open, profit, sl, tp, etc.
- Triée selon le mode de tri par défaut (0)

---

## ⚡ Sous le capot

```
MT5Sugar.get_open_positions()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ appelle
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ terminal MT5
    ↓ renvoie la liste position_infos
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders() avec sort_mode=0
2. Service transmet à Account.opened_orders()
3. Account envoie la requête gRPC au terminal
4. Le terminal renvoie toutes les positions ouvertes
5. Sugar convertit position_infos en liste Python
6. Renvoie la liste (peut être vide)

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1338`
- Service : `src/pymt5/mt5_service.py:742`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Quand l'utiliser

**Utilisez `get_open_positions()` quand :**

- Vous devez parcourir toutes les positions
- Vous consultez les détails des positions
- Vous construisez des filtres de positions personnalisés
- Vous surveillez tous les trades actifs

**À ne pas utiliser quand :**

- Vous avez seulement besoin du nombre de positions (utilisez `count_open_positions()`)
- Vous vérifiez seulement l'existence de positions (utilisez `has_open_position()`)
- Vous avez seulement besoin d'une position précise (utilisez `get_position_by_ticket()`)

---

## 🔗 Exemples

### Exemple 1 : lister toutes les positions

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir toutes les positions
    positions = await sugar.get_open_positions()

    if not positions:
        print("Aucune position ouverte")
    else:
        print(f"Positions ouvertes : {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket} : {pos.symbol} {pos.volume} lots, "
                  f"Profit : ${pos.profit:.2f}")

# Sortie :
# Positions ouvertes : 3
# #123456 : EURUSD 0.1 lots, Profit : $12.50
# #123457 : GBPUSD 0.05 lots, Profit : -$5.30
# #123458 : USDJPY 0.2 lots, Profit : $25.80
```

### Exemple 2 : calculer des statistiques

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Calculer les statistiques
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Total des positions : {len(positions)}")
        print(f"Volume total : {total_volume} lots")
        print(f"Profit total : ${total_profit:.2f}")
        print(f"Gagnantes : {profitable}, Perdantes : {losing}")
```

### Exemple 3 : fermer toutes les positions gagnantes

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Fermée #{pos.ticket} avec un profit de ${pos.profit:.2f}")

    print(f"{closed_count} positions gagnantes fermées")
```

---

## Pièges courants

**Piège 1 : supposer que la liste de positions n'est jamais vide**
```python
# ERREUR : plante s'il n'y a aucune position
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError si vide
```

**Solution :** vérifiez toujours si la liste est vide
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Aucune position ouverte")
```

**Piège 2 : modifier pendant l'itération**
```python
# ERREUR : modifier la liste pendant l'itération
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # La liste peut changer pendant l'itération
```

**Solution :** itérez sur une copie ou collectez d'abord les tickets
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Piège 3 : ne pas gérer les types de position**
```python
# Traiter toutes les positions comme des BUY
for pos in positions:
    # pos.type pourrait être SELL !
    pass
```

**Solution :** vérifiez le type de position
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Position BUY : {pos.symbol}")
    else:  # SELL
        print(f"Position SELL : {pos.symbol}")
```

---

## Astuces

**Astuce 1 : filtrer selon plusieurs critères**
```python
positions = await sugar.get_open_positions()

# Obtenir les grosses positions EUR gagnantes
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"{len(eur_profitable)} grosses positions EUR gagnantes trouvées")
```

**Astuce 2 : regrouper par symbole**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Regrouper les positions par symbole
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol} : {len(symbol_positions)} pos, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**Astuce 3 : trier par profit**

```python
positions = await sugar.get_open_positions()

# Trier par profit (décroissant)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Meilleures performances :")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket} : ${pos.profit:.2f}")
```

---

## 📚 Voir aussi

- [get_position_by_ticket](get_position_by_ticket.md) - Obtenir une position précise
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrer par symbole
- [count_open_positions](count_open_positions.md) - Obtenir le nombre de positions
- [has_open_position](has_open_position.md) - Vérifier si des positions existent
