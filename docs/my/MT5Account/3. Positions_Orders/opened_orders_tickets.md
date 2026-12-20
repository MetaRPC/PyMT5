# ဖွင့်ထားတဲ့ order နဲ့ position ရဲ့ ticket ID ယူခြင်း

> **တောင်းဆိုမှု:** လက်ရှိ ဖွင့်ထားတဲ့ order နဲ့ position အားလုံး ရဲ့ ticket ID (အသေးစိတ် အပြည့် ထက် ပေါ့တဲ့ နည်း)။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.opened_orders_tickets(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `OpenedOrdersTickets` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ဖွင့်ထားတဲ့ order နဲ့ position ရဲ့ ticket ID ပဲ ယူတယ်၊ အသေးစိတ် အပြည့် မပါ။
* **ဘာလို့ လိုသလဲ.** ဘယ် order/position ရှိလဲ ပေါ့ပေါ့ စစ်ဖို့။ `opened_orders()` ထက် ပို ထိရောက်တယ်။
* **ဘယ်အချိန် သုံးမလဲ.** ticket ID ပဲ လိုတဲ့အခါ ဒါကို သုံးပါ။ အသေးစိတ် အပြည့် လိုရင် `opened_orders()` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

ticket ID ပဲ ယူဖို့ သုံးပါ:

* လက်ရှိ ဘယ် order/position ဖွင့်ထားလဲ စစ်
* နောက်မှ မေးဖို့ ticket ID မှတ်ထား
* order အသစ် / ပိတ်သွားတာ ကို ထိရောက်စွာ စောင့်ကြည့်
* `opened_orders()` အပြည့် ထက် ပို့တဲ့ ဒေတာ ပို နည်းတယ်
* အသေးစိတ် အပြည့် မယူခင် ရှိမရှိ အမြန် စစ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [opened_orders_tickets - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## မက်သဒ် လက်မှတ်

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**ထပ်တိုး ပါရာမီတာ မလိုပါ** — ဒီ မက်သဒ် က ticket ID ပဲ ပြန်တယ်။

**deadline ရွေးချယ်မှု:**

```python
from datetime import datetime, timedelta, timezone

# deadline ပါ
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# deadline မပါ
data = await account.opened_orders_tickets()
```

---

## ⬆️ ရလဒ် - `OpenedOrdersTicketsData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets` | `repeated int64` | `list[int]` | စောင့်နေတဲ့ order ticket ID စာရင်း |
| `opened_position_tickets` | `repeated int64` | `list[int]` | ဖွင့်ထားတဲ့ position ticket ID စာရင်း |

**ပြန်လာတဲ့ တန်ဖိုး:** မက်သဒ် က စာရင်း နှစ်ခု လုံး ကို attribute အနေနဲ့ ဖတ်လို့ရတဲ့ `OpenedOrdersTicketsData` object ပြန်တယ်။

---

## 🧱 ဆက်စပ် enum (proto က)

ဒီ မက်သဒ် က enum မသုံးပါ။

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကာကွယ်မှု ပါတယ်။
* **ပေါ့တယ်:** ticket ID ပဲ ပြန်တယ် — `opened_orders()` ထက် ပို့တဲ့ ဒေတာ အများကြီး ပို နည်းတယ်။
* **စာရင်း နှစ်ခု ခွဲထားတယ်:** order ticket နဲ့ position ticket က သီးခြား စာရင်း ဖြစ်တယ်။
* **ချိတ်ဆက်မှု လိုတယ်:** အရင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ရမယ်။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်:** asyncio task အများအပြား က တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်။
* **UUID ကိုင်တွယ်ပုံ:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိ ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခြေအနေ) constructor ကို `id_=uuid4()` ပေးပါ။

---

## 🔗 ဥပမာ

### 1) ticket ID အားလုံး ယူခြင်း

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

        print(f"order ticket: {data.opened_orders_tickets}")
        print(f"position ticket: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ticket ရှိမရှိ စစ်ခြင်း

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """ဖွင့်ထားတဲ့ order/position ထဲ ဒီ ticket ရှိမရှိ စစ်တယ်။"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] ticket #{ticket} တွေ့တယ်")
    else:
        print(f"[INFO] ticket #{ticket} မတွေ့ဘူး")

    return exists

# သုံးပုံ:
if await ticket_exists(account, 123456):
    print("order/position ဖွင့်ထားဆဲ")
```

### 3) ticket ပြောင်းလဲမှု စောင့်ကြည့်ခြင်း

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ticket ပေါ်လာတာ နဲ့ ပျောက်တာ ကို စောင့်ကြည့်တယ်။"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] ticket အသစ်: #{ticket}")
                for ticket in closed:
                    print(f"[-] ပိတ်ပြီးသား ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# သုံးပုံ:
# await monitor_tickets(account, interval=5.0)
```

### 4) ticket အားလုံး ပေါင်းခြင်း

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """order နဲ့ position ticket အားလုံး ပေါင်းတယ်။"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] ticket စုစုပေါင်း: {len(all_tickets)}")
    return all_tickets

# သုံးပုံ:
tickets = await get_all_tickets(account)
print(f"ticket အားလုံး: {tickets}")
```

### 5) အရင် အခြေအနေ နဲ့ နှိုင်းခြင်း

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """လက်ရှိ ticket ကို အရင် စာရင်း နဲ့ နှိုင်းတယ်။"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] order အသစ်: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] ပိတ်ပြီးသား order: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] position အသစ်: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] ပိတ်ပြီးသား position: {result['closed_positions']}")

    return result

# သုံးပုံ:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## အသုံးများတဲ့ ပုံစံ

### အရေအတွက် အမြန် စစ်ချက်

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """order နဲ့ position အရေအတွက် ယူတယ်။"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### ticket set လုပ်ဆောင်ချက်

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """နှိုင်းရလွယ်အောင် ticket ကို set အဖြစ် ယူတယ်။"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [opened_orders](./opened_orders.md) - order နဲ့ position အသေးစိတ် အပြည့် ယူခြင်း
* [positions_total](./positions_total.md) - အရေအတွက် ပဲ ယူခြင်း (ဒီ့ထက် ပို ပေါ့တယ်)
* [positions_history](./positions_history.md) - ပိတ်ပြီးသား position မှတ်တမ်း ယူခြင်း
