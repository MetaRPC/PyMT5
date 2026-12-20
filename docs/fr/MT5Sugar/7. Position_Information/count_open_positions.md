# Compter les positions ouvertes (`count_open_positions`)

> **Méthode Sugar :** renvoie le nombre de positions ouvertes (éventuellement filtrées par symbole).

**Informations sur l'API :**

* **Méthode :** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **Renvoie :** le nombre de positions sous forme d'entier
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Filtrer par symbole (None = tout compter) |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Nombre de positions ouvertes (0 s'il n'y en a aucune) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Compte les positions ouvertes
- Filtre éventuellement par symbole
- Renvoie un décompte entier
- Renvoie 0 s'il n'y a aucune position

**Comportements clés :**

- Sans symbole : compte TOUTES les positions
- Avec symbole : ne compte que ce symbole
- Correspondance de symbole sensible à la casse
- Renvoie toujours un entier (jamais None)

---

## ⚡ Sous le capot

```
MT5Sugar.count_open_positions()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ compte len(position_infos)
    ↓ ou sum(1 for pos if pos.symbol == symbol)
    ↓ renvoie le décompte
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders()
2. Sans symbole : renvoie len(position_infos)
3. Si un symbole est fourni : compte les positions correspondantes
4. Renvoie un décompte entier

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1368`
- Service : `src/pymt5/mt5_service.py:742`

---

## Quand l'utiliser

**Utilisez `count_open_positions()` quand :**

- Vous avez besoin du nombre de positions
- Vous limitez le nombre maximum de positions
- Vous surveillez le nombre de positions
- Vous produisez des statistiques et des rapports

**À ne pas utiliser quand :**

- Vous vérifiez seulement l'existence (utilisez `has_open_position()`)
- Vous avez besoin des détails des positions (utilisez `get_open_positions()`)
- Vous avez besoin d'une position précise (utilisez `get_position_by_ticket()`)

---

## 🔗 Exemples

### Exemple 1 : décompte de base des positions

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Compter toutes les positions
    total = await sugar.count_open_positions()
    print(f"Total des positions ouvertes : {total}")

    # Compter par symbole
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD : {eurusd_count}")
    print(f"GBPUSD : {gbpusd_count}")
```

### Exemple 2 : limiter le nombre maximum de positions

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # Vérifier avant d'ouvrir
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Position #{ticket} ouverte ({current_count + 1}/{max_positions})")
    else:
        print(f"Nombre maximum de positions atteint ({max_positions})")
```

### Exemple 3 : limites par symbole

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # Compter les positions EURUSD
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Position {symbol} ouverte ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"Nombre maximum de positions {symbol} atteint")
```

---

## Pièges courants

**Piège 1 : symbole sensible à la casse**
```python
# ERREUR : la casse du symbole compte
count = await sugar.count_open_positions("eurusd")
# Renvoie 0 si les positions sont "EURUSD"
```

**Solution :** utilisez des symboles en majuscules
```python
count = await sugar.count_open_positions("EURUSD")
```

**Piège 2 : attendre None au lieu de 0**
```python
# count_open_positions renvoie 0, pas None
count = await sugar.count_open_positions()

if count:  # Fonctionne (0 est falsy)
    print("Il y a des positions")
```

**Solution :** comparez explicitement ou utilisez la valeur de vérité
```python
# Les deux fonctionnent
if count > 0:
    print("Il y a des positions")

if count:
    print("Il y a des positions")
```

**Piège 3 : ne pas mettre le décompte en cache**
```python
# Inefficace : compter à répétition dans une boucle
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # Récupère toutes les positions à chaque itération
        pass
```

**Solution :** mettez le décompte en cache si vous le vérifiez plusieurs fois
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # Utiliser la valeur en cache
        pass
```

---

## Astuces

**Astuce 1 : vérification de la capacité en positions**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """Obtenir combien de positions supplémentaires peuvent être ouvertes."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# Utilisation
remaining = await get_remaining_capacity(sugar)
print(f"Vous pouvez ouvrir {remaining} positions de plus")
```

**Astuce 2 : analyse de la répartition par symbole**
```python
# Analyser la répartition des positions entre les symboles
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol} : {count} positions")
```

**Astuce 3 : attendre que le décompte atteigne une cible**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """Attendre que le nombre de positions atteigne la valeur attendue."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"{current} positions atteintes")
            break

        print(f"En attente... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 Voir aussi

- [has_open_position](has_open_position.md) - Vérifier si des positions existent
- [get_open_positions](get_open_positions.md) - Obtenir toutes les positions
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtenir les positions d'un symbole
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tout fermer
