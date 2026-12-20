# Vérifier si des positions existent (`has_open_position`)

> **Méthode Sugar :** vérification rapide de l'existence de positions ouvertes (éventuellement filtrées par symbole).

**Informations sur l'API :**

* **Méthode :** `sugar.has_open_position(symbol: Optional[str] = None)`
* **Renvoie :** `True` si des positions existent, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Filtrer par symbole (None = vérifier tout symbole) |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si des positions existent (selon le filtre), `False` sinon |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Vérifie s'il existe des positions ouvertes
- Filtre éventuellement par symbole
- Renvoie un booléen (True/False)
- Vérification efficace sans récupérer tous les détails

**Comportements clés :**

- Sans symbole : vérifie N'IMPORTE QUELLE position ouverte
- Avec symbole : vérifie uniquement les positions de ce symbole
- Correspondance de symbole sensible à la casse
- Renvoie False s'il n'y a aucune position

---

## ⚡ Sous le capot

```
MT5Sugar.has_open_position()
    ↓ appelle
MT5Service.get_opened_orders(sort_mode=0)
    ↓ vérifie len(position_infos) > 0
    ↓ ou any(pos.symbol == symbol)
    ↓ renvoie un booléen
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_opened_orders()
2. Sans symbole : vérifie si la longueur de position_infos > 0
3. Si un symbole est fourni : vérifie si une position correspond au symbole
4. Renvoie True si trouvé, False sinon

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1359`
- Service : `src/pymt5/mt5_service.py:742`

---

## Quand l'utiliser

**Utilisez `has_open_position()` quand :**

- Vous faites une vérification rapide d'existence avant des opérations
- Vous validez l'absence de positions avant une action
- Vous avez une logique conditionnelle basée sur les positions
- Vous effectuez des contrôles préalables

**À ne pas utiliser quand :**

- Vous avez besoin du nombre de positions (utilisez `count_open_positions()`)
- Vous avez besoin des détails des positions (utilisez `get_open_positions()`)
- Vous avez besoin d'une position précise (utilisez `get_position_by_ticket()`)

---

## 🔗 Exemples

### Exemple 1 : vérifier avant d'ouvrir

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # N'ouvrir que s'il n'y a aucune position
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Position #{ticket} ouverte")
    else:
        print("Des positions sont déjà ouvertes, on ignore")
```

### Exemple 2 : vérification propre à un symbole

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Vérifier un symbole précis
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"Positions EURUSD : {'Oui' if has_eurusd else 'Non'}")
    print(f"Positions GBPUSD : {'Oui' if has_gbpusd else 'Non'}")

    # Ouvrir uniquement s'il n'y a pas d'EURUSD
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### Exemple 3 : attendre que tout soit fermé

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Fermer toutes les positions
    await sugar.close_all_positions()

    print("En attente de la fermeture de toutes les positions...")

    # Attendre qu'il ne reste aucune position
    while await sugar.has_open_position():
        print("Il y a encore des positions ouvertes...")
        await asyncio.sleep(2)

    print("Toutes les positions sont fermées")
```

---

## Pièges courants

**Piège 1 : symbole sensible à la casse**
```python
# ERREUR : la casse du symbole compte
has_pos = await sugar.has_open_position("eurusd")
# Renvoie False si les positions sont "EURUSD"
```

**Solution :** utilisez des symboles en majuscules
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**Piège 2 : confondre avec le décompte**
```python
# has_open_position renvoie un bool, pas un décompte
if await sugar.has_open_position():
    # On ne sait pas COMBIEN de positions il y a
    pass
```

**Solution :** utilisez le décompte s'il vous faut un nombre
```python
count = await sugar.count_open_positions()
print(f"Il y a {count} positions")
```

**Piège 3 : oublier le await (méthode async)**
```python
# ERREUR : oublier await
if sugar.has_open_position():  # await manquant
    pass
```

**Solution :** faites toujours un await sur les méthodes async
```python
if await sugar.has_open_position():
    pass
```

---

## Astuces

**Astuce 1 : motif de pré-vérification rapide**
```python
# Motif courant : vérifier avant d'agir
if await sugar.has_open_position("EURUSD"):
    print("EURUSD est déjà tradé")
else:
    # Il est sûr d'ouvrir une nouvelle position
    await sugar.buy_market("EURUSD", volume=0.1)
```

**Astuce 2 : vérifier plusieurs symboles**
```python
# Vérifier plusieurs symboles efficacement
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol} : tradé")
    else:
        print(f"{symbol} : à plat")
```

**Astuce 3 : utiliser comme assertion**
```python
# S'assurer qu'il n'y a aucune position avant le test
assert not await sugar.has_open_position(), "Doit démarrer sans aucune position"

# Exécuter la logique de test
ticket = await sugar.buy_market(volume=0.01)

# Vérifier que la position est ouverte
assert await sugar.has_open_position(), "La position devrait être ouverte"
```

---

## 📚 Voir aussi

- [count_open_positions](count_open_positions.md) - Obtenir le nombre de positions
- [get_open_positions](get_open_positions.md) - Obtenir toutes les positions
- [get_positions_by_symbol](get_positions_by_symbol.md) - Obtenir les positions d'un symbole
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Tout fermer
