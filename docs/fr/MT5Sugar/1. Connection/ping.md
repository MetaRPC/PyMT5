# Ping du serveur MT5 (`ping`)

> **Méthode Sugar :** teste la réactivité du serveur avec une requête légère.

**Informations sur l'API :**

* **Méthode :** `sugar.ping(timeout: float = 5.0)`
* **Retourne :** `True` si le serveur répond, `False` sinon
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `timeout` | `float` | Non | `5.0` | Délai d'attente en secondes pour la tentative de ping |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si le serveur répond dans le délai imparti, `False` sinon |

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Envoie une requête légère au serveur MT5
- Attend une réponse dans la période du délai imparti
- Teste la santé réelle du serveur (pas seulement l'état du canal)
- Retourne False en cas de délai dépassé ou d'erreur

**Comportements clés :**

- Utilise get_symbols_total() comme requête de ping
- Délai par défaut de 5 secondes
- Capture TimeoutError et toutes les exceptions
- Ne modifie aucun état

---

## ⚡ Sous le capot

```
MT5Sugar.ping()
    ↓ enveloppe avec asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ appelle
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar enveloppe la requête avec un contexte asyncio.timeout
2. Appelle Service.get_symbols_total() avec selected_only=True
3. Le service transmet à Account.symbols_total()
4. Le compte envoie la requête gRPC au terminal
5. Si la réponse arrive dans le délai, retourne True
6. En cas de délai dépassé ou d'exception, retourne False

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## Quand l'utiliser

**Utilisez `ping()` lorsque :**

- Vous testez la réactivité réelle du serveur
- Vous validez la connexion après un délai dépassé
- Vous effectuez des contrôles de santé dans des systèmes de surveillance
- Avant des opérations critiques

**Ne l'utilisez pas lorsque :**

- Vous n'avez besoin que de l'état du canal (utilisez `is_connected()`)
- Vous effectuez des opérations réelles (pas besoin de ping au préalable)
- Vous faites des vérifications à haute fréquence (trop de surcharge)

---

## 🔗 Exemples

### Exemple 1 : Ping de base du serveur

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping du serveur
    responsive = await sugar.ping()

    if responsive:
        print("Le serveur est réactif")
    else:
        print("Le serveur ne répond pas")

# Sortie :
# Le serveur est réactif
```

### Exemple 2 : Ping avec délai personnalisé

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Ping rapide avec un délai de 2 secondes
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Le serveur a répondu en moins de 2 secondes")
    else:
        print("Serveur lent ou ne répondant pas")
```

### Exemple 3 : Moniteur de santé de la connexion

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # Vérifier à la fois le canal et le serveur
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Santé : OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Santé : ÉCHEC ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Reconnexion...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## Pièges courants

**Piège 1 : Utiliser pour chaque opération**
```python
# MAUVAIS : faire un ping avant chaque opération
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # Trop de surcharge !
```

**Solution :** faites un ping périodiquement, pas avant chaque opération
```python
# Ping une fois au démarrage
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Puis effectuez les opérations sans ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**Piège 2 : Délai trop court**
```python
# ERREUR : un délai de 0,1 seconde est trop court
responsive = await sugar.ping(timeout=0.1)
# Peut échouer même avec une bonne connexion
```

**Solution :** utilisez un délai raisonnable (2 à 5 secondes)
```python
# Laissez assez de temps pour l'aller-retour réseau
responsive = await sugar.ping(timeout=3.0)
```

**Piège 3 : Ne pas gérer un résultat False**
```python
# Aucune action lorsque le ping échoue
if not await sugar.ping():
    pass  # Et maintenant ?
```

**Solution :** mettez en place une logique de récupération
```python
if not await sugar.ping():
    print("Échec du ping - tentative de reconnexion")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Échec de la reconnexion : {e}")
```

---

## Astuces de pro

**Astuce 1 : Combiner avec is_connected pour une vérification complète**

```python
# Vérification complète de la connexion
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Vérification rapide du canal
    server_ok = await sugar.ping()     # Test réel du serveur

    return channel_ok and server_ok

# À utiliser avant des opérations critiques
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**Astuce 2 : Utiliser des délais progressifs**
```python
# Essayer un ping rapide d'abord, puis plus long
async def smart_ping(sugar):
    # Tentative rapide (1 seconde)
    if await sugar.ping(timeout=1.0):
        return True

    # Tentative plus lente (5 secondes)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**Astuce 3 : Journaliser la latence du ping**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping : délai dépassé")

    return responsive
```

---

## 📚 Voir aussi

- [is_connected](is_connected.md) - Vérifier l'état du canal
- [quick_connect](quick_connect.md) - Se connecter au cluster MT5
