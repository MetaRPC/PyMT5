# Vérifier la disponibilité d'un symbole (`is_symbol_available`)

> **Méthode Sugar :** vérifie si un symbole de trading existe et est disponible.

**Informations sur l'API :**

* **Méthode :** `sugar.is_symbol_available(symbol)`
* **Renvoie :** un booléen indiquant si le symbole existe
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oui | - | Symbole de trading à vérifier (p. ex. "EURUSD") |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si le symbole existe et est disponible, `False` sinon |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Vérifie si le symbole existe chez le courtier
- Vérifie que le symbole est actuellement disponible
- Validation rapide avant de trader
- Renvoie un booléen (True/False)

**Comportements clés :**

- Renvoie False si le symbole n'existe pas
- Renvoie False si le symbole est désactivé
- Le nom du symbole est sensible à la casse
- Requête unique et rapide (pas par lot)
- Ne vérifie PAS si le symbole est négociable (seulement s'il existe)

---

## ⚡ Sous le capot

```
MT5Sugar.is_symbol_available()
    ↓ appelle
MT5Service.symbol_exist(symbol)
    ↓ appelle
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ Terminal MT5
    ↓ renvoie (exists: bool, _)
```

**Chaîne d'appels :**

1. Sugar appelle Service.symbol_exist() avec le nom du symbole
2. Service transmet à Account.symbol_exist()
3. Account envoie une requête gRPC au terminal
4. Le terminal vérifie si le symbole existe
5. Renvoie un tuple (exists: bool, unknown)
6. Sugar extrait et renvoie le booléen exists

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1672`
- Service : `src/pymt5/mt5_service.py:567`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Quand l'utiliser

**Utilisez `is_symbol_available()` quand :**
- Vous validez une saisie utilisateur avant de trader
- Vous vérifiez l'existence d'un symbole avant de récupérer ses infos
- Prévention d'erreur dans les boucles de trading
- Validation de symbole dans la configuration
- Construction d'applications de trading sûres

**À éviter quand :**
- Vous savez déjà que le symbole existe (sautez la vérification)
- Vous avez besoin des infos complètes du symbole (utilisez `get_symbol_info()`)
- Vous listez tous les symboles (utilisez `get_all_symbols()`)
- Le symbole est codé en dur et connu comme valide

---

## 🔗 Exemples

### Exemple 1 : valider le symbole avant de trader

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # Vérifie si le symbole existe
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} est disponible")

        # Sûr pour trader
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ordre placé : {ticket}")
    else:
        print(f"{symbol} non disponible chez ce courtier")

# Sortie :
# EURUSD est disponible
# Ordre placé : 123456789
```

### Exemple 2 : valider la saisie utilisateur

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # L'utilisateur fournit un symbole
    user_symbol = input("Saisissez un symbole : ").upper()

    # Valide
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Erreur : '{user_symbol}' n'est pas disponible")
        print("Veuillez vérifier le nom du symbole et réessayer")
        return

    # Continue avec un symbole valide
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol} : BID={info.bid}, ASK={info.ask}")

# Exemple d'interaction :
# Saisissez un symbole : FAKEUSD
# Erreur : 'FAKEUSD' n'est pas disponible
# Veuillez vérifier le nom du symbole et réessayer
```

### Exemple 3 : valider une liste de symboles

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

    # Liste de surveillance de l'utilisateur
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Valide tous les symboles
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Symboles valides ({len(valid_symbols)}) : {valid_symbols}")
    print(f"Symboles invalides ({len(invalid_symbols)}) : {invalid_symbols}")

# Sortie :
# Symboles valides (4) : ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Symboles invalides (1) : ['FAKEUSD']
```

---

## Pièges courants

**Piège 1 : sensibilité à la casse**
```python
# ERREUR : la casse du symbole compte
exists = await sugar.is_symbol_available("eurusd")
# Renvoie False si le courtier utilise "EURUSD"
```

**Solution :** utilisez toujours des majuscules
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Piège 2 : supposer que disponible signifie négociable**
```python
# Le symbole existe mais pourrait ne pas être négociable actuellement
if await sugar.is_symbol_available("EURUSD"):
    # Le symbole existe, mais il se peut que :
    # - Le marché soit fermé
    # - Le trading soit désactivé
    # - La marge soit insuffisante
    await sugar.buy_market("EURUSD", volume=0.1)  # Peut quand même échouer
```

**Solution :** gérez les erreurs de trade séparément
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Échec du trade : {e}")
```

**Piège 3 : vérifier avant chaque opération**
```python
# Vérifications redondantes
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Valide déjà

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Valide aussi
```

**Solution :** vérifiez une fois, puis continuez
```python
# Validation unique
if await sugar.is_symbol_available("EURUSD"):
    # Tous les appels suivants fonctionneront
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Conseils de pro

**Conseil 1 : valider avec une solution de repli**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Essaie le symbole principal, bascule sur le secours si indisponible."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} non disponible, utilisation de {fallback}")
        return fallback
    else:
        raise ValueError(f"Ni {primary} ni {fallback} ne sont disponibles")

# Utilisation
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Conseil 2 : fonction utilitaire de validation par lot**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Valide plusieurs symboles efficacement."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Utilisation
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Valides : {valid}")
print(f"Invalides : {invalid}")
```

**Conseil 3 : accesseur de symbole sûr**
```python
async def get_symbol_info_safe(symbol: str):
    """Récupère les infos du symbole avec vérification d'existence."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbole '{symbol}' non disponible")

    return await sugar.get_symbol_info(symbol)

# Utilisation
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Infos obtenues : {info.name}")
except ValueError as e:
    print(f"Erreur : {e}")
```

---

## 📚 Voir aussi

- [get_symbol_info](get_symbol_info.md) - Obtenir les informations complètes du symbole
- [get_all_symbols](get_all_symbols.md) - Lister tous les symboles disponibles
- [get_symbol_digits](get_symbol_digits.md) - Obtenir les décimales
