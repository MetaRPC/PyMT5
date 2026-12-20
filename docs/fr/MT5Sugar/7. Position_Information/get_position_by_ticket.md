# Obtenir une position par ticket (`get_position_by_ticket`)

> **Méthode Sugar :** renvoie une position précise par numéro de ticket.

**Informations sur l'API :**

* **Méthode :** `sugar.get_position_by_ticket(ticket)`
* **Renvoie :** un objet position ou `None` s'il est introuvable
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Oui | - | Numéro de ticket de la position à trouver |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `PositionInfo \| None` | L'objet position s'il est trouvé, `None` sinon |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Recherche la position portant un numéro de ticket précis
- Renvoie l'information complète de la position si elle est trouvée
- Renvoie `None` si la position est introuvable
- Parcourt toutes les positions ouvertes

**Comportements clés :**

- Renvoie None (pas d'exception) si introuvable
- Ne recherche que les positions ouvertes (pas les fermées)
- Renvoie la première correspondance (les tickets sont uniques)
- Objet position complet avec tous les champs

---

## ⚡ Sous le capot

```
MT5Sugar.get_position_by_ticket()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ parcourt position_infos
    ↓ fait correspondre le ticket
    ↓ renvoie la position ou None
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders()
2. Sugar parcourt la liste position_infos
3. Compare chaque pos.ticket au ticket cible
4. Renvoie l'objet position en cas de correspondance
5. Renvoie None si aucune correspondance n'est trouvée

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1343`
- Service : `src/pymt5/mt5_service.py:742`

---

## Quand l'utiliser

**Utilisez `get_position_by_ticket()` quand :**

- Vous avez besoin des détails d'une position précise
- Vous avez un numéro de ticket d'une opération précédente
- Vous vérifiez si une position précise est toujours ouverte
- Vous surveillez un trade précis

**À ne pas utiliser quand :**

- Vous avez besoin de toutes les positions (utilisez `get_open_positions()`)
- Vous vérifiez seulement l'existence (utilisez `has_open_position()`)
- Vous avez besoin des positions par symbole (utilisez `get_positions_by_symbol()`)

---

## 🔗 Exemples

### Exemple 1 : vérifier l'état d'une position

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ouvrir une position
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position #{ticket} ouverte")

    # Plus tard : obtenir les détails de la position
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Position trouvée :")
        print(f"  Symbole : {position.symbol}")
        print(f"  Volume : {position.volume}")
        print(f"  Profit : ${position.profit:.2f}")
    else:
        print(f"Position #{ticket} introuvable (déjà fermée ?)")
```

### Exemple 2 : surveiller une position jusqu'à l'objectif

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ouvrir une position
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Surveillance de la position #{ticket} jusqu'à ${target_profit} de profit")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Position fermée (SL/TP atteint ou fermeture manuelle)")
            break

        print(f"Profit actuel : ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Objectif atteint, fermeture de la position")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Exemple 3 : vérifier plusieurs positions

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ouvrir plusieurs positions
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # Plus tard : vérifier qu'elles sont toutes encore ouvertes
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Toujours ouvertes : {len(still_open)}")
    print(f"Fermées : {len(closed)}")
```

---

## Pièges courants

**Piège 1 : ne pas vérifier None**
```python
# ERREUR : plante si la position est fermée
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError si None
```

**Solution :** vérifiez toujours None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Position introuvable")
```

**Piège 2 : utiliser le mauvais ticket**
```python
# Ticket du placement d'ordre (ordre en attente)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERREUR : le ticket de l'ordre en attente != le ticket de la position
position = await sugar.get_position_by_ticket(order_ticket)
# Renvoie None tant que l'ordre n'est pas exécuté
```

**Solution :** distinguez les tickets d'ordre des tickets de position
```python
# Quand un ordre limit est exécuté, il devient une position avec le MÊME ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Attendre que l'ordre soit exécuté...
# Il devient alors une position
position = await sugar.get_position_by_ticket(order_ticket)
```

**Piège 3 : appels répétés dans une boucle serrée**
```python
# Inefficace : récupérer toutes les positions à répétition
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Récupère TOUTES les positions à chaque itération
    await asyncio.sleep(0.1)  # 10 fois par seconde !
```

**Solution :** utilisez un intervalle de sondage raisonnable
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Une fois toutes les 5 secondes
```

---

## Astuces

**Astuce 1 : mettre en cache les données de position**

```python
# Éviter les recherches répétées
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Utiliser les données en cache pour plusieurs opérations
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol} : {volume} lots = ${profit:.2f}")
```

**Astuce 2 : suivre une position au fil des opérations**
```python
# Ouvrir et suivre une position
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Après un certain temps
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"A bougé de {pips_moved:.1f} pips depuis l'entrée")
```

**Astuce 3 : vérifier plusieurs tickets en lot**

```python
async def check_tickets(sugar, tickets):
    """Vérifier plusieurs tickets efficacement."""
    # Obtenir toutes les positions une seule fois
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtrer en mémoire
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Utilisation
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"{len(positions)} positions trouvées sur {len(tickets)}")
```

---

## 📚 Voir aussi

- [get_open_positions](get_open_positions.md) - Obtenir toutes les positions
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtrer par symbole
- [has_open_position](has_open_position.md) - Vérifier si des positions existent
- [close_position](../6.%20Position_Management/close_position.md) - Fermer une position
