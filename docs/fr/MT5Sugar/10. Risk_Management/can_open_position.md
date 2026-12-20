# Vérifier si une position peut être ouverte (`can_open_position`)

> **Méthode Sugar :** valide si une position peut être ouverte avec les paramètres spécifiés.

**Informations sur l'API :**

* **Méthode :** `sugar.can_open_position(symbol, volume)`
* **Renvoie :** un tuple (can_open: bool, reason: str)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading (p. ex. "EURUSD") |
| `volume` | `float` | Oui | - | Volume de la position en lots |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `Tuple[bool, str]` | Premier élément : True si l'ouverture est possible, False sinon. Second élément : chaîne de motif ("OK" ou description de l'erreur) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Valide l'ordre avant son placement effectif
- Vérifie les exigences de marge
- Vérifie la disponibilité du symbole
- Vérifie les contraintes de volume
- Renvoie le résultat de validation avec un motif

**Comportements clés :**

- Simule un ordre BUY au prix ASK actuel
- Ne place PAS réellement d'ordre
- Utilise la fonction order_check de MT5
- Renvoie un tuple (success, message)
- Code de retour 0 = OK
- Code différent de zéro = échec de la validation

---

## ⚡ Sous le capot

```
MT5Sugar.can_open_position()
    ↓ appelle
MT5Service.get_symbol_tick(symbol)
    ↓ crée MrpcMqlTradeRequest (BUY à l'ASK)
    ↓ encapsule dans OrderCheckRequest
    ↓ appelle
MT5Service.check_order(request)
    ↓ appelle
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ le Terminal MT5 valide l'ordre
    ↓ renvoie (returned_code, comment)
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_symbol_tick() pour le prix actuel
2. Sugar crée MrpcMqlTradeRequest avec un ordre BUY
3. Sugar encapsule la requête dans OrderCheckRequest
4. Sugar appelle Service.check_order()
5. Service transmet à Account.order_check()
6. Account envoie une requête gRPC de vérification d'ordre
7. Le terminal valide les paramètres de l'ordre
8. Renvoie le résultat avec le code et le commentaire
9. Sugar renvoie un tuple (success: bool, reason: str)

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1774`
- Service : `src/pymt5/mt5_service.py:1018`

---

## Quand l'utiliser

**Utilisez `can_open_position()` quand :**
- Vous validez des ordres avant placement
- Vous vérifiez la disponibilité de la marge
- Contrôles préalables dans les systèmes de trading
- Prévention d'erreur
- Construction d'applications de trading sûres

**À éviter quand :**
- Vous êtes déjà sûr que l'ordre réussira
- La performance est critique (ajoute un appel supplémentaire)
- La validation de l'ordre est redondante
- Test avec un compte démo

---

## 🔗 Exemples

### Exemple 1 : valider avant d'ouvrir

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

    symbol = "EURUSD"
    volume = 1.0

    # Vérifie si l'ouverture est possible
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validation réussie : {reason}")

        # Sûr pour ouvrir
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordre ouvert : {ticket}")
    else:
        print(f"Impossible d'ouvrir la position : {reason}")

# Sortie :
# Validation réussie : OK
# Ordre ouvert : 123456789
```

### Exemple 2 : vérifier la marge avant de trader

```python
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

    # On veut ouvrir une grande position
    desired_volume = 10.0

    # Vérifie si c'est possible
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Impossible d'ouvrir {desired_volume} lots : {reason}")

        # Essaie une taille plus petite
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Ouverture possible de {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Ouvert : {ticket}")
                break
    else:
        print(f"Ouverture possible des {desired_volume} lots complets")

# Sortie :
# Impossible d'ouvrir 10.0 lots : Check failed: code=1
# Ouverture possible de 2.0 lots
# Ouvert : 123456789
```

### Exemple 3 : valider plusieurs symboles

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Vérifie plusieurs symboles
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Vérification des symboles négociables :")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol} : OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol} : {reason}")

    print(f"\nNégociables ({len(tradable)}) : {tradable}")
    print(f"Non négociables ({len(not_tradable)}) : {not_tradable}")
```

---

## Pièges courants

**Piège 1 : attendre des messages d'erreur détaillés**
```python
# ERREUR : la chaîne de motif peut ne pas être très descriptive
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # Peut n'être que "Check failed: code=1"
```

**Solution :** vérifiez les conditions spécifiques séparément
```python
# Vérifie la marge séparément
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Marge insuffisante : besoin de ${margin_needed:.2f}, disponible ${free_margin:.2f}")
```

**Piège 2 : supposer que la validation garantit le succès**
```python
# La validation a réussi mais l'ordre peut quand même échouer
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Les conditions de marché peuvent changer entre la vérification et l'exécution
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # Peut quand même échouer
```

**Solution :** gérez les erreurs d'ordre
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Échec de l'ordre malgré la validation : {e}")
```

**Piège 3 : ne valider que les ordres BUY**
```python
# can_open_position ne vérifie que les ordres BUY
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# Mais vous pourriez vouloir ouvrir un SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Solution :** la validation est indifférente à la direction pour la marge
```python
# Pour la marge, la validation BUY/SELL est similaire
# Les exigences de volume et de marge sont identiques
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Les deux directions devraient fonctionner
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Conseils de pro

**Conseil 1 : wrapper de trading sûr**
```python
async def safe_buy_market(sugar, symbol, volume):
    """Ouvre une position BUY avec validation."""
    # Valide d'abord
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Impossible d'ouvrir la position : {reason}")

    # Ouvre la position
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Utilisation
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Ouvert : {ticket}")
except ValueError as e:
    print(f"Erreur : {e}")
```

**Conseil 2 : trouver le volume négociable maximal**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Trouve le volume maximal qui peut être ouvert."""
    volume = start_volume

    # Recherche dichotomique du maximum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Essaie la moitié
        volume = volume / 2

    return 0.01  # Minimum

# Utilisation
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Volume maximal : {max_vol} lots")
```

**Conseil 3 : liste de contrôle de validation avant trade**
```python
async def validate_trade(sugar, symbol, volume):
    """Validation complète du trade."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Vérification 1 : le symbole existe
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbole non disponible"

    # Vérification 2 : la position peut être ouverte
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Échec de la validation : {reason}"

    # Vérification 3 : contrôle de la marge
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Marge insuffisante : ${margin_needed:.2f} nécessaires, ${free_margin:.2f} disponibles"

    return checks, "Toutes les vérifications ont réussi"

# Utilisation
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validation : {message}")
print(f"Vérifications : {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 Voir aussi

- [calculate_required_margin](calculate_required_margin.md) - Calculer la marge nécessaire
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Vérifier la marge disponible
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Ouvrir une position BUY
- [calculate_position_size](calculate_position_size.md) - Calculer une taille de position sûre
