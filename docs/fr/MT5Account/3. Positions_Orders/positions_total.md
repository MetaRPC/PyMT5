# Obtenir le nombre total de positions ouvertes

> **Requête :** nombre total de positions actuellement ouvertes sur le compte de trading.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.positions_total(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradeFunctions`
* **Définition Proto :** `PositionsTotal` (définie dans `mt5-term-api-trade-functions.proto`)
* **Enums dans cette méthode :** 0 enum (simple recensement uniquement)

### RPC

* **Service :** `mt5_term_api.TradeFunctions`
* **Méthode :** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Client de bas niveau (généré) :** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir le nombre total de positions ouvertes sans récupérer les données détaillées des positions.
* **Pourquoi vous en avez besoin.** Vérification rapide des positions ouvertes. Utile pour la gestion des risques et la logique de trading.
* **Quand l'utiliser.** Utilisez-le lorsque vous n'avez besoin que du nombre. Utilisez `opened_orders()` pour les détails complets des positions.

---

## 🎯 Objectif

Utilisez-le pour obtenir un simple nombre de positions ouvertes :

* Vérifier s'il existe des positions ouvertes
* Surveiller le nombre de positions avant de placer de nouveaux trades
* Implémenter des limites de positions (nombre maximal de positions simultanées)
* Vérification rapide de l'état sans charger les données complètes des positions
* Efficace - transfert de données minimal

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Signature de la méthode

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Message de requête :**

```protobuf
message Empty {
  // No parameters needed
}
```

**Message de réponse :**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optionnel)  | Échéance pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

**Aucun paramètre supplémentaire** - cette méthode retourne uniquement le nombre total.

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone

# 1. Avec deadline (recommandé)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Avec événement d'annulation
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Sans deadline (utilise le timeout par défaut s'il est configuré)
result = await account.positions_total()
```

---

## ⬆️ Sortie - `PositionsTotalData`

| Champ             | Type    | Type Python | Description                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Nombre total de positions actuellement ouvertes  |

**Valeur de retour :** la méthode retourne un objet `PositionsTotalData` avec le champ `total_positions` accessible en tant qu'attribut.

**Accéder au nombre :**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Positions ouvertes : {count}")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** toutes les méthodes de `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Léger :** cette méthode ne retourne qu'un nombre - utilisez `opened_orders()` pour obtenir les détails complets des positions.
* **Connexion requise :** vous devez appeler `connect_by_host_port()` ou `connect_by_server_name()` avant d'utiliser cette méthode.
* **Nombre en temps réel :** le nombre reflète l'état actuel au moment de l'appel.
* **Sûreté vis-à-vis des threads :** toutes les méthodes asynchrones peuvent être appelées de façon concurrente en toute sécurité depuis plusieurs tâches asyncio.
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. Pour un contrôle explicite (par ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir le total des positions ouvertes

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Créer l'instance du compte
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Se connecter d'abord
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Définir la deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Obtenir le total des positions
        data = await account.positions_total(deadline=deadline)

        print(f"Total des positions ouvertes : {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Vérifier si des positions sont ouvertes

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Vérifier s'il existe des positions ouvertes.

    Returns:
        True s'il y a des positions ouvertes
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} position(s) ouverte(s)")
    else:
        print("[OK] Aucune position ouverte")

    return has_positions

# Utilisation :
if await has_open_positions(account):
    print("Le compte a des positions actives")
else:
    print("Le compte est à plat")
```

### 3) Vérificateur de limite de positions

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Vérifier si le nombre de positions actuel est sous la limite.

    Args:
        account: instance MT5Account
        max_positions: nombre maximal de positions ouvertes autorisées

    Returns:
        True si d'autres positions peuvent être ouvertes
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Limite de positions atteinte : {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Vous pouvez ouvrir {remaining} position(s) de plus")
    return True

# Utilisation :
if await check_position_limit(account, max_positions=5):
    # Placer un nouvel ordre
    pass
else:
    print("Impossible d'ouvrir une nouvelle position - limite atteinte")
```

### 4) Surveiller le nombre de positions

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Surveiller le nombre de positions toutes les N secondes.

    Args:
        account: instance MT5Account
        interval: intervalle de mise à jour en secondes
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Position ouverte : {count} au total")
                else:
                    print(f"[-] Position fermée : {count} au total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positions : {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await monitor_positions(account, interval=5.0)  # Mise à jour toutes les 5 secondes
```

### 5) Validation avant trade

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Valider que le compte peut accepter de nouvelles positions.

    Args:
        account: instance MT5Account
        max_positions: nombre maximal de positions simultanées autorisées

    Returns:
        True si le trading est autorisé
    """
    # Obtenir le nombre de positions
    data = await account.positions_total()
    count = data.total_positions

    # Vérifier la limite de positions
    if count >= max_positions:
        print(f"[ERROR] Limite de positions dépassée : {count}/{max_positions}")
        return False

    print(f"[OK] Positions actuelles : {count}/{max_positions}")
    return True

# Utilisation :
if await validate_can_trade(account, max_positions=10):
    # Placer un ordre
    pass
else:
    print("Trading bloqué - trop de positions")
```

### 6) Attendre la fermeture des positions

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Attendre que toutes les positions soient fermées.

    Args:
        account: instance MT5Account
        timeout_seconds: temps d'attente maximal
        check_interval: fréquence de vérification

    Raises:
        TimeoutError: si les positions ne se ferment pas dans le délai imparti
    """
    import time
    start_time = time.time()

    print("En attente de la fermeture de toutes les positions...")

    while True:
        # Vérifier le timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout : {data.total_positions} position(s) encore ouverte(s) après {timeout_seconds}s"
            )

        # Obtenir le nombre de positions
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Toutes les positions sont fermées")
            return

        print(f"[INFO] En attente... {count} position(s) encore ouverte(s)")
        await asyncio.sleep(check_interval)

# Utilisation :
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Système d'alerte sur le nombre de positions

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Alerter lorsque le nombre de positions atteint certains seuils.

    Args:
        account: instance MT5Account
        warning_threshold: avertir à ce nombre
        critical_threshold: critique à ce nombre
        interval: intervalle de vérification en secondes
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positions - à la limite !")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positions - approche de la limite")
            else:
                print(f"[OK] {count} positions")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Comparer le nombre de positions avec un objectif

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Comparer les positions actuelles avec un objectif.

    Args:
        account: instance MT5Account
        target_positions: nombre de positions visé

    Returns:
        Dictionnaire contenant les données de comparaison
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exactement à l'objectif : {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} au-dessus de l'objectif ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} en dessous de l'objectif ({current}/{target_positions})")

    return result

# Utilisation :
result = await compare_with_target(account, target_positions=5)
print(f"Statut : {result['status']}")
```

---

## Patterns courants

### Vérification rapide des positions

```python
async def is_flat(account: MT5Account) -> bool:
    """Vérifier si le compte n'a aucune position ouverte"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Garde-fou de limite de positions

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Vérifier si une autre position peut être ouverte"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Vérification des risques avant de trader

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Vérification complète des risques avant de trader"""
    data = await account.positions_total()

    # Pas plus de 10 positions simultanées
    if data.total_positions >= 10:
        print("[ERROR] Trop de positions ouvertes")
        return False

    print(f"[OK] Vérification des risques réussie ({data.total_positions} positions)")
    return True
```

---

## 📚 Voir aussi

* [opened_orders](./opened_orders.md) - Obtenir les détails complets de tous les ordres et positions ouverts
* [opened_orders_tickets](./opened_orders_tickets.md) - Obtenir les identifiants de ticket uniquement (plus léger que opened_orders)
* [positions_history](./positions_history.md) - Obtenir les positions fermées historiques
