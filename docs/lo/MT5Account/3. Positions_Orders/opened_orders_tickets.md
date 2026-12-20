# ອ່ານ ticket ID ຂອງ order ແລະ position ທີ່ເປີດຢູ່

> **Request:** ອ່ານ ticket ID ຂອງ order ແລະ position ທີ່ເປີດຢູ່ທັງໝົດ. ວິທີນີ້ເບົາກວ່າການດຶງລາຍລະອຽດຄົບທັງໝົດ.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.opened_orders_tickets(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountHelper`
* **ຄຳນິຍາມ proto:** `OpenedOrdersTickets` (ກຳນົດໄວ້ໃນ `mt5-term-api-account-helper.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountHelper`
* **method:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 ສະຫຼຸບສັ້ນໆ

* **method ນີ້ແມ່ນຫຍັງ.** ອ່ານສະເພາະ ticket ID ຂອງ order ແລະ position ທີ່ເປີດຢູ່ ໂດຍບໍ່ດຶງລາຍລະອຽດທັງໝົດ.
* **ເປັນຫຍັງຈຶ່ງໃຊ້.** ໃຊ້ກວດເບິ່ງໄດ້ຢ່າງເບົາໆວ່າມີ order ຫຼື position ໃດເປີດຢູ່. ມີປະສິດທິພາບກວ່າ `opened_orders()`.
* **ຄວນໃຊ້ເມື່ອໃດ.** ໃຊ້ເມື່ອຕ້ອງການພຽງ ticket ID. ຖ້າຕ້ອງການລາຍລະອຽດຄົບຖ້ວນ ໃຫ້ໃຊ້ `opened_orders()`.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານສະເພາະ ticket ID:

* ກວດວ່າຕອນນີ້ມີ order ຫຼື position ໃດເປີດຢູ່
* ບັນທຶກ ticket ID ໄວ້ໃຊ້ໃນການສອບຖາມຄັ້ງຕໍ່ໄປ
* ຕິດຕາມ order ໃໝ່ຫຼື order ທີ່ປິດແລ້ວໄດ້ຢ່າງມີປະສິດທິພາບ
* ສົ່ງ payload ນ້ອຍກວ່າ `opened_orders()` ທີ່ສົ່ງລາຍລະອຽດຄົບຖ້ວນ
* ກວດຢ່າງໄວວ່າມີລາຍການຫຼືບໍ່ ກ່ອນດຶງລາຍລະອຽດເຕັມ

---

## 📚 ບົດສອນ

ສຳລັບຄຳອະທິບາຍລະອຽດແຕ່ລະແຖວພ້ອມຕົວຢ່າງ ໃຫ້ເບິ່ງ:
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## ລາຍເຊັນ method

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**ຂໍ້ຄວາມ Request:**

```protobuf
message OpenedOrdersTicketsRequest {
  // ວ່າງໄວ້ - ບໍ່ຕ້ອງມີພາຣາມິເຕີ
}
```

**ຂໍ້ຄວາມ Reply:**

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

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ     | ປະເພດ                    | ຄຳອະທິບາຍ                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)   | ເວລາກຳນົດສິ້ນສຸດສຳລັບ gRPC call (datetime ໃນ UTC)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການເຮັດວຽກ                    |

**ບໍ່ມີພາຣາມິເຕີອື່ນເພີ່ມເຕີມ** - method ນີ້ສົ່ງກັບສະເພາະ ticket ID.

**ການກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone

# ກຳນົດ deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# ບໍ່ກຳນົດ deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ - `OpenedOrdersTicketsData`

| ຟິວ                       | ປະເພດ                | ປະເພດ Python    | ຄຳອະທິບາຍ                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | ລາຍຊື່ ticket ID ຂອງ pending order                 |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | ລາຍຊື່ ticket ID ຂອງ position ທີ່ເປີດຢູ່                 |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `OpenedOrdersTicketsData` ກັບມາ. ສາມາດເຂົ້າເຖິງສອງລາຍຊື່ໄດ້ຜ່ານ attribute.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

method ນີ້ບໍ່ໄດ້ໃຊ້ enum.

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** method ຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC error ຊົ່ວຄາວຢູ່ໃນຕົວ.
* **ປະຫຍັດຂໍ້ມູນ:** ສົ່ງກັບສະເພາະ ticket ID ຈຶ່ງມີ payload ນ້ອຍກວ່າ `opened_orders()` ຫຼາຍ.
* **ແຍກສອງລາຍຊື່:** ticket ຂອງ order ແລະ ticket ຂອງ position ຖືກສົ່ງກັບມາແຍກກັນ.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ຕ້ອງເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນ.
* **ປອດໄພຕໍ່ການເອີ້ນພ້ອມກັນ:** ສາມາດເອີ້ນພ້ອມກັນຈາກ asyncio task ຫຼາຍລາຍການໄດ້.
* **ການຈັດການ UUID:** ຖ້າບໍ່ໄດ້ລະບຸ UUID ຂອງ terminal instance, server ຈະສ້າງໃຫ້ເອງ. ຖ້າຕ້ອງການຄວບຄຸມເອງ (ເຊັ່ນ ໃນການໃຊ້ streaming), ໃຫ້ສົ່ງ `id_=uuid4()` ໃຫ້ constructor.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ ticket ID ທັງໝົດ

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

        print(f"ticket ຂອງ order: {data.opened_orders_tickets}")
        print(f"ticket ຂອງ position: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ກວດວ່າມີ ticket ນີ້ຫຼືບໍ່

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """ກວດວ່າ ticket ID ນີ້ຢູ່ໃນ order/position ທີ່ເປີດຢູ່ຫຼືບໍ່"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] ພົບ ticket #{ticket}")
    else:
        print(f"[INFO] ບໍ່ພົບ ticket #{ticket}")

    return exists

# ວິທີໃຊ້:
if await ticket_exists(account, 123456):
    print("order/position ຍັງເປີດຢູ່")
```

### 3) ຕິດຕາມການປ່ຽນແປງຂອງ ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """ຕິດຕາມການປ່ຽນແປງຂອງ ticket ID"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] ticket ໃໝ່: #{ticket}")
                for ticket in closed:
                    print(f"[-] ticket ທີ່ປິດແລ້ວ: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ວິທີໃຊ້:
# await monitor_tickets(account, interval=5.0)
```

### 4) ລວມ ticket ທັງໝົດເຂົ້າດ້ວຍກັນ

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """ລວມ ticket ຂອງ order ແລະ position ທັງໝົດ"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] ticket ທັງໝົດ: {len(all_tickets)}")
    return all_tickets

# ວິທີໃຊ້:
tickets = await get_all_tickets(account)
print(f"ticket ທັງໝົດ: {tickets}")
```

### 5) ປຽບທຽບກັບ snapshot ກ່ອນໜ້າ

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """ປຽບທຽບ ticket ປັດຈຸບັນກັບ snapshot ກ່ອນໜ້າ"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] order ໃໝ່: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] order ທີ່ປິດແລ້ວ: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] position ໃໝ່: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] position ທີ່ປິດແລ້ວ: {result['closed_positions']}")

    return result

# ວິທີໃຊ້:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## ຮູບແບບການໃຊ້ທົ່ວໄປ

### ກວດຈຳນວນຢ່າງໄວ

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """ນັບຈຳນວນ order ແລະ position"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### ຈັດການຊຸດ ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """ອ່ານ ticket ID ເປັນ set ເພື່ອປຽບທຽບໄດ້ງ່າຍ"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [opened_orders](./opened_orders.md) - ອ່ານລາຍລະອຽດຄົບຖ້ວນຂອງ order ແລະ position
* [positions_total](./positions_total.md) - ອ່ານສະເພາະຈຳນວນ (ເບົາກວ່າອີກ)
* [positions_history](./positions_history.md) - ອ່ານປະຫວັດ position ທີ່ປິດແລ້ວ
