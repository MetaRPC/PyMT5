# ດຶງ account property ປະເພດ double

> **Request:** ອ່ານ account property ປະເພດ double ທີ່ລະບຸຈາກ **MT5** terminal ໂດຍໃຊ້ property identifier.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.account_info_double(...)` (ກຳນົດໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountInformation`
* **ຄຳນິຍາມ proto:** `AccountInfoDouble` (ກຳນົດໃນ `mt5-term-api-account-information.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountInformation`
* **ວິທີ:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **ແມ່ນຫຍັງ.** ອ່ານ account property ປະເພດ double ຕາມ ID ເຊັ່ນ balance, equity ຫຼື margin.
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານຄ່າທີ່ຕ້ອງການຈາກ account ໂດຍບໍ່ຕ້ອງດຶງຂໍ້ມູນທັງໝົດ. ເໝາະກັບການກວດສອບສະເພາະຄ່າ.
* **ເວລາໃຊ້.** ໃຊ້ `account_summary()` ເມື່ອຕ້ອງການຫຼາຍ properties. ຖ້າຕ້ອງການພຽງຄ່າດຽວ ໃຫ້ໃຊ້ method ນີ້.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານ account properties ທີ່ເປັນຕົວເລກຕາມທີ່ລະບຸ

* ກວດ balance ຂອງ account ກ່ອນຊື້ຂາຍ
* ຕິດຕາມ margin ທີ່ໃຊ້ໄປແລະລະດັບ margin
* ກວດວ່າຍັງມີ free margin ເທົ່າໃດ
* ຕິດຕາມ floating P/L
* ຕິດຕາມລະດັບ margin call ແລະ stop out

---

## 📚 ບົດສອນ

ອ່ານຄູ່ມືນີ້ ເພື່ອເບິ່ງຄຳອະທິບາຍລະອຽດແຕ່ລະຂັ້ນຕອນພ້ອມຕົວຢ່າງ:
**-> [account_info_double - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## ຮູບແບບການເອີ້ນ method

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**ຂໍ້ຄວາມ request:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**ຂໍ້ຄວາມ reply:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 ຂໍ້ມູນເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | ຕົວລະບຸ property ທີ່ຕ້ອງການອ່ານ |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການດຳເນີນການ                           |

**ວິທີກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. ກຳນົດ deadline (ແນະນຳ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. ໃຊ້ cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Later: cancel_event.set()

# 3. ບໍ່ກຳນົດ deadline (ໃຊ້ timeout ເລີ່ມຕົ້ນຖ້າຕັ້ງໄວ້)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ ຜົນລັບ

| ຟິວ | ປະເພດ | Python Type | ຄຳອະທິບາຍ |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | ຄ່າຂອງ account property ທີ່ຮ້ອງຂໍ      |

**ຄ່າທີ່ສົ່ງກັບ:** method ຈະສົ່ງຄ່າ `float` ກັບໂດຍກົງ, ໂດຍດຶງຄ່າຈາກ `AccountInfoDoubleData.requested_value`.

---

## 🧱 Enums ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **💡 ໝາຍເຫດ:** ຕາຕະລາງໃຊ້ຊື່ constant ແບບຫຍໍ້ເພື່ອໃຫ້ອ່ານງ່າຍ.
> ໃນ Python code ໃຊ້ໄດ້ທັງຮູບແບບເຕັມແລະແບບຫຍໍ້.
>
> **ຮູບແບບເຕັມ:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **ຮູບແບບຫຍໍ້:** `account_info_pb2.ACCOUNT_BALANCE`
>
> ທັງສອງແບບໃຊ້ໄດ້ໃນ Python protobuf. ແນະນຳ **ຮູບແບບຫຍໍ້** ເພາະໃຊ້ງ່າຍກວ່າ.

### `AccountInfoDoublePropertyType`

ກຳນົດໃນ `mt5-term-api-account-information.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-----|-------------|
| `ACCOUNT_BALANCE` | 0 | Balance ຂອງ account ໃນສະກຸນເງິນຝາກ |
| `ACCOUNT_CREDIT` | 1 | Credit ຂອງ account ໃນສະກຸນເງິນຝາກ |
| `ACCOUNT_PROFIT` | 2 | ກຳໄລປັດຈຸບັນຂອງ account ໃນສະກຸນເງິນຝາກ |
| `ACCOUNT_EQUITY` | 3 | Equity ຂອງ account ໃນສະກຸນເງິນຝາກ |
| `ACCOUNT_MARGIN` | 4 | Margin ທີ່ account ໃຊ້ໄປ ໃນສະກຸນເງິນຝາກ |
| `ACCOUNT_MARGIN_FREE` | 5 | Free margin ຂອງ account ໃນສະກຸນເງິນຝາກ |
| `ACCOUNT_MARGIN_LEVEL` | 6 | ລະດັບ margin ຂອງ account ເປັນເປີເຊັນ |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | ລະດັບ margin call (ເປັນ % ຫຼືສະກຸນເງິນຝາກ) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | ລະດັບ stop out (ເປັນ % ຫຼືສະກຸນເງິນຝາກ) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Initial margin (ສຳຮອງໄວ້ສຳລັບ pending orders) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Maintenance margin (equity ຂັ້ນຕ່ຳທີ່ສຳຮອງໄວ້) |
| `ACCOUNT_ASSETS` | 11 | Assets ປັດຈຸບັນຂອງ account |
| `ACCOUNT_LIABILITIES` | 12 | Liabilities ປັດຈຸບັນຂອງ account |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | ຈຳນວນ commission ທີ່ຖືກກັນໄວ້ໃນປັດຈຸບັນ |

**ການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# ເຂົ້າເຖິງ constants ໂດຍກົງ
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# ຫຼືໃຊ້ຊື່ enum ແບບເຕັມ
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 ໝາຍເຫດ ແລະ ຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ທຸກ methods ຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວ ໂດຍເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ປະເພດ property:** ລະດັບ margin call ແລະ stop out ອາດເປັນເປີເຊັນ ຫຼືສະກຸນເງິນຝາກ ຂຶ້ນກັບການຕັ້ງຄ່າ account.
* **Thread safety:** ສາມາດເອີ້ນ async methods ພ້ອມກັນຈາກຫຼາຍ asyncio tasks ໄດ້.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ balance ຂອງ account

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # ສ້າງ account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # ເຊື່ອມຕໍ່ກ່ອນ
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # ກຳນົດ deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # ອ່ານ balance
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"ຍອດເງິນຂອງ account: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ອ່ານ equity ປັດຈຸບັນ

```python
async def get_equity(account: MT5Account) -> float:
    """ອ່ານ equity ປັດຈຸບັນຂອງ account"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# ການໃຊ້:
equity = await get_equity(account)
print(f"ມູນຄ່າບັນຊີປັດຈຸບັນ: ${equity:.2f}")
```

### 3) ກວດລະດັບ margin ກ່ອນຊື້ຂາຍ

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    ກວດວ່າລະດັບ margin ສູງກວ່າຂັ້ນຕ່ຳຫຼືບໍ່.

    ພາຣາມິເຕີ:
        account: MT5Account instance
        min_level: ລະດັບ margin ຂັ້ນຕ່ຳທີ່ຕ້ອງການ (%)

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າລະດັບ margin ພຽງພໍ

    Error ທີ່ອາດເກີດ:
        ValueError: ຖ້າລະດັບ margin ຕ່ຳກວ່າຂັ້ນຕ່ຳ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"ລະດັບ Margin: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"ລະດັບ margin {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True

# ການໃຊ້:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] ສາມາດຊື້ຂາຍໄດ້")
except ValueError as e:
    print(f"[ERROR] ບໍ່ສາມາດຊື້ຂາຍ: {e}")
```

### 4) ອ່ານ free margin

```python
async def get_free_margin(account: MT5Account) -> float:
    """ອ່ານ free margin ທີ່ຍັງເຫຼືອ"""
    # ບໍ່ກຳນົດ deadline ຈຶ່ງໃຊ້ timeout ເລີ່ມຕົ້ນ
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# ການໃຊ້:
free_margin = await get_free_margin(account)
print(f"Free Margin (margin ທີ່ຍັງເຫຼືອ): ${free_margin:.2f}")
```

### 5) ຕິດຕາມ floating P/L

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """ຕິດຕາມ floating P/L ທຸກ N ວິນາທີ"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P/L ທີ່ຍັງລອຍຢູ່: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Error: {e}")

        await asyncio.sleep(interval)

# ການໃຊ້:
# await monitor_profit(account, interval=5.0)  # ອັບເດດທຸກ 5 ວິນາທີ
```

### 6) ກວດຫຼາຍ properties ຕາມລຳດັບ

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """ອ່ານຂໍ້ມູນ margin ຄົບຊຸດ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ອ່ານ margin ທີ່ໃຊ້ໄປ
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # ອ່ານ free margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # ອ່ານລະດັບ margin
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# ການໃຊ້:
info = await get_margin_info(account)
print(f"ຂໍ້ມູນ Margin:")
print(f"  ໃຊ້ໄປ: ${info.used_margin:.2f}")
print(f"  ຍັງເຫຼືອ: ${info.free_margin:.2f}")
print(f"  ລະດັບ: {info.margin_level:.2f}%")

# ໝາຍເຫດ: ເພື່ອປະສິດທິພາບທີ່ດີຂຶ້ນ ໃຫ້ໃຊ້ account_summary() ແທນ
# ເພື່ອອ່ານ properties ທັງໝົດໃນຄັ້ງດຽວ
```

### 7) ໃຊ້ cancellation event

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """ອ່ານ balance ໂດຍຮອງຮັບການຍົກເລີກ"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("ຍົກເລີກການດຳເນີນການແລ້ວ")
        raise

# ການໃຊ້:
cancel_event = asyncio.Event()

# ເລີ່ມການດຳເນີນການ
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# ຍົກເລີກຫຼັງ 1 ວິນາທີ
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("ຜູ້ໃຊ້ຍົກເລີກແລ້ວ")
```

---

## 🔧 ຮູບແບບທີ່ໃຊ້ປະຈຳ

### ກວດ margin ກ່ອນຊື້ຂາຍ

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    ກວດວ່າ account ມີ free margin ພໍສຳລັບຊື້ຂາຍຫຼືບໍ່.

    ພາຣາມິເຕີ:
        account: MT5Account instance
        required_margin: margin ທີ່ຕ້ອງໃຊ້ສຳລັບ trade

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າ margin ພຽງພໍ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margin ບໍ່ພໍ: ຕ້ອງການ ${required_margin:.2f}, ມີ ${free_margin:.2f}")
        return False

    print(f"[OK] Margin ພຽງພໍ: ${free_margin:.2f} ທີ່ຍັງເຫຼືອ")
    return True
```

### ລະບົບເຕືອນລະດັບ margin

```python
async def check_margin_warning(account: MT5Account):
    """ກວດລະດັບ margin ແລະ ເຕືອນຖ້າຕ່ຳເກີນໄປ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] ລະດັບ margin {level:.2f}% - ໃກ້ຮອດ stop out ແລ້ວ!")
    elif level < 200:
        print(f"[WARNING] ລະດັບ margin {level:.2f}% - ຢູ່ໃນເຂດ margin call")
    elif level < 500:
        print(f"[CAUTION] ລະດັບ margin {level:.2f}% - ຕິດຕາມຢ່າງໃກ້ຊິດ")
    else:
        print(f"[OK] ລະດັບ margin {level:.2f}%")
```

### ກວດສະພາບ account

```python
async def check_account_health(account: MT5Account):
    """ກວດສະພາບ account ຢ່າງລະອຽດ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ອ່ານຄ່າສຳຄັນທັງໝົດ
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"ລາຍງານສະພາບ account:")
    print(f"  ຍອດ balance: ${balance:.2f}")
    print(f"  ມູນຄ່າບັນຊີ: ${equity:.2f}")
    print(f"  P/L ທີ່ຍັງລອຍຢູ່: ${profit:+.2f}")
    print(f"  ລະດັບ Margin: {margin_level:.2f}%")

    # ປະເມີນສະພາບ
    if margin_level > 500 and equity >= balance:
        print("  ສະຖານະ: [HEALTHY]")
    elif margin_level > 200:
        print("  ສະຖານະ: [MODERATE]")
    else:
        print("  ສະຖານະ: [RISKY]")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [account_summary](./account_summary.md) - ອ່ານ account properties ທັງໝົດໃນຄັ້ງດຽວ (ແນະນຳ)
* [account_info_integer](./account_info_integer.md) - ອ່ານ account property ປະເພດ integer ທີ່ລະບຸ
* [account_info_string](./account_info_string.md) - ອ່ານ account property ປະເພດ string ທີ່ລະບຸ
