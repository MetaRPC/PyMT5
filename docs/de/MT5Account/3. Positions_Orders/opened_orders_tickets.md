# Ticket-IDs offener Orders und Positionen abrufen

> **Anfrage:** Ticket-IDs aller aktuell offenen Orders und Positionen (leichtgewichtige Alternative zu vollständigen Details).

**API-Informationen:**

* **Low-Level-API:** `MT5Account.opened_orders_tickets(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.AccountHelper`
* **Proto-Definition:** `OpenedOrdersTickets` (definiert in `mt5-term-api-account-helper.proto`)

### RPC

* **Dienst:** `mt5_term_api.AccountHelper`
* **Methode:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Low-Level-Client (generiert):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Nur das Wesentliche

* **Was es ist.** Nur die Ticket-IDs offener Orders und Positionen abrufen, ohne vollständige Details.
* **Warum man es braucht.** Leichtgewichtige Prüfung, welche Orders/Positionen existieren. Effizienter als `opened_orders()`.
* **Wann man es verwendet.** Verwenden Sie dies, wenn Sie nur Ticket-IDs benötigen. Für vollständige Details verwenden Sie `opened_orders()`.

---

## 🎯 Zweck

Verwenden Sie es, um nur die Ticket-IDs abzurufen:

* Prüfen, welche Orders/Positionen aktuell offen sind
* Ticket-IDs für spätere Abfragen verfolgen
* Neue/geschlossene Orders effizient überwachen
* Geringere Last als vollständiges `opened_orders()`
* Schnelle Existenzprüfung vor dem Abrufen vollständiger Details

---

## 📚 Anleitung

Eine ausführliche Zeile-für-Zeile-Erklärung mit Beispielen finden Sie hier:
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Methodensignatur

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Anfragenachricht:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Leer - keine Parameter erforderlich
}
```

**Antwortnachricht:**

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

## 🔽 Eingabe

| Parameter     | Typ                     | Beschreibung                                            |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Deadline für den gRPC-Aufruf (UTC-datetime)             |
| `cancellation_event` | `asyncio.Event` (optional) | Ereignis zum Abbrechen der Operation             |

**Keine zusätzlichen Parameter** - diese Methode gibt nur Ticket-IDs zurück.

**Deadline-Optionen:**

```python
from datetime import datetime, timedelta, timezone

# Mit Deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Ohne Deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Ausgabe - `OpenedOrdersTicketsData`

| Feld                        | Typ                 | Python-Typ     | Beschreibung                                     |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Liste der Ticket-IDs von Pending-Orders          |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Liste der Ticket-IDs offener Positionen          |

**Rückgabewert:** Die Methode gibt ein `OpenedOrdersTicketsData`-Objekt zurück, bei dem beide Listen als Attribute zugänglich sind.

---

## 🧱 Zugehörige Enums (aus proto)

Diese Methode verwendet keine Enums.

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle `MT5Account`-Methoden verfügen über einen integrierten Schutz gegen vorübergehende gRPC-Fehler.
* **Leichtgewichtig:** Es werden nur Ticket-IDs zurückgegeben - eine viel kleinere Last als bei `opened_orders()`.
* **Zwei getrennte Listen:** Order-Tickets und Positions-Tickets befinden sich in getrennten Listen.
* **Verbindung erforderlich:** Sie müssen zuerst `connect_by_host_port()` oder `connect_by_server_name()` aufrufen.
* **Thread-Sicherheit:** Kann sicher gleichzeitig aus mehreren asyncio-Tasks aufgerufen werden.
* **UUID-Handhabung:** Die UUID der Terminal-Instanz wird vom Server automatisch generiert, falls nicht angegeben. Für explizite Kontrolle (z. B. in Streaming-Szenarien) übergeben Sie `id_=uuid4()` an den Konstruktor.

---

## 🔗 Anwendungsbeispiele

### 1) Alle Ticket-IDs abrufen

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

        print(f"Order-Tickets: {data.opened_orders_tickets}")
        print(f"Positions-Tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Prüfen, ob ein Ticket existiert

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Check if ticket ID exists in opened orders/positions"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} gefunden")
    else:
        print(f"[INFO] Ticket #{ticket} nicht gefunden")

    return exists

# Verwendung:
if await ticket_exists(account, 123456):
    print("Order/Position noch offen")
```

### 3) Ticket-Änderungen überwachen

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitor for changes in ticket IDs"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Neues Ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket geschlossen: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Verwendung:
# await monitor_tickets(account, interval=5.0)
```

### 4) Alle Tickets zusammengefasst abrufen

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Get all order and position tickets combined"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Tickets gesamt: {len(all_tickets)}")
    return all_tickets

# Verwendung:
tickets = await get_all_tickets(account)
print(f"Alle Tickets: {tickets}")
```

### 5) Mit einer vorherigen Momentaufnahme vergleichen

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Compare current tickets with previous snapshot"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Neue Orders: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Geschlossene Orders: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Neue Positionen: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Geschlossene Positionen: {result['closed_positions']}")

    return result

# Verwendung:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Typische Muster

### Schnelle Zählprüfung

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Get count of orders and positions"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Mengenoperationen auf Tickets

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Get ticket IDs as sets for easy comparison"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Siehe auch

* [opened_orders](./opened_orders.md) - Vollständige Details zu Orders und Positionen abrufen
* [positions_total](./positions_total.md) - Nur die Anzahl abrufen (noch leichter)
* [positions_history](./positions_history.md) - Historische geschlossene Positionen abrufen
