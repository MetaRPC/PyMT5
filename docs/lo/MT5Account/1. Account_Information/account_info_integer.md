# ດຶງ account property ປະເພດ integer

> **Request:** ອ່ານ account property ປະເພດ integer ທີ່ລະບຸຈາກ **MT5** terminal ໂດຍໃຊ້ property identifier.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.account_info_integer(...)` (ກຳນົດໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountInformation`
* **ຄຳນິຍາມ proto:** `AccountInfoInteger` (ກຳນົດໃນ `mt5-term-api-account-information.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountInformation`
* **ວິທີ:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **ແມ່ນຫຍັງ.** ອ່ານ account property ປະເພດ integer ຕາມ ID ເຊັ່ນ login, leverage ຫຼື trade mode.
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານການຕັ້ງຄ່າ account ທີ່ຕ້ອງການໂດຍບໍ່ດຶງຂໍ້ມູນທັງໝົດ. ເໝາະກັບການກວດ configuration.
* **ເວລາໃຊ້.** ໃຊ້ `account_summary()` ເມື່ອຕ້ອງການຫຼາຍ properties. ຖ້າຕ້ອງການພຽງຄ່າດຽວ ໃຫ້ໃຊ້ method ນີ້.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານ account properties ປະເພດ integer ຕາມທີ່ລະບຸ

* ອ່ານເລກ login ຂອງ account
* ກວດ leverage ຂອງ account
* ກວດສິດຊື້ຂາຍ (trade allowed, expert allowed)
* ກວດ trade mode ຂອງ account (demo/real/contest)
* ອ່ານຈຳນວນ pending orders ສູງສຸດ
* ກວດວິທີຄຳນວນ margin
* ກວດການຕັ້ງຄ່າ FIFO close ແລະ hedge

---

## 📚 ບົດສອນ

ອ່ານຄູ່ມືນີ້ ເພື່ອເບິ່ງຄຳອະທິບາຍລະອຽດແຕ່ລະຂັ້ນຕອນພ້ອມຕົວຢ່າງ:
**-> [account_info_integer - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## ຮູບແບບການເອີ້ນ method

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**ຂໍ້ຄວາມ request:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**ຂໍ້ຄວາມ reply:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 ຂໍ້ມູນເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | ຕົວລະບຸ property ທີ່ຕ້ອງການອ່ານ |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການດຳເນີນການ                           |

**ວິທີກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. ກຳນົດ deadline (ແນະນຳ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. ໃຊ້ cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. ບໍ່ກຳນົດ deadline (ໃຊ້ timeout ເລີ່ມຕົ້ນຖ້າຕັ້ງໄວ້)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ ຜົນລັບ

| ຟິວ | ປະເພດ | Python Type | ຄຳອະທິບາຍ |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | ຄ່າຂອງ account property ທີ່ຮ້ອງຂໍ      |

**ຄ່າທີ່ສົ່ງກັບ:** method ຈະສົ່ງຄ່າ `int` ກັບໂດຍກົງ, ໂດຍດຶງຄ່າຈາກ `AccountInfoIntegerData.requested_value`.

---

## 🧱 Enums ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ຕາຕະລາງໃຊ້ຊື່ constant ແບບຫຍໍ້ເພື່ອໃຫ້ອ່ານງ່າຍ.
> ໃນ Python code ໃຊ້ໄດ້ທັງຮູບແບບເຕັມແລະແບບຫຍໍ້.
>
> **ຮູບແບບເຕັມ:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **ຮູບແບບຫຍໍ້:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> ທັງສອງແບບໃຊ້ໄດ້ໃນ Python protobuf. ແນະນຳ **ຮູບແບບຫຍໍ້** ເພາະໃຊ້ງ່າຍກວ່າ.

### `AccountInfoIntegerPropertyType`

ກຳນົດໃນ `mt5-term-api-account-information.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-----|-------------|
| `ACCOUNT_LOGIN` | 0  | ເລກ account |
| `ACCOUNT_TRADE_MODE` | 1  | Trade mode ຂອງ account (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2  | Leverage ຂອງ account |
| `ACCOUNT_LIMIT_ORDERS` | 3  | ຈຳນວນ pending orders ທີ່ໃຊ້ງານໄດ້ສູງສຸດ |
| `ACCOUNT_MARGIN_SO_MODE` | 4  | ວິທີກຳນົດ margin ຂັ້ນຕ່ຳ |
| `ACCOUNT_TRADE_ALLOWED` | 5  | ອະນຸຍາດໃຫ້ account ນີ້ຊື້ຂາຍຫຼືບໍ່ |
| `ACCOUNT_TRADE_EXPERT` | 6  | ອະນຸຍາດໃຫ້ Expert Advisor ຊື້ຂາຍຫຼືບໍ່ |
| `ACCOUNT_MARGIN_MODE` | 7  | ວິທີຄຳນວນ margin |
| `ACCOUNT_CURRENCY_DIGITS` | 8  | ຈຳນວນຫຼັກຫຼັງຈຸດທົດສະນິຍົມຂອງສະກຸນເງິນ account |
| `ACCOUNT_FIFO_CLOSE` | 9  | Flag ວ່າປິດ position ໄດ້ຕາມກົດ FIFO ເທົ່ານັ້ນ |
| `ACCOUNT_HEDGE_ALLOWED` | 10  | ອະນຸຍາດ hedging ຫຼືບໍ່ |

**ການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# ເຂົ້າເຖິງ constants ໂດຍກົງ
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# ຫຼືໃຊ້ຊື່ enum ແບບເຕັມ
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 ໝາຍເຫດ ແລະ ຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ທຸກ methods ຂອງ `MT5Account` ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວ ໂດຍເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ແນະນຳ account_summary:** ຖ້າຕ້ອງການຫຼາຍ properties ໃຫ້ໃຊ້ `account_summary()` ເພື່ອຫຼຸດຈຳນວນການເອີ້ນ server.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນໃຊ້ method ນີ້.
* **ຄ່າ boolean:** Properties ເຊັ່ນ `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` ສົ່ງກັບ 1 (true) ຫຼື 0 (false).
* **Thread safety:** ສາມາດເອີ້ນ async methods ພ້ອມກັນຈາກຫຼາຍ asyncio tasks ໄດ້.
* **UUID handling:** Server ຈະສ້າງ UUID ຂອງ terminal instance ອັດຕະໂນມັດຖ້າບໍ່ໄດ້ລະບຸ. 
  ຖ້າຕ້ອງການກຳນົດເອງ ເຊັ່ນໃນ streaming ໃຫ້ສົ່ງ `id_=uuid4()` ໄປຫາ constructor.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານ leverage ຂອງ account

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

        # ອ່ານ leverage
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"ອັດຕາ leverage ຂອງ account: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ອ່ານເລກ login ຂອງ account

```python
async def get_account_login(account: MT5Account) -> int:
    """ອ່ານເລກ login ຂອງ account"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# ການໃຊ້:
login = await get_account_login(account)
print(f"Login ຂອງ account: {login}")
```

### 3) ກວດວ່າອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    ກວດວ່າ account ນີ້ອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່.

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າອະນຸຍາດໃຫ້ຊື້ຂາຍ ຖ້າບໍ່ອະນຸຍາດຈະເປັນ False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # ສົ່ງກັບ 1 (true) ຫຼື 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] ອະນຸຍາດໃຫ້ຊື້ຂາຍ")
    else:
        print("[ERROR] ປິດການຊື້ຂາຍ")

    return is_allowed

# ການໃຊ້:
if await is_trading_allowed(account):
    # ສົ່ງ orders
    pass
else:
    print("ບໍ່ສາມາດຊື້ຂາຍໃນ account ນີ້")
```

### 4) ກວດສິດຂອງ Expert Advisor

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """ກວດວ່າອະນຸຍາດໃຫ້ Expert Advisors ຊື້ຂາຍຫຼືບໍ່"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# ການໃຊ້:
if await is_ea_allowed(account):
    print("[OK] Expert Advisors ສາມາດຊື້ຂາຍໄດ້")
else:
    print("[ERROR] ປິດການຊື້ຂາຍຂອງ Expert Advisors")
```

### 5) ອ່ານຂີດຈຳກັດ pending orders

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """ອ່ານຈຳນວນ pending orders ທີ່ອະນຸຍາດສູງສຸດ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# ການໃຊ້:
max_orders = await get_max_pending_orders(account)
print(f"ຈຳນວນ pending orders ສູງສຸດ: {max_orders}")

if max_orders == 0:
    print("[WARNING] ບໍ່ມີຂີດຈຳກັດ pending orders")
```

### 6) ກວດປະເພດ account (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    ອ່ານ trade mode ຂອງ account.

    ຄ່າທີ່ສົ່ງກັບ:
        "DEMO", "CONTEST", or "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # ຈັບຄູ່ຄ່າກັບຊື່ທີ່ອ່ານງ່າຍ
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"ປະເພດ account: {mode_name}")

    return mode_name

# ການໃຊ້:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] ກຳລັງໃຊ້ demo account")
elif account_type == "REAL":
    print("[CRITICAL] ກຳລັງໃຊ້ real account ລະວັງດ້ວຍ!")
```

### 7) ກວດການຕັ້ງຄ່າ hedging

```python
async def check_hedging_settings(account: MT5Account):
    """ກວດວ່າເປີດໃຊ້ hedging ແລະ FIFO close ຫຼືບໍ່"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ກວດວ່າອະນຸຍາດ hedging ຫຼືບໍ່
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # ກວດກົດ FIFO ສຳລັບການປິດ position
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"ການຕັ້ງຄ່າ hedging:")
    print(f"  ອະນຸຍາດ hedging: {'ໄດ້' if hedge_allowed else 'ບໍ່ໄດ້'}")
    print(f"  ປິດຕາມ FIFO: {'ເປີດໃຊ້' if fifo_close else 'ປິດໃຊ້'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# ການໃຊ້:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] ສາມາດເປີດ positions ຄົນລະທິດໃນ symbol ດຽວກັນ")
else:
    print("[INFO] ເຮັດ hedging ບໍ່ໄດ້ ໃຊ້ໄດ້ສະເພາະ netting mode")
```

---

## ຮູບແບບທີ່ໃຊ້ປະຈຳ

### ກວດ account ກ່ອນຊື້ຂາຍ

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    ກວດວ່າ account ພ້ອມຊື້ຂາຍຫຼືບໍ່.

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າ account ພ້ອມຊື້ຂາຍ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # ກວດວ່າອະນຸຍາດໃຫ້ຊື້ຂາຍຫຼືບໍ່
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] ບໍ່ອະນຸຍາດໃຫ້ຊື້ຂາຍໃນ account ນີ້")
        return False

    # ກວດວ່າ leverage ຢູ່ໃນລະດັບທີ່ເໝາະສົມ
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] ການຕັ້ງຄ່າ leverage ບໍ່ຖືກຕ້ອງ")
        return False

    print(f"[OK] Account ພ້ອມຊື້ຂາຍ (ອັດຕາ leverage: 1:{leverage})")
    return True
```

### ກວດປະເພດ account

```python
async def require_demo_account(account: MT5Account):
    """ກວດໃຫ້ແນ່ໃຈວ່າໃຊ້ demo account (ກວດຄວາມປອດໄພ)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Script ນີ້ຕ້ອງໃຊ້ DEMO account! Mode ປັດຈຸບັນ: {trade_mode}"
        )

    print("[OK] ຢືນຢັນວ່າໃຊ້ DEMO account")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [account_summary](./account_summary.md) - ອ່ານ account properties ທັງໝົດໃນຄັ້ງດຽວ (ແນະນຳ)
* [account_info_double](./account_info_double.md) - ອ່ານ account property ປະເພດ double ທີ່ລະບຸ
* [account_info_string](./account_info_string.md) - ອ່ານ account property ປະເພດ string ທີ່ລະບຸ
