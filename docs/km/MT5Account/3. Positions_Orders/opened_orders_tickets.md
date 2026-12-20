# យកលេខ ticket របស់ order និងទីតាំងដែលបើក

> **ស្នើ៖** លេខ ticket របស់ order និងទីតាំងដែលកំពុងបើកទាំងអស់ (ជម្រើសស្រាលជាងព័ត៌មានពេញ)។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.opened_orders_tickets(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountHelper`
* **និយមន័យ proto៖** `OpenedOrdersTickets` (កំណត់ក្នុង `mt5-term-api-account-helper.proto`)

### RPC

* **សេវា៖** `mt5_term_api.AccountHelper`
* **វិធី៖** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកតែលេខ ticket របស់ order និងទីតាំងដែលបើក ដោយគ្មានព័ត៌មានពេញ។
* **ហេតុអ្វីត្រូវការ។** ពិនិត្យស្រាលថាមាន order/ទីតាំងអ្វីខ្លះ។ សន្សំជាង `opened_orders()`។
* **ពេលណាគួរប្រើ។** ប្រើពេលអ្នកត្រូវការតែលេខ ticket។ ប្រើ `opened_orders()` បើចង់បានព័ត៌មានពេញ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកតែលេខ ticket៖

* ពិនិត្យថា order/ទីតាំងណាកំពុងបើក
* ទុកលេខ ticket សម្រាប់សួរពេលក្រោយ
* តាមដាន order ថ្មី/បិទ ដោយសន្សំ
* បន្ទុកស្រាលជាង `opened_orders()` ពេញ
* ពិនិត្យរហ័សថាមាន មុនទាញព័ត៌មានពេញ

---

## 📚 មេរៀន

ចង់បានការពន្យល់ម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [opened_orders_tickets - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## ហត្ថលេខាវិធី

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**សារស្នើ៖**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**សារឆ្លើយ៖**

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

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**គ្មានប៉ារ៉ាម៉ែត្របន្ថែម** — វិធីនេះត្រឡប់តែលេខ ticket។

**ជម្រើស deadline៖**

```python
from datetime import datetime, timedelta, timezone

# With deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Without deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ លទ្ធផល - `OpenedOrdersTicketsData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `opened_orders_tickets` | `repeated int64` | `list[int]` | បញ្ជីលេខ ticket របស់ order រង់ចាំ |
| `opened_position_tickets` | `repeated int64` | `list[int]` | បញ្ជីលេខ ticket របស់ទីតាំងបើក |

**តម្លៃត្រឡប់៖** វិធីនេះត្រឡប់ object `OpenedOrdersTicketsData` ដែលអានបញ្ជីទាំងពីរជា attribute បាន។

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

វិធីនេះមិនប្រើ enum។

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន។
* **ស្រាល៖** ត្រឡប់តែលេខ ticket — បន្ទុកតូចជាង `opened_orders()` ច្រើន។
* **បញ្ជីពីរដាច់គ្នា៖** ticket របស់ order និង ticket របស់ទីតាំងនៅបញ្ជីដាច់គ្នា។
* **ត្រូវភ្ជាប់សិន៖** អ្នកត្រូវហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` សិន។
* **ហៅស្របគ្នាបាន៖** ហៅស្របគ្នាពី task asyncio ច្រើនបានដោយសុវត្ថិភាព។
* **ការគ្រប់គ្រង UUID៖** ម៉ាស៊ីនមេបង្កើត UUID របស់ terminal ដោយស្វ័យប្រវត្តិ បើអ្នកមិនដាក់។ បើចង់គ្រប់គ្រងផ្ទាល់ (ឧទាហរណ៍ក្នុងករណី streaming) ដាក់ `id_=uuid4()` ពេលបង្កើត។

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកលេខ ticket ទាំងអស់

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

### ឧទាហរណ៍ 2៖ ពិនិត្យថា ticket មានឬអត់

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

### ឧទាហរណ៍ 3៖ តាមដានការប្រែ ticket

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

### ឧទាហរណ៍ 4៖ យក ticket ទាំងអស់បញ្ចូលគ្នា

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

### ឧទាហរណ៍ 5៖ ប្រៀបធៀបជាមួយស្ថានភាពមុន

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

## លំនាំប្រើញឹកញាប់

### រាប់រហ័ស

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

### ប្រតិបត្តិលើ set នៃ ticket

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

## 📚 មើលផងដែរ

* [opened_orders](./opened_orders.md) - យកព័ត៌មានពេញរបស់ order និងទីតាំង
* [positions_total](./positions_total.md) - យកតែចំនួន (ស្រាលជាងនេះទៀត)
* [positions_history](./positions_history.md) - យកទីតាំងបិទកន្លងមក
