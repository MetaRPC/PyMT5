# Obtenir la taille de lot maximale (`get_max_lot_size`)

> **Méthode Sugar :** renvoie la taille de position maximale autorisée pour un symbole de trading.

**Informations sur l'API :**

* **Méthode :** `sugar.get_max_lot_size(symbol)`
* **Renvoie :** le volume maximal en lots (float)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading (p. ex. "EURUSD") |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `float` | Volume maximal en lots (p. ex. 100.0 pour la plupart des paires forex) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère la taille de lot maximale autorisée par le courtier
- Contrainte spécifique au symbole
- Essentielle pour la validation du volume
- Fait partie des paramètres de trading du symbole

**Comportements clés :**

- Renvoie le maximum défini par le courtier
- Généralement 100.0 lots pour les majeures du forex
- Peut varier selon le type de symbole
- Dépasser cette limite entraîne le rejet de l'ordre
- Identique à SymbolInfo.volume_max

---

## ⚡ Sous le capot

```
MT5Sugar.get_max_lot_size()
    ↓ appelle
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ appelle
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ Terminal MT5
    ↓ renvoie le volume maximal
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_symbol_double() avec la propriété SYMBOL_VOLUME_MAX
2. Service transmet à Account.symbol_info_double()
3. Account envoie une requête gRPC avec l'enum de propriété
4. Le terminal récupère le volume maximal du symbole
5. Renvoie une valeur float (lots maximum)

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1821`
- Service : `src/pymt5/mt5_service.py:474`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## Quand l'utiliser

**Utilisez `get_max_lot_size()` quand :**

- Vous validez de grandes tailles de position
- Vous construisez des validateurs de taille de position
- Vous vérifiez les limites de trading
- Vous bornez des volumes calculés
- Vous construisez des systèmes de gestion du risque

**À éviter quand :**

- Vous avez déjà un SymbolInfo (utilisez info.volume_max)
- Vous tradez de petites positions (peu susceptible d'atteindre la limite)
- Le maximum est codé en dur et connu
- Vous ne validez pas les volumes

---

## 🔗 Exemples

### Exemple 1 : vérifier la taille de lot maximale

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("Tailles de lot maximales :")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol} : {max_lots} lots")

# Sortie :
# Tailles de lot maximales :
#   EURUSD : 100.0 lots
#   XAUUSD : 50.0 lots
#   BTCUSD : 10.0 lots
```

### Exemple 2 : valider le volume avant de trader

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # Trop élevé

    # Récupère le maximum
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"ERREUR : {desired_volume} lots dépasse le maximum de {max_volume}")
        print(f"Réduction au maximum : {max_volume}")
        desired_volume = max_volume

    # Maintenant sûr pour trader
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"Ordre placé : {ticket} ({desired_volume} lots)")

# Sortie :
# ERREUR : 150.0 lots dépasse le maximum de 100.0
# Réduction au maximum : 100.0
# Ordre placé : 123456789 (100.0 lots)
```

### Exemple 3 : borner le volume calculé

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Calcule la taille de position selon le risque
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # Risque élevé
        sl_pips=10  # SL serré
    )

    print(f"Volume calculé : {calculated_volume} lots")

    # Récupère les limites
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # Borne à la plage
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"Volume borné à : {final_volume} lots")

    # Trade avec un volume sûr
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"Ordre placé : {ticket}")

# Sortie :
# Volume calculé : 200.0 lots
# Volume borné à : 100.0 lots
# Ordre placé : 123456789
```

---

## Pièges courants

**Piège 1 : supposer le même maximum pour tous les symboles**
```python
# ERREUR : le maximum varie selon le symbole
max_forex = 100.0  # Codé en dur pour le forex

# La crypto peut avoir un maximum différent
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # Peut échouer
```

**Solution :** récupérez toujours dynamiquement
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**Piège 2 : ne pas vérifier aussi le minimum**
```python
# Vérifie seulement le maximum
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# Mais le minimum peut être 0.01
await sugar.buy_market("EURUSD", volume=volume)  # Échoue
```

**Solution :** vérifiez à la fois le min et le max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**Piège 3 : dépassement dû à une petite erreur d'arrondi**
```python
# Le calcul peut légèrement dépasser à cause de la virgule flottante
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# La comparaison stricte échoue
if calculated > max_vol:
    # Arrondit inutilement vers le bas
```

**Solution :** arrondissez d'abord au pas de volume
```python
info = await sugar.get_symbol_info("EURUSD")

# Arrondit au pas
volume = round(calculated / info.volume_step) * info.volume_step

# Puis borne
volume = min(volume, info.volume_max)
```

---

## Conseils de pro

**Conseil 1 : fonction utilitaire de validation de volume**
```python
async def validate_volume(sugar, symbol, volume):
    """Valide et ajuste le volume aux contraintes."""
    info = await sugar.get_symbol_info(symbol)

    # Arrondit au pas
    volume = round(volume / info.volume_step) * info.volume_step

    # Borne à la plage
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# Utilisation
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"Ajusté de {desired} à {safe_volume}")
```

**Conseil 2 : obtenir toutes les contraintes de volume**
```python
async def get_volume_constraints(sugar, symbol):
    """Récupère toutes les contraintes liées au volume."""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# Utilisation
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"Plage de volume : {constraints['range']}")
print(f"Pas : {constraints['step']}")
print(f"Valeurs possibles : {constraints['step_count']}")

# Sortie :
# Plage de volume : 0.01 - 100.0
# Pas : 0.01
# Valeurs possibles : 9991
```

**Conseil 3 : calculateur de volume sûr**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """Calcule le volume en respectant toutes les contraintes."""
    info = await sugar.get_symbol_info(symbol)

    # Arrondit au pas
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # Borne à la plage
    if volume < info.volume_min:
        print(f"Volume {desired_volume} sous le minimum {info.volume_min}, utilisation du minimum")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"Volume {desired_volume} au-dessus du maximum {info.volume_max}, utilisation du maximum")
        volume = info.volume_max

    # Validation finale
    if volume != desired_volume:
        print(f"Volume ajusté : {desired_volume} → {volume}")

    return volume

# Utilisation
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Sortie : Volume 150.0 au-dessus du maximum 100.0, utilisation du maximum
# Sortie : Volume ajusté : 150.0 → 100.0
```

---

## 📚 Voir aussi

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Obtenir les informations complètes du symbole (inclut volume_max)
- [calculate_position_size](calculate_position_size.md) - Calculer la taille de position avec le risque
- [can_open_position](can_open_position.md) - Valider si une position peut être ouverte
