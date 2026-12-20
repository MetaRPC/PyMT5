# Kunin ang Ticket ID ng Bukas na Order at Posisyon

> **Request:** ticket IDs of all currently opened orders and positions (lightweight alternative to full details).

**Impormasyon sa API:**

* **Low-level API:** `MT5Account.opened_orders_tickets(...)` (tinukoy sa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Definisyon ng Proto:** `OpenedOrdersTickets` (tinukoy sa `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Low-level client (generated):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Ang mahalaga lang

* **Ano ito.** Kunin ang ticket ID lang ng bukas na order at posisyon nang walang buong detalye.
* **Bakit mo kailangan ito.** Magaan na check kung anong order/posisyon ang mayroon. Mas efficient kaysa `opened_orders()`.
* **Kailan gamitin.** Kapag ticket ID lang ang kailangan mo. Gamitin ang `opened_orders()` para sa buong detalye.

---

## 🎯 Layunin

Gamitin para makuha ang ticket ID lang:

* Alamin kung aling order/posisyon ang bukas
* Subaybayan ang ticket ID para sa susunod na query
* Epektibong subaybayan ang bagong/saradong order
* Mas magaang payload kaysa buong `opened_orders()`
* Mabilis na existence check bago kunin ang buong detalye

---

## 📚 Tutorial

Para sa detalyadong paliwanag nang linya-linya kasama ang mga halimbawa, tingnan:
**-> [opened_orders_tickets - Paano ito gumagana](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Method signature

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Request message:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Reply message:**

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

## 🔽 Input

| Parameter     | Type                    | Paglalarawan                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opsyonal)   | Deadline para sa gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (opsyonal) | Event para kanselahin ang operasyon                    |

**Walang karagdagang parameter** - this method returns ticket IDs only.

**Mga opsyon sa deadline:**

```python
from datetime import datetime, timedelta, timezone

# With deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Without deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Output - `OpenedOrdersTicketsData`

| Field                       | Type                | Python Type    | Paglalarawan                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | List ng ticket ID ng pending order                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | List ng ticket ID ng bukas na posisyon                 |

**Return value:** Nagbabalik ang method ng object na `OpenedOrdersTicketsData` na maa-access ang parehong list bilang attribute.

---

## 🧱 Kaugnay na enum (mula sa proto)

Walang enum na ginagamit ng method na ito.

---

## 🧩 Mga tala at tip

* **Awtomatikong reconnect:** Lahat ng method ng `MT5Account` ay may built-in na proteksyon laban sa pansamantalang gRPC error.
* **Magaan:** Ticket ID lang ang ibinabalik — mas maliit na payload kaysa `opened_orders()`.
* **Dalawang hiwalay na list:** Nasa hiwalay na list ang ticket ng order at ng posisyon.
* **Connection required:** You must call `connect_by_host_port()` or `connect_by_server_name()` first.
* **Thread safety:** Safe to call concurrently from multiple asyncio tasks.
* **Pag-handle ng UUID:** Awtomatikong ginagawa ng server ang UUID ng terminal instance kung hindi ibinigay. Para sa eksplicitong kontrol (hal. sa streaming), ipasa ang `id_=uuid4()` sa constructor.

---

## 🔗 Mga halimbawa ng paggamit

### 1) Get all ticket IDs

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

        print(f"Order tickets: {data.opened_orders_tickets}")
        print(f"Position tickets: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Check if ticket exists

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Check if ticket ID exists in opened orders/positions"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} found")
    else:
        print(f"[INFO] Ticket #{ticket} not found")

    return exists

# Usage:
if await ticket_exists(account, 123456):
    print("Order/position still open")
```

### 3) Monitor for ticket changes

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
                    print(f"[+] New ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Closed ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Usage:
# await monitor_tickets(account, interval=5.0)
```

### 4) Get all tickets combined

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Get all order and position tickets combined"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Total tickets: {len(all_tickets)}")
    return all_tickets

# Usage:
tickets = await get_all_tickets(account)
print(f"All tickets: {tickets}")
```

### 5) Compare with previous snapshot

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
        print(f"[+] New orders: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Closed orders: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] New positions: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Closed positions: {result['closed_positions']}")

    return result

# Usage:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Karaniwang pattern

### Quick count check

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

### Ticket set operations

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

## 📚 Tingnan din

* [opened_orders](./opened_orders.md) - Kumpletong detalye ng order at posisyon
* [positions_total](./positions_total.md) - Bilang lang (mas magaan pa)
* [positions_history](./positions_history.md) - Makasaysayang saradong posisyon
