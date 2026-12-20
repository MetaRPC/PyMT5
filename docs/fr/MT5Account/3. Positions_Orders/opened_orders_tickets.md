# Obtenir les identifiants de ticket des ordres et positions ouverts

> **Requête :** identifiants de ticket de tous les ordres et positions actuellement ouverts (alternative légère aux détails complets).

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.opened_orders_tickets(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `OpenedOrdersTickets` (définie dans `mt5-term-api-account-helper.proto`)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir uniquement les identifiants de ticket des ordres et positions ouverts, sans les détails complets.
* **Pourquoi vous en avez besoin.** Vérification légère de quels ordres/positions existent. Plus efficace que `opened_orders()`.
* **Quand l'utiliser.** Utilisez-le lorsque vous n'avez besoin que des identifiants de ticket. Utilisez `opened_orders()` pour les détails complets.

---

## 🎯 Objectif

Utilisez-le pour obtenir uniquement les identifiants de ticket :

* Vérifier quels ordres/positions sont actuellement ouverts
* Suivre les identifiants de ticket pour des requêtes ultérieures
* Surveiller efficacement les ordres nouveaux/fermés
* Charge utile plus légère que `opened_orders()` complet
* Vérification rapide de l'existence avant de récupérer les détails complets

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Signature de la méthode

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Message de requête :**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Message de réponse :**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optionnel)  | Échéance pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

**Aucun paramètre supplémentaire** - cette méthode retourne uniquement les identifiants de ticket.

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone

# Avec deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Sans deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Sortie - `OpenedOrdersTicketsData`

| Champ                       | Type                | Type Python    | Description                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Liste des identifiants de ticket des ordres en attente |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Liste des identifiants de ticket des positions ouvertes |

**Valeur de retour :** la méthode retourne un objet `OpenedOrdersTicketsData` avec les deux listes accessibles en tant qu'attributs.

---

## 🧱 Enums associés (du proto)

Aucun enum utilisé par cette méthode.

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** toutes les méthodes de `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires.
* **Léger :** seuls les identifiants de ticket sont retournés - charge utile bien plus petite que `opened_orders()`.
* **Deux listes distinctes :** les tickets d'ordres et les tickets de positions sont dans des listes séparées.
* **Connexion requise :** vous devez d'abord appeler `connect_by_host_port()` ou `connect_by_server_name()`.
* **Sûreté vis-à-vis des threads :** peut être appelée de façon concurrente en toute sécurité depuis plusieurs tâches asyncio.
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. Pour un contrôle explicite (par ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir tous les identifiants de ticket

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Tickets d'ordres : {data.opened_orders_tickets}")
        print(f"Tickets de positions : {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Vérifier si un ticket existe

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Vérifier si l'identifiant de ticket existe dans les ordres/positions ouverts"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} trouvé")
    else:
        print(f"[INFO] Ticket #{ticket} introuvable")

    return exists

# Utilisation :
if await ticket_exists(account, 123456):
    print("L'ordre/la position est toujours ouvert(e)")
```

### 3) Surveiller les changements de tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Surveiller les changements dans les identifiants de ticket"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nouveau ticket : #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket fermé : #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await monitor_tickets(account, interval=5.0)
```

### 4) Obtenir tous les tickets combinés

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Obtenir tous les tickets d'ordres et de positions combinés"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Total des tickets : {len(all_tickets)}")
    return all_tickets

# Utilisation :
tickets = await get_all_tickets(account)
print(f"Tous les tickets : {tickets}")
```

### 5) Comparer avec un instantané précédent

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Comparer les tickets actuels avec un instantané précédent"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nouveaux ordres : {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Ordres fermés : {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nouvelles positions : {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Positions fermées : {result['closed_positions']}")

    return result

# Utilisation :
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Patterns courants

### Vérification rapide du nombre

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Obtenir le nombre d'ordres et de positions"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Opérations sur des ensembles de tickets

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Obtenir les identifiants de ticket sous forme d'ensembles pour faciliter la comparaison"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Voir aussi

* [opened_orders](./opened_orders.md) - Obtenir les détails complets des ordres et positions
* [positions_total](./positions_total.md) - Obtenir le recensement uniquement (encore plus léger)
* [positions_history](./positions_history.md) - Obtenir les positions fermées historiques
