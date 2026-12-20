# Attendre une mise à jour du prix (`wait_for_price`)

> **Méthode Sugar :** attend une mise à jour de prix valide avec un délai configurable.

**Informations sur l'API :**

* **Méthode :** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Retourne :** la dataclass `PriceInfo` lorsqu'un prix est reçu
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Nom du symbole (utilise le défaut si non spécifié) |
| `timeout` | `float` | Non | `5.0` | Temps d'attente maximal en secondes |

---

## Valeur de retour

| Champ | Type | Description |
|-------|------|-------------|
| `symbol` | `str` | Nom du symbole |
| `bid` | `float` | Prix BID actuel (prix de vente) |
| `ask` | `float` | Prix ASK actuel (prix d'achat) |
| `spread` | `float` | Spread actuel (ask - bid) |
| `time` | `datetime` | Timestamp du prix |

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Tente de récupérer un prix dans la période du délai
- Utilise asyncio.timeout pour une opération limitée dans le temps
- Lève TimeoutError si aucun prix n'est reçu à temps
- Retourne PriceInfo en cas de succès

**Comportements clés :**

- Lève `ValueError` si aucun symbole n'est spécifié et qu'aucun défaut n'est défini
- Lève `TimeoutError` si le délai expire avant la réception d'un prix
- Le délai par défaut est de 5 secondes
- Appelle `get_price_info()` en interne

---

## ⚡ Sous le capot

```
MT5Sugar.wait_for_price()
    ↓ enveloppe avec un délai
MT5Sugar.get_price_info()
    ↓ appelle
MT5Service.get_symbol_tick()
    ↓ appelle
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar enveloppe get_price_info() avec un contexte asyncio.timeout
2. Si un prix est reçu dans le délai, retourne PriceInfo
3. Si le délai expire, lève TimeoutError avec un message descriptif
4. Le mécanisme de délai empêche un blocage indéfini

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Appel interne à get_price_info : `src/pymt5/mt5_sugar.py:530`

---

## Quand l'utiliser

**Utilisez `wait_for_price()` lorsque :**

- Vous démarrez et devez garantir la connexion au marché
- Vous validez qu'un symbole a des cotations en direct
- Vous avez besoin d'un prix avec une garantie de délai
- Vous construisez des séquences de démarrage robustes

**Ne l'utilisez pas lorsque :**

- Vous savez que le marché est ouvert (utilisez `get_price_info()`)
- Vous avez besoin de mises à jour en streaming (utilisez le streaming du profit des positions)
- Le délai n'a pas d'importance (utilisez `get_price_info()`)

---

## 🔗 Exemples

### Exemple 1 : Démarrage de connexion sûr

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Attendre jusqu'à 10 secondes un prix valide
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Connexion validée ! BID : {price.bid}")

    except TimeoutError as e:
        print(f"Échec de l'obtention du prix : {e}")
        await sugar.disconnect()
        return

    # Poursuivre avec la logique de trading
    await sugar.disconnect()
```

### Exemple 2 : Validation de plusieurs symboles

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID : {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Aucune cotation disponible")

    await sugar.disconnect()
```

### Exemple 3 : Réessayer avec backoff exponentiel

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Succès à la tentative {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Tentative {attempt + 1} échouée, nouvel essai...")
            timeout *= 2  # Backoff exponentiel

            if attempt == max_attempts - 1:
                print("Toutes les tentatives ont échoué")

    await sugar.disconnect()
```

---

## Pièges courants

**Piège 1 : Délai trop court**
```python
# ERREUR : délai trop court pour les connexions lentes
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Échoue même avec une connexion valide
    pass
```

**Solution :** utilisez un délai raisonnable (5 à 10 secondes)
```python
# Laissez assez de temps pour le réseau et le terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Piège 2 : Utiliser pendant la fermeture du marché**
```python
# Marché fermé, le délai expirera toujours
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Attendu les week-ends et jours fériés
    pass
```

**Solution :** vérifiez d'abord les heures du marché ou gérez le délai proprement
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Le marché est peut-être fermé ou le symbole indisponible")
```

**Piège 3 : Ne pas gérer TimeoutError**
```python
# ERREUR : une exception non gérée fait planter le programme
price = await sugar.wait_for_price(timeout=3.0)  # Peut lever !
```

**Solution :** enveloppez toujours dans un try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Gérer le délai proprement
    logger.error(f"Price timeout: {e}")
```

---

## Astuces de pro

**Astuce 1 : Valider la connexion après la connexion**
```python
await sugar.quick_connect("YourBroker-Demo")

# Garantir que la connexion est pleinement opérationnelle
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Connexion prête")
except TimeoutError:
    print("Connexion établie mais aucune donnée de marché")
```

**Astuce 2 : Utiliser pour détecter les heures du marché**
```python
# Vérification rapide de la disponibilité du marché
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Marché {'ouvert' if market_open else 'fermé'}")
```

**Astuce 3 : Combiner avec la sélection de symbole**
```python
# Garantir que le symbole est sélectionné et a des cotations
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Attendre un prix pour confirmer que la sélection a fonctionné
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} sélectionné et reçoit des cotations")
except TimeoutError:
    print(f"Échec de la sélection de {symbol} ou aucune cotation")
```

---

## 📚 Voir aussi

- [get_price_info](get_price_info.md) - Obtenir le prix sans délai
- [get_bid](get_bid.md) - Obtenir uniquement le prix BID
- [get_ask](get_ask.md) - Obtenir uniquement le prix ASK
- [get_spread](get_spread.md) - Obtenir uniquement le spread
