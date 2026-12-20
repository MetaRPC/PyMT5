# Obtenir le niveau de stop minimum (`get_min_stop_level`)

> **Méthode Sugar :** renvoie la distance minimale autorisée pour le Stop Loss et le Take Profit, en points.

**Informations sur l'API :**

* **Méthode :** `sugar.get_min_stop_level(symbol)`
* **Renvoie :** le niveau de stop minimum en points (entier)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | Niveau de stop minimum en points (0 signifie aucune restriction) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Obtient la distance minimale autorisée entre le prix et le SL/TP
- Renvoie une valeur en points (pas en pips)
- Sert à valider le placement du SL/TP
- Restriction définie par le broker

**Comportements clés :**

- Renvoie 0 s'il n'y a aucune restriction minimale
- La valeur est en points (EURUSD : 1 point = 0.00001)
- Le même minimum s'applique au SL et au TP
- Mesuré depuis le prix actuel, pas le prix d'ouverture
- Enfreindre cette règle entraîne le rejet du trade

---

## ⚡ Sous le capot

```
MT5Sugar.get_min_stop_level()
    ↓ appelle
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ appelle
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ terminal MT5
    ↓ renvoie le niveau de stop minimum
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_symbol_integer() avec la propriété SYMBOL_TRADE_STOPS_LEVEL
2. Service transmet à Account.symbol_info_integer()
3. Account envoie la requête gRPC avec l'enum de propriété
4. Le terminal récupère le niveau de stop minimum pour le symbole
5. Renvoie la valeur entière en points

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1677`
- Service : `src/pymt5/mt5_service.py:497`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Quand l'utiliser

**Utilisez `get_min_stop_level()` quand :**

- Vous validez le SL/TP avant le placement de l'ordre
- Vous calculez des distances de SL/TP sûres
- Vous construisez une logique de validation d'ordres
- Vous prévenez les erreurs dans le trading automatisé
- Vous ajustez le SL/TP aux exigences du broker

**À ne pas utiliser quand :**

- Le broker n'a aucune restriction (renvoie 0 de toute façon)
- Vous connaissez déjà le niveau minimum
- Vous n'utilisez pas de SL/TP dans les ordres
- Vous ne passez que des ordres de marché sans SL/TP

---

## 🔗 Exemples

### Exemple 1 : vérifier le niveau de stop minimum

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtenir le niveau de stop minimum
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol} : aucune restriction de niveau de stop minimum")
    else:
        print(f"{symbol} : niveau de stop minimum = {min_level} points")

        # Obtenir l'info du symbole pour convertir les points en prix
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Distance SL/TP minimale : {min_distance:.{info.digits}f}")

# Sortie :
# EURUSD : niveau de stop minimum = 20 points
# Distance SL/TP minimale : 0.00020
```

### Exemple 2 : valider le SL/TP avant l'ordre

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtenir le prix actuel et le niveau minimum
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # SL souhaité à 10 points du prix
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Valider
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERREUR : SL trop proche du prix")
        print(f"Souhaité : {desired_sl_points} points")
        print(f"Minimum : {min_level} points")

        # Ajuster au minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"SL ajusté : {adjusted_sl:.{info.digits}f}")
    else:
        print(f"Validation du SL réussie")

        # Il est sûr de placer l'ordre
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Sortie :
# ERREUR : SL trop proche du prix
# Souhaité : 10 points
# Minimum : 20 points
# SL ajusté : 1.08412
```

### Exemple 3 : calculateur de SL/TP sûr

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtenir les exigences
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # L'utilisateur veut un SL/TP de 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Comparer au minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Ajusté de {desired_pips} à {actual_points/10} pips (minimum du broker)")

    # Calculer le SL/TP pour un ordre BUY
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entrée : {ask:.{info.digits}f}")
    print(f"SL : {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP : {tp_price:.{info.digits}f} ({actual_points} points)")

    # Placer l'ordre
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Ordre placé : {ticket}")
```

---

## Pièges courants

**Piège 1 : confondre points et pips**
```python
# ERREUR : min_level est en points, pas en pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Renvoie 20 (points), pas 2 (pips)

# Placer le SL à 20 pips au lieu de 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # FAUX ! Trop loin
```

**Solution :** utilisez les points directement
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Correct : min_level est déjà en points
sl = bid - (min_level * info.point)
```

**Piège 2 : ne pas vérifier le zéro**
```python
# Supposer qu'un minimum existe toujours
min_level = await sugar.get_min_stop_level("EURUSD")

# S'il renvoie 0, aucun minimum requis
# Votre logique de validation pourrait échouer
if desired_points < min_level:  # Toujours False si min_level=0
    print("Trop proche")
```

**Solution :** vérifiez explicitement le zéro
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Trop proche, le minimum est {min_level} points")
```

**Piège 3 : utiliser le prix d'ouverture au lieu du prix actuel**
```python
# ERREUR : le minimum se mesure depuis le prix ACTUEL, pas le prix d'ouverture
open_price = 1.08500
sl = open_price - (min_level * info.point)

# Si le prix actuel a bougé, ce SL pourrait enfreindre le minimum
```

**Solution :** utilisez toujours le prix de marché actuel
```python
# Pour une position BUY (comparer au BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# Pour une position SELL (comparer à l'ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Astuces

**Astuce 1 : fonction utilitaire de validation du SL/TP**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Valider que le SL/TP respecte la distance minimale requise."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # Aucune restriction

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Vérifier le SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL trop proche : {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Vérifier le TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP trop proche : {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Utilisation
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Astuce 2 : ajuster automatiquement au minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """S'assurer que le SL/TP respecte l'exigence minimale."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Utiliser le plus grand entre le souhaité et le minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Ajusté de {desired_points} à {actual_points} points (minimum du broker)")

    return actual_points

# Utilisation
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Astuce 3 : fonction utilitaire de conversion points → prix**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calculer les prix de SL/TP en garantissant la distance minimale."""
    # Obtenir le minimum et ajuster
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Utilisation
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entrée : {prices['entry']}, SL : {prices['sl']}, TP : {prices['tp']}")
```

---

## 📚 Voir aussi

- [get_symbol_info](get_symbol_info.md) - Obtenir les paramètres du symbole, dont la valeur du point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Ouvrir un BUY avec SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifier le SL/TP d'une position
