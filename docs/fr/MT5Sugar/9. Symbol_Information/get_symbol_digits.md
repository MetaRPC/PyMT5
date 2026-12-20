# Obtenir les décimales d'un symbole (`get_symbol_digits`)

> **Méthode Sugar :** renvoie le nombre de décimales du prix d'un symbole.

**Informations sur l'API :**

* **Méthode :** `sugar.get_symbol_digits(symbol)`
* **Renvoie :** le nombre de chiffres après la virgule (entier)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Nombre de décimales (p. ex. 5 pour EURUSD, 3 pour USDJPY, 2 pour XAUUSD) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Obtient la précision décimale des prix du symbole
- Essentielle pour le formatage des prix
- Utilisée dans les calculs de prix
- Valeur spécifique au courtier

**Comportements clés :**

- Les majeures du Forex ont généralement 5 décimales (EURUSD : 1.08432)
- Les paires JPY ont généralement 3 décimales (USDJPY : 149.385)
- Les métaux ont généralement 2 décimales (XAUUSD : 2043.50)
- Nécessaire pour un affichage correct des prix
- Utilisée dans les calculs d'arrondi

---

## ⚡ Sous le capot

```
MT5Sugar.get_symbol_digits()
    ↓ appelle
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ appelle
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ Terminal MT5
    ↓ renvoie la valeur des décimales
```

**Chaîne d'appels :**

1. Sugar appelle Service.get_symbol_integer() avec la propriété SYMBOL_DIGITS
2. Service transmet à Account.symbol_info_integer()
3. Account envoie une requête gRPC avec l'enum de propriété
4. Le terminal récupère la valeur des décimales du symbole
5. Renvoie un entier (nombre de décimales)

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1697`
- Service : `src/pymt5/mt5_service.py:497`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Quand l'utiliser

**Utilisez `get_symbol_digits()` quand :**

- Vous formatez des prix pour l'affichage
- Vous arrondissez des prix à une précision valide
- Vous calculez des différences de prix
- Vous journalisez des valeurs de prix
- Vous construisez une validation de saisie de prix

**À éviter quand :**

- Vous avez déjà un SymbolInfo (utilisez info.digits)
- Les symboles sont codés en dur avec des décimales connues
- Vous n'avez pas besoin d'un formatage précis
- Vous travaillez avec des volumes (pas des prix)

---

## 🔗 Exemples

### Exemple 1 : formater correctement les prix

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Récupère les décimales
        digits = await sugar.get_symbol_digits(symbol)

        # Récupère le prix actuel
        bid = await sugar.get_bid(symbol)

        # Formate avec la précision correcte
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol} : {formatted} ({digits} décimales)")

# Sortie :
# EURUSD : 1.08432 (5 décimales)
# USDJPY : 149.385 (3 décimales)
# XAUUSD : 2043.50 (2 décimales)
```

### Exemple 2 : arrondir un prix à une précision valide

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # L'utilisateur calcule un prix personnalisé
    calculated_price = 1.084567890123  # Trop de décimales

    # Récupère la précision valide
    digits = await sugar.get_symbol_digits(symbol)

    # Arrondit à la précision valide
    valid_price = round(calculated_price, digits)

    print(f"Calculé : {calculated_price}")
    print(f"Arrondi ({digits} décimales) : {valid_price:.{digits}f}")

    # Maintenant sûr à utiliser dans un ordre
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Sortie :
# Calculé : 1.084567890123
# Arrondi (5 décimales) : 1.08457
```

### Exemple 3 : calculer la valeur d'un pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Récupère deux prix
    price1 = 1.08432
    price2 = 1.08567

    # Récupère les décimales pour déterminer la taille du pip
    digits = await sugar.get_symbol_digits(symbol)

    # Calcule la différence
    diff = abs(price2 - price1)

    # Convertit en pips selon les décimales
    if digits == 5 or digits == 3:
        # Cotation à 5 décimales : 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # Cotation à 4 décimales : 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} décimales) :")
    print(f"Prix 1 : {price1:.{digits}f}")
    print(f"Prix 2 : {price2:.{digits}f}")
    print(f"Différence : {pips:.1f} pips")

# Sortie :
# EURUSD (5 décimales) :
# Prix 1 : 1.08432
# Prix 2 : 1.08567
# Différence : 13.5 pips
```

---

## Pièges courants

**Piège 1 : coder les décimales en dur**
```python
# ERREUR : les décimales peuvent varier selon le courtier
price = 1.08432
formatted = f"{price:.5f}"  # Suppose 5 décimales

# Fonctionne pour certains courtiers, échoue pour d'autres
```

**Solution :** récupérez toujours dynamiquement
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Piège 2 : confondre les décimales avec le point**
```python
# ERREUR : décimales != valeur du point
digits = await sugar.get_symbol_digits("EURUSD")  # Renvoie 5

# Ce n'est PAS la même chose que le point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Solution :** utilisez SymbolInfo pour le point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Piège 3 : utiliser le mauvais séparateur décimal**
```python
# Les paramètres régionaux du système peuvent utiliser une virgule
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Peut afficher "1,08432" selon les paramètres régionaux

# MT5 attend un point, pas une virgule
```

**Solution :** forcez le séparateur point
```python
# Utilisez toujours le point pour MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Ou utilisez un formatage explicite
formatted = "{:.{}f}".format(price, digits)
```

---

## Conseils de pro

**Conseil 1 : fonction utilitaire de formatage de prix**
```python
async def format_price(sugar, symbol, price):
    """Formate le prix avec la précision correcte pour le symbole."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Utilisation
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID : {formatted}")
```

**Conseil 2 : validateur de prix**
```python
async def validate_price_precision(sugar, symbol, price):
    """Vérifie si le prix a une précision valide."""
    digits = await sugar.get_symbol_digits(symbol)

    # Arrondit à la précision valide
    rounded = round(price, digits)

    # Vérifie s'il a changé
    if rounded != price:
        print(f"Avertissement : prix {price} arrondi à {rounded:.{digits}f}")
        return rounded

    return price

# Utilisation
price = 1.084567890  # Trop de décimales
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Conseil 3 : tableau de prix multi-symboles**
```python
async def price_table(sugar, symbols):
    """Affiche les prix formatés pour plusieurs symboles."""
    print(f"{'Symbole':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Utilisation
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Sortie :
# Symbole    BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Voir aussi

- [get_symbol_info](get_symbol_info.md) - Obtenir les informations complètes du symbole (inclut les décimales)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - Obtenir le prix BID actuel
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - Obtenir le prix ASK actuel
