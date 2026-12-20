# Calculer la marge requise (`calculate_required_margin`)

> **Méthode Sugar :** calcule la marge requise pour ouvrir une position avec les paramètres spécifiés.

**Informations sur l'API :**

* **Méthode :** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Renvoie :** la marge requise dans la devise du compte (float)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading (p. ex. "EURUSD") |
| `volume` | `float` | Oui | - | Volume de la position en lots |
| `order_type` | `Optional[int]` | Non | `None` | Enum du type d'ordre (BUY par défaut) |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `float` | Marge requise dans la devise du compte (p. ex. USD) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Calcule la marge nécessaire pour ouvrir une position
- Utilise le calcul de marge intégré de MT5
- Prend en compte l'effet de levier et les spécifications du symbole
- Renvoie le montant dans la devise du compte

**Comportements clés :**

- Utilise un ordre BUY par défaut si le type n'est pas spécifié
- Utilise le prix de marché actuel (ASK pour BUY, BID pour SELL)
- Calcul : `margin = (volume × contract_size × price) / leverage`
- Contourne la couche Service, appelle Account directement
- Renvoie l'exigence de marge réelle de MT5

**Formule :**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Sous le capot

```
MT5Sugar.calculate_required_margin()
    ↓ appelle
MT5Service.get_symbol_tick(symbol)
    ↓ crée OrderCalcMarginRequest
    ↓ appelle
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ le Terminal MT5 calcule la marge
    ↓ renvoie result.margin
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_symbol_tick() pour le prix actuel
2. Sugar détermine le prix selon order_type (ASK pour BUY, BID pour SELL)
3. Sugar crée OrderCalcMarginRequest avec symbol, type, volume, price
4. Sugar obtient l'instance Account depuis Service
5. Sugar appelle Account.order_calc_margin() directement
6. Account envoie une requête gRPC de calcul de marge
7. Le terminal calcule l'exigence de marge exacte
8. Renvoie la valeur de marge sous forme de float

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1841`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Quand l'utiliser

**Utilisez `calculate_required_margin()` quand :**

- Vous vérifiez si la marge est suffisante avant de trader
- Vous calculez la taille de position maximale abordable
- Calculs de gestion du risque
- Validation avant trade
- Surveillance du niveau de marge

**À éviter quand :**

- Vous n'avez pas besoin de la marge exacte (utilisez une estimation)
- Vous connaissez déjà la marge approximative
- Vous n'êtes pas contraint par la marge
- La performance est critique

---

## 🔗 Exemples

### Exemple 1 : vérifier la marge avant de trader

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Calcule la marge requise
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Récupère la marge disponible
    free_margin = await sugar.get_free_margin()

    print(f"Marge requise : ${margin_needed:.2f}")
    print(f"Marge disponible : ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Marge suffisante - ouverture de la position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordre ouvert : {ticket}")
    else:
        print("Marge insuffisante")
        shortage = margin_needed - free_margin
        print(f"Manque : ${shortage:.2f}")

# Sortie :
# Marge requise : $1084.32
# Marge disponible : $5000.00
# Marge suffisante - ouverture de la position
# Ordre ouvert : 123456789
```

### Exemple 2 : calculer le volume maximal abordable

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Récupère la marge disponible
    free_margin = await sugar.get_free_margin()

    print(f"Marge disponible : ${free_margin:.2f}")

    # Recherche dichotomique du volume maximal
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Arrondit au pas du symbole
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume maximal abordable : {best_volume} lots")
    print(f"Marge requise : ${margin_for_best:.2f}")

# Sortie :
# Marge disponible : $5000.00
# Volume maximal abordable : 4.61 lots
# Marge requise : $4998.23
```

### Exemple 3 : comparer la marge pour différents symboles

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Marge requise pour {volume} lot :")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol} : ${margin:.2f}")

    # Récupère la marge disponible
    free_margin = await sugar.get_free_margin()
    print(f"\nMarge disponible : ${free_margin:.2f}")

    # Trouve le symbole le moins cher
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nLe moins cher à trader : {cheapest} (${margins[cheapest]:.2f})")

# Sortie :
# Marge requise pour 1.0 lot :
#   EURUSD : $1084.32
#   GBPUSD : $1267.89
#   USDJPY : $1493.85
#   XAUUSD : $20435.00
#
# Marge disponible : $5000.00
#
# Le moins cher à trader : EURUSD ($1084.32)
```

---

## Pièges courants

**Piège 1 : ne pas tenir compte des positions existantes**
```python
# ERREUR : la marge libre tient déjà compte des positions ouvertes
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# C'est correct - free_margin est déjà réduit par les positions ouvertes
if margin_needed <= free_margin:
    # Sûr pour ouvrir
```

**Piège 2 : utiliser un ancien calcul de marge**
```python
# ERREUR : le prix change, la marge change
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Le calcul de marge est maintenant périmé
if margin <= free_margin:  # Ancienne valeur de marge
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Solution :** calculez juste avant de trader
```python
# Recalcule la marge juste avant le trade
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Exécute immédiatement
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Piège 3 : ignorer le paramètre order_type**
```python
# Dans la plupart des cas, la marge BUY/SELL est identique
# Mais certains symboles peuvent avoir des différences de marge directionnelles

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Utilise BUY par défaut
```

**Solution :** spécifiez le type d'ordre si nécessaire
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Pour BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Pour SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Conseils de pro

**Conseil 1 : fonction utilitaire de vérification de marge**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Vérifie si la marge est suffisante pour la position."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Marge insuffisante : besoin de ${margin_needed:.2f}, "
            f"disponible ${free_margin:.2f}, manque ${shortage:.2f}"
        )

    return True

# Utilisation
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Impossible d'ouvrir : {e}")
```

**Conseil 2 : calculer le niveau de marge après un trade**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Montre comment le niveau de marge changerait après un trade."""
    # État actuel
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Calcule la marge supplémentaire nécessaire
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # État simulé après le trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("État actuel :")
    print(f"  Marge : ${margin:.2f}")
    print(f"  Marge libre : ${free_margin:.2f}")
    print(f"  Niveau de marge : {margin_level:.2f}%")

    print(f"\nAprès ouverture de {volume} lots de {symbol} :")
    print(f"  Marge : ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Marge libre : ${new_free_margin:.2f}")
    print(f"  Niveau de marge : {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nAVERTISSEMENT : le niveau de marge passerait sous 100 % !")

# Utilisation
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Conseil 3 : trouver le volume optimal pour un niveau de marge cible**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calcule le volume qui maintient le niveau de marge cible."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Calcule la marge supplémentaire maximale autorisée
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Déjà en dessous du niveau de marge cible")
        return 0.0

    # Recherche dichotomique du volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Arrondit au pas du symbole
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Utilisation
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume sûr pour maintenir un niveau de marge de 200 % : {volume} lots")
```

---

## 📚 Voir aussi

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Obtenir la marge disponible
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Obtenir le pourcentage du niveau de marge
- [can_open_position](can_open_position.md) - Valider si une position peut être ouverte
- [calculate_position_size](calculate_position_size.md) - Calculer la taille de position selon le risque
