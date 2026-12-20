# খোলা অর্ডার ও পজিশনের Ticket ID পাওয়া

> **Request:** বর্তমানে খোলা সব অর্ডার ও পজিশনের Ticket ID পাওয়া (সম্পূর্ণ তথ্য পাওয়ার একটি lightweight বিকল্প)।

**API সম্পর্কিত তথ্য:**

* **নিম্ন-স্তরের API:** `MT5Account.opened_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.AccountHelper`
* **Proto ডেফিনিশন:** `OpenedOrdersTickets` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)

### RPC

* **সার্ভিস:** `mt5_term_api.AccountHelper`
* **মেথড:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** সম্পূর্ণ তথ্য ছাড়াই খোলা অর্ডার ও পজিশনের শুধু Ticket ID পাওয়া।
* **কেন এটি প্রয়োজন।** কোন অর্ডার বা পজিশন বিদ্যমান রয়েছে তা lightweight পদ্ধতিতে পরীক্ষা করতে। `opened_orders()`-এর তুলনায় বেশি কার্যকর।
* **কখন ব্যবহার করবেন।** যখন শুধু Ticket ID প্রয়োজন, তখন এটি ব্যবহার করুন। সম্পূর্ণ তথ্যের জন্য `opened_orders()` ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

শুধু Ticket ID পাওয়ার জন্য এটি ব্যবহার করুন:

* বর্তমানে কোন অর্ডার বা পজিশন খোলা রয়েছে তা পরীক্ষা করা
* পরবর্তী query-এর জন্য Ticket ID ট্র্যাক করা
* দক্ষতার সঙ্গে নতুন ও বন্ধ হওয়া অর্ডার পর্যবেক্ষণ করা
* সম্পূর্ণ `opened_orders()`-এর তুলনায় ছোট payload পাওয়া
* সম্পূর্ণ তথ্য পাওয়ার আগে দ্রুত অস্তিত্ব যাচাই করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [opened_orders_tickets - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## মেথড সিগনেচার

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Request মেসেজ:**

```protobuf
message OpenedOrdersTicketsRequest {
  // খালি - কোনো প্যারামিটারের প্রয়োজন নেই
}
```

**Reply মেসেজ:**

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

## 🔽 ইনপুট

| প্যারামিটার | টাইপ | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**কোনো অতিরিক্ত প্যারামিটার নেই** - এই মেথডটি শুধু Ticket ID ফেরত দেয়।

**Deadline-এর অপশনসমূহ:**

```python
from datetime import datetime, timedelta, timezone

# deadline সহ
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# deadline ছাড়া
data = await account.opened_orders_tickets()
```

---

## ⬆️ আউটপুট - `OpenedOrdersTicketsData`

| ফিল্ড | টাইপ | Python টাইপ | বিবরণ |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets` | `repeated int64` | `list[int]` | পেন্ডিং অর্ডারের Ticket ID-এর তালিকা |
| `opened_position_tickets` | `repeated int64` | `list[int]` | খোলা পজিশনের Ticket ID-এর তালিকা |

**রিটার্ন ভ্যালু:** মেথডটি `OpenedOrdersTicketsData` অবজেক্ট ফেরত দেয়, যার উভয় তালিকা attribute হিসেবে অ্যাক্সেস করা যায়।

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

এই মেথডে কোনো enum ব্যবহৃত হয় না।

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে।
* **Lightweight:** শুধু Ticket ID ফেরত দেওয়া হয় - `opened_orders()`-এর তুলনায় payload অনেক ছোট।
* **দুটি আলাদা তালিকা:** অর্ডারের Ticket এবং পজিশনের Ticket আলাদা তালিকায় থাকে।
* **সংযোগ আবশ্যক:** প্রথমে অবশ্যই `connect_by_host_port()` অথবা `connect_by_server_name()` কল করতে হবে।
* **Thread safety:** একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।
* **UUID handling:** টার্মিনাল instance-এর UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে সেটি জেনারেট করে। সরাসরি নিয়ন্ত্রণের জন্য (যেমন, স্ট্রিমিং পরিস্থিতিতে), constructor-এ `id_=uuid4()` পাস করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সব Ticket ID পান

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

        print(f"অর্ডারের Ticket: {data.opened_orders_tickets}")
        print(f"পজিশনের Ticket: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Ticket বিদ্যমান কি না পরীক্ষা করুন

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """খোলা অর্ডার বা পজিশনের মধ্যে Ticket ID বিদ্যমান কি না পরীক্ষা করুন"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} পাওয়া গেছে")
    else:
        print(f"[INFO] Ticket #{ticket} পাওয়া যায়নি")

    return exists

# ব্যবহার:
if await ticket_exists(account, 123456):
    print("অর্ডার বা পজিশন এখনও খোলা রয়েছে")
```

### 3) Ticket-এর পরিবর্তন পর্যবেক্ষণ করুন

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Ticket ID-এর পরিবর্তন পর্যবেক্ষণ করুন"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] নতুন Ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] বন্ধ হওয়া Ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await monitor_tickets(account, interval=5.0)
```

### 4) সব Ticket একত্রে পান

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """অর্ডার ও পজিশনের সব Ticket একত্রে পান"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] মোট Ticket: {len(all_tickets)}")
    return all_tickets

# ব্যবহার:
tickets = await get_all_tickets(account)
print(f"সব Ticket: {tickets}")
```

### 5) পূর্ববর্তী snapshot-এর সঙ্গে তুলনা করুন

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """বর্তমান Ticket-এর সঙ্গে পূর্ববর্তী snapshot-এর তুলনা করুন"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] নতুন অর্ডার: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] বন্ধ হওয়া অর্ডার: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] নতুন পজিশন: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] বন্ধ হওয়া পজিশন: {result['closed_positions']}")

    return result

# ব্যবহার:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## প্রচলিত Pattern

### দ্রুত সংখ্যা পরীক্ষা করা

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """অর্ডার ও পজিশনের সংখ্যা পান"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Ticket-এর set অপারেশন

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """সহজে তুলনা করার জন্য Ticket ID-গুলো set হিসেবে পান"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 আরও দেখুন

* [opened_orders](./opened_orders.md) - অর্ডার ও পজিশনের সম্পূর্ণ তথ্য পান
* [positions_total](./positions_total.md) - শুধু সংখ্যা পান (আরও lightweight)
* [positions_history](./positions_history.md) - অতীতে বন্ধ হওয়া পজিশনের তথ্য পান
