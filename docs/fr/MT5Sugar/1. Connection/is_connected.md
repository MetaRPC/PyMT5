# Vérifier l'état de la connexion (`is_connected`)

> **Méthode Sugar :** vérifie si la connexion gRPC au serveur MT5 est active.

**Informations sur l'API :**

* **Méthode :** `sugar.is_connected()`
* **Retourne :** `True` si connecté, `False` sinon
* **Couche :** HIGH (MT5Sugar)
* **Type :** méthode synchrone (sans async/await)

---

## Signature de la méthode

```python
def is_connected(self) -> bool
```

---

## 🔽 Paramètres d'entrée

Aucun

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `bool` | `True` si le canal gRPC est dans l'état READY ou IDLE, `False` sinon |

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Vérifie l'état de connectivité du canal gRPC
- Retourne True pour les états READY ou IDLE
- Retourne False si le canal est indisponible ou en état d'erreur
- Ne tente pas de se connecter (vérification non bloquante)

**Comportements clés :**

- Méthode synchrone (pas besoin de await)
- Peut être appelée à tout moment (capture les exceptions)
- Ne modifie pas l'état de la connexion
- Retourne False en cas d'exception

---

## ⚡ Sous le capot

```
MT5Sugar.is_connected()
    ↓ accède à
MT5Service.get_account()
    ↓ vérifie l'état du canal
grpc.Channel.get_state(try_to_connect=False)
    ↓ retourne
ChannelConnectivity enum (READY/IDLE/...)
```

**Chaîne d'appels :**

1. Sugar accède au MT5Account sous-jacent depuis le service
2. Vérifie si le compte possède l'attribut channel
3. Appelle channel.get_state() avec try_to_connect=False
4. Compare l'état à READY ou IDLE
5. Retourne True si connecté, False sinon
6. Capture toutes les exceptions et retourne False

**Fichiers associés :**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Quand l'utiliser

**Utilisez `is_connected()` lorsque :**

- Vous vérifiez la connexion avant des opérations
- Vous mettez en place une surveillance de l'état de la connexion
- Vous validez l'état avant des opérations critiques
- Vous construisez une logique de reconnexion

**Ne l'utilisez pas lorsque :**

- Vous voulez faire un ping du serveur (utilisez `ping()`)
- Vous devez tester la réactivité réelle du serveur
- Vous voulez établir une connexion (utilisez quick_connect())

---

## 🔗 Exemples

### Exemple 1 : Vérification de connexion de base

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Créer une instance MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Vérifier la connexion (pas besoin de await - synchrone)
if sugar.is_connected():
    print("Connecté au serveur MT5")
else:
    print("Non connecté")

# Sortie :
# Connecté au serveur MT5
```

### Exemple 2 : Opérations conditionnelles

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Se connecter d'abord
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Vérifier avant l'opération
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Solde : ${balance}")
    else:
        print("Impossible d'obtenir le balance - non connecté")
```

### Exemple 3 : Boucle de surveillance de la connexion

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Surveiller la connexion toutes les 10 secondes
    while True:
        if sugar.is_connected():
            print("Connexion OK")
        else:
            print("Connexion perdue - reconnexion...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Pièges courants

**Piège 1 : Confusion avec ping**
```python
# is_connected() vérifie uniquement l'état du canal, pas la santé du serveur
if sugar.is_connected():
    # Le canal est ouvert, mais le serveur pourrait ne pas répondre
    pass
```

**Solution :** utilisez ping() pour une véritable vérification de la santé du serveur
```python
# Vérifier l'état du canal
channel_ok = sugar.is_connected()

# Vérifier la réactivité du serveur
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Entièrement connecté et réactif")
```

**Piège 2 : Utiliser await (la méthode est synchrone)**
```python
# ERREUR : is_connected() n'est PAS asynchrone
connected = await sugar.is_connected()  # SyntaxError
```

**Solution :** appelez sans await
```python
# Correct : appel synchrone
connected = sugar.is_connected()
```

**Piège 3 : Supposer que False signifie un échec permanent**
```python
if not sugar.is_connected():
    print("Connexion définitivement perdue")
    # Pas nécessairement vrai - peut-être juste en cours d'initialisation
```

**Solution :** combinez avec une logique de reconnexion
```python
if not sugar.is_connected():
    print("Non connecté - tentative de connexion")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Astuces de pro

**Astuce 1 : Vérification rapide avant de commencer**
```python
# Vérifier avant des opérations critiques
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Poursuivre avec les opérations
balance = await sugar.get_balance()
```

**Astuce 2 : Utiliser dans une assertion pour le débogage**
```python
# Garantir la connexion dans les tests
assert sugar.is_connected(), "Doit être connecté avant le test"

# Exécuter les opérations de test
await sugar.buy_market(volume=0.01)
```

**Astuce 3 : Journaliser les changements d'état de la connexion**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Connexion rétablie")
        else:
            print("Connexion perdue")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Voir aussi

- [ping](ping.md) - Tester la réactivité du serveur
- [quick_connect](quick_connect.md) - Se connecter au cluster MT5
