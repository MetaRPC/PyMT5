# Connexion rapide au cluster MT5 (`quick_connect`)

> **Méthode Sugar :** le moyen le plus simple de se connecter au serveur MT5 par nom de cluster.

**Informations sur l'API :**

* **Méthode :** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **Retourne :** None (lève une exception en cas d'échec)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `cluster_name` | `str` | Oui | - | Identifiant du cluster MT5 (p. ex. "FxPro-MT5 Demo") |
| `timeout_seconds` | `int` | Non | `30` | Secondes d'attente pour que le terminal soit prêt |
| `**kwargs` | - | Non | - | Réservé pour des options de connexion compatibles avec le futur |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `None` | Ne retourne rien en cas de succès, lève une exception en cas d'échec |

**Lève :**

- `RuntimeError` si les identifiants ne sont pas accessibles dans MT5Account
- `Exception` si la connexion au cluster échoue

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Se connecte au serveur MT5 à l'aide du nom de cluster
- Utilise les identifiants de MT5Account
- Valide la connexion avec le terminal
- Attend jusqu'à 30 secondes que le terminal soit prêt
- Met à jour le GUID de session depuis le serveur

**Comportements clés :**

- Méthode de connexion la plus simple (juste le nom de cluster)
- Utilise connect_by_server_name en interne
- Bloque jusqu'à ce que le terminal soit prêt ou que le délai expire
- Idéale pour se reconnecter ou changer de compte

---

## ⚡ Sous le capot

```
MT5Sugar.quick_connect()
    ↓ valide les identifiants
    ↓ appelle
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ attend que le terminal soit prêt (délai de 30 s)
    ↓ met à jour le GUID de session
```

**Chaîne d'appels :**

1. Sugar accède au MT5Account sous-jacent
2. Valide l'existence des attributs user et password
3. Appelle Account.connect_by_server_name() avec le nom de cluster
4. Le compte envoie la requête gRPC ConnectEx au terminal
5. Le terminal valide les identifiants et se connecte
6. Attend terminal_is_alive avec un délai de 30 secondes
7. Met à jour le GUID de session depuis la réponse du serveur
8. Retourne en cas de succès ou lève une exception

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## Quand l'utiliser

**Utilisez `quick_connect()` lorsque :**

- Première connexion au serveur MT5
- Reconnexion après une déconnexion
- Changement entre clusters démo/réel
- Connexion simple sans configuration complexe

**Ne l'utilisez pas lorsque :**

- Vous avez besoin de paramètres de connexion personnalisés
- Vous ne connaissez pas le nom du cluster
- Vous voulez une connexion non bloquante

---

## 🔗 Exemples

### Exemple 1 : Connexion de base

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # Créer le compte avec les identifiants
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Se connecter au cluster démo FxPro
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("Connexion réussie")

    # Vérifier la connexion
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Solde : ${balance}")
```

### Exemple 2 : Connexion avec un délai personnalisé

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Autoriser jusqu'à 60 secondes pour que le terminal soit prêt
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("Connecté")
```

### Exemple 3 : Reconnexion automatique en cas d'échec

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"Tentative de connexion {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("Connexion réussie")
            break

        except Exception as e:
            print(f"Tentative {attempt} échouée : {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2, 4, 6 secondes
                print(f"Nouvel essai dans {wait_time} secondes...")
                await asyncio.sleep(wait_time)
            else:
                print("Toutes les tentatives de connexion ont échoué")
                raise

    # Vérifier la connexion
    if await sugar.ping():
        print("Le serveur est réactif")
```

---

## Pièges courants

**Piège 1 : Mauvais nom de cluster**
```python
# ERREUR : le nom de cluster n'existe pas ou faute de frappe
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # Mauvais tiret
except Exception as e:
    print(e)  # Échec de la connexion
```

**Solution :** utilisez le nom exact du cluster fourni par le courtier
```python
# Obtenez le nom de cluster depuis la documentation de votre courtier
await sugar.quick_connect("FxPro-MT5 Demo")  # Correct
```

**Piège 2 : Identifiants non définis**
```python
# ERREUR : MT5Account créé sans identifiants
account = MT5Account(id_=uuid4())  # Pas de user/password
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**Solution :** utilisez toujours create() avec les identifiants
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**Piège 3 : Ne pas gérer l'échec de connexion**

```python
# Aucune gestion d'erreur
await sugar.quick_connect("FxPro-MT5 Demo")
# En cas d'échec, le programme plante
```

**Solution :** enveloppez dans un try-except
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("Connecté")
except Exception as e:
    print(f"Échec de la connexion : {e}")
    # Gérer proprement
```

---

## Astuces de pro

**Astuce 1 : Stocker le nom de cluster dans la configuration**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**Astuce 2 : Vérifier la connexion après la connexion**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# Vérifier à la fois le canal et le serveur
assert sugar.is_connected(), "Canal non connecté"
assert await sugar.ping(), "Le serveur ne répond pas"

print("Entièrement connecté et vérifié")
```

**Astuce 3 : Basculer entre démo et réel**
```python
# Se connecter à la démo
await sugar.quick_connect("FxPro-MT5 Demo")
print("Trading sur DEMO")

# Plus tard : passer au réel (si vous utilisez un compte différent)
# Note : vous devez créer un nouveau MT5Account avec les identifiants réels
# quick_connect() utilise les identifiants existants
```

**Astuce 4 : Utiliser un contexte pour un nettoyage automatique**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # Effectuer des opérations de trading
        balance = await sugar.get_balance()
        print(f"Solde : ${balance}")

    finally:
        # Nettoyage si nécessaire
        print("Session terminée")
```

---

## 📚 Voir aussi

- [is_connected](is_connected.md) - Vérifier l'état de la connexion
- [ping](ping.md) - Tester la réactivité du serveur
