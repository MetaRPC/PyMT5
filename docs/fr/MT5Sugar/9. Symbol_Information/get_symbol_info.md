# Obtenir les informations d'un symbole (`get_symbol_info`)

> **Méthode Sugar :** renvoie les paramètres de trading complets d'un symbole.

**Informations sur l'API :**

* **Méthode :** `sugar.get_symbol_info(symbol)`
* **Renvoie :** une dataclass `SymbolInfo` avec les paramètres de trading
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading (p. ex. "EURUSD") |

---

## Valeur de retour

Dataclass `SymbolInfo` avec les champs suivants :

| Champ | Type | Description |
|-------|------|-------------|
| `name` | `str` | Nom du symbole |
| `bid` | `float` | Prix BID actuel |
| `ask` | `float` | Prix ASK actuel |
| `spread` | `int` | Spread actuel en points |
| `digits` | `int` | Décimales du prix |
| `point` | `float` | Variation de prix minimale (0.00001 pour EURUSD) |
| `volume_min` | `float` | Volume minimal en lots |
| `volume_max` | `float` | Volume maximal en lots |
| `volume_step` | `float` | Pas de volume (p. ex. 0.01) |
| `contract_size` | `float` | Taille du contrat (100 000 pour le forex standard) |

**Lève :**

- `ValueError` si le symbole est introuvable

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère les paramètres complets du symbole en un seul appel
- Renvoie un objet SymbolInfo structuré
- Plus efficace que plusieurs appels séparés
- Inclut les prix actuels et les contraintes de trading

**Comportements clés :**

- Lève ValueError si le symbole n'existe pas
- Renvoie les prix actuels (bid/ask)
- Inclut les contraintes de volume pour la validation
- Taille du contrat pour les calculs de marge/pip

---

## ⚡ Sous le capot

```
MT5Sugar.get_symbol_info()
    ↓ appelle
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ appelle
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ Terminal MT5
    ↓ extrait 10 champs clés dans SymbolInfo
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_symbol_params_many() avec le filtre de symbole
2. Service transmet à Account.symbol_params_many()
3. Account envoie une requête gRPC au terminal
4. Sugar extrait 10 champs clés de SymbolParams
5. Renvoie la dataclass SymbolInfo

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1615`
- Dataclass SymbolInfo : `src/pymt5/mt5_sugar.py:179`
- Service : `src/pymt5/mt5_service.py:658`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Quand l'utiliser

**Utilisez `get_symbol_info()` quand :**

- Vous avez besoin de plusieurs paramètres du symbole
- Vous validez le volume avant de trader
- Vous calculez des valeurs de pip
- Formatage des prix avec les bonnes décimales
- Vous vérifiez les contraintes de trading

**À éviter quand :**

- Vous n'avez besoin que du prix actuel (utilisez `get_bid()`/`get_ask()`)
- Vous n'avez besoin que d'un seul paramètre (utilisez des méthodes spécifiques)
- Vous avez besoin de tous les symboles (utilisez `get_all_symbols()`)

---

## 🔗 Exemples

### Exemple 1 : informations de base sur le symbole

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Récupère les informations d'EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbole : {info.name}")
    print(f"BID : {info.bid:.{info.digits}f}")
    print(f"ASK : {info.ask:.{info.digits}f}")
    print(f"Spread : {info.spread} points")
    print(f"Décimales : {info.digits}")
    print(f"Point : {info.point}")
    print(f"Limites de volume : {info.volume_min} - {info.volume_max}")
    print(f"Pas de volume : {info.volume_step}")
    print(f"Taille du contrat : {info.contract_size}")

# Sortie :
# Symbole : EURUSD
# BID : 1.08432
# ASK : 1.08445
# Spread : 13 points
# Décimales : 5
# Point : 0.00001
# Limites de volume : 0.01 - 100.0
# Pas de volume : 0.01
# Taille du contrat : 100000.0
```

### Exemple 2 : validation du volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Récupère les infos du symbole
    info = await sugar.get_symbol_info(symbol)

    # Valide le volume
    if desired_volume < info.volume_min:
        print(f"Volume trop faible (min : {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume trop élevé (max : {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Arrondit au pas le plus proche
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume ajusté : {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Maintenant sûr pour trader
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Exemple 3 : calculer la valeur d'un pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Calcule la valeur du pip pour 1 lot
    # Pour le forex : pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} valeur du pip (1 lot) :")
    print(f"  Point : {info.point}")
    print(f"  Taille du contrat : {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Pour 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot : ${pip_value_mini:.2f} par pip")

# Sortie :
# EURUSD valeur du pip (1 lot) :
#   Point : 1e-05
#   Taille du contrat : 100000.0
#   1 pip = $10.00
#   0.1 lot : $1.00 par pip
```

---

## Pièges courants

**Piège 1 : ne pas gérer ValueError**
```python
# ERREUR : le symbole n'existe pas
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Solution :** encapsulez dans un try-except ou vérifiez d'abord
```python
# Vérifie d'abord l'existence
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Piège 2 : utiliser des prix périmés**
```python
# Les prix dans SymbolInfo sont un instantané
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid et info.ask ont maintenant 60 secondes !
```

**Solution :** rafraîchissez les infos ou utilisez get_bid()/get_ask()
```python
# Pour le prix actuel, utilisez les méthodes dédiées
current_bid = await sugar.get_bid("EURUSD")

# Ou rafraîchissez les infos du symbole
info = await sugar.get_symbol_info("EURUSD")
```

**Piège 3 : confondre point et pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = variation de prix minimale (0.00001)
# Pip = 10 points (0.0001)

# Calcule les pips à partir des points
spread_pips = info.spread / 10  # Convertit les points en pips
```

---

## Conseils de pro

**Conseil 1 : formater correctement les prix**
```python
info = await sugar.get_symbol_info("EURUSD")

# Utilise les décimales pour le formatage
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Prix : {formatted}")  # 1.08432 (5 décimales)
```

**Conseil 2 : valider et ajuster le volume**
```python
def adjust_volume(desired, info):
    """Ajuste le volume aux contraintes du symbole."""
    # Borne entre min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Arrondit au pas
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Conseil 3 : mettre en cache les infos du symbole**
```python
# Met en cache les symboles fréquemment utilisés
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Récupère les infos du symbole avec mise en cache."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Utilise les infos en cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Voir aussi

- [get_all_symbols](get_all_symbols.md) - Lister tous les symboles disponibles
- [is_symbol_available](is_symbol_available.md) - Vérifier si un symbole existe
- [get_symbol_digits](get_symbol_digits.md) - Obtenir uniquement les décimales
- [get_min_stop_level](get_min_stop_level.md) - Obtenir la distance minimale de SL/TP
