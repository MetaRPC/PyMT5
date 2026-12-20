# ດຶງ account property ປະເພດ string

> **Request:** ອ່ານ account property ປະເພດ string ທີ່ລະບຸຈາກ **MT5** terminal ໂດຍໃຊ້ property identifier.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.account_info_string(...)` (ກຳນົດໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.AccountInformation`
* **ຄຳນິຍາມ proto:** `AccountInfoString` (ກຳນົດໃນ `mt5-term-api-account-information.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.AccountInformation`
* **ວິທີ:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Low-level client (ທີ່ສ້າງອັດຕະໂນມັດ):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **ແມ່ນຫຍັງ.** ອ່ານ account property ປະເພດ string ຕາມ ID ເຊັ່ນ ຊື່, server, ສະກຸນເງິນ ຫຼືບໍລິສັດ.
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານ account properties ປະເພດຂໍ້ຄວາມຕາມທີ່ຕ້ອງການ. ເໝາະກັບການບັນທຶກ log ແລະຕັ້ງຄ່າ.
* **ເວລາໃຊ້.** ໃຊ້ `account_summary()` ເມື່ອຕ້ອງການຫຼາຍ properties. ຖ້າຕ້ອງການພຽງຄ່າດຽວ ໃຫ້ໃຊ້ method ນີ້.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ເພື່ອອ່ານ account properties ປະເພດ string ຕາມທີ່ລະບຸ

* ອ່ານຊື່ເຈົ້າຂອງ account
* ອ່ານຊື່ trading server
* ອ່ານສະກຸນເງິນຂອງ account (USD, EUR ແລະອື່ນໆ)
* ອ່ານຊື່ broker/ບໍລິສັດ
* ກວດ connection ກັບ server
* ບັນທຶກລາຍລະອຽດ account

---

## 📚 ບົດສອນ

ອ່ານຄູ່ມືນີ້ ເພື່ອເບິ່ງຄຳອະທິບາຍລະອຽດແຕ່ລະຂັ້ນຕອນພ້ອມຕົວຢ່າງ:
**-> [account_info_string - ວິທີເຮັດວຽກ](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## ຮູບແບບການເອີ້ນ method

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**ຂໍ້ຄວາມ request:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**ຂໍ້ຄວາມ reply:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 ຂໍ້ມູນເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | ຕົວລະບຸ property ທີ່ຕ້ອງການອ່ານ |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຍົກເລີກການດຳເນີນການ                           |

**ວິທີກຳນົດ deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. ກຳນົດ deadline (ແນະນຳ)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. ໃຊ້ cancellation event
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. ບໍ່ກຳນົດ deadline (ໃຊ້ timeout ເລີ່ມຕົ້ນຖ້າຕັ້ງໄວ້)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ ຜົນລັບ

| ຟິວ | ປະເພດ | Python Type | ຄຳອະທິບາຍ |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | ຄ່າຂອງ account property ທີ່ຮ້ອງຂໍ      |

**ຄ່າທີ່ສົ່ງກັບ:** method ຈະສົ່ງຄ່າ `str` ກັບໂດຍກົງ, ໂດຍດຶງຄ່າຈາກ `AccountInfoStringData.requested_value`.

---

## 🧱 Enums ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ຄວນໃຊ້ path ເຕັມຂອງ enum class ເພື່ອໃຫ້ type ຊັດເຈນ ແລະຖືກຕ້ອງ:
>
> **ແນະນຳ:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **ໃຊ້ໄດ້ຄືກັນ:** `account_info_pb2.ACCOUNT_CURRENCY` (ເຂົ້າເຖິງໂດຍກົງ)
>
> ແນະນຳ **ຮູບແບບເຕັມ** ເພື່ອໃຫ້ IDE ຮອງຮັບໄດ້ດີຂຶ້ນ ແລະຫຼີກລ້ຽງການສັບສົນລະຫວ່າງ property types.

### `AccountInfoStringPropertyType`

ກຳນົດໃນ `mt5-term-api-account-information.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-----|-------------|
| `ACCOUNT_NAME` | 0 | ຊື່ລູກຄ້າ |
| `ACCOUNT_SERVER` | 1 | ຊື່ trading server |
| `ACCOUNT_CURRENCY` | 2 | ສະກຸນເງິນ account (USD, EUR ແລະອື່ນໆ) |
| `ACCOUNT_COMPANY` | 3 | ຊື່ບໍລິສັດທີ່ໃຫ້ບໍລິການ account |

**ການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# ແນະນຳ: ໃຊ້ path ເຕັມຂອງ enum class
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# ໃຊ້ໄດ້ຄືກັນ: ເຂົ້າເຖິງໂດຍກົງ (ແຕ່ບໍ່ຊັດເທົ່າ)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 ໝາຍເຫດ ແລະ ຄຳແນະນຳ

* **ແນະນຳ account_summary:** ຖ້າຕ້ອງການຫຼາຍ properties ໃຫ້ໃຊ້ `account_summary()` ເພື່ອຫຼຸດຈຳນວນການເອີ້ນ server.
* **ຕ້ອງເຊື່ອມຕໍ່ກ່ອນ:** ເອີ້ນ `connect_by_host_port()` ຫຼື `connect_by_server_name()` ກ່ອນໃຊ້ method ນີ້.
* **ຮູບແບບສະກຸນເງິນ:** ສົ່ງກັບເປັນລະຫັດ 3 ຕົວອັກສອນ (USD, EUR, GBP ແລະອື່ນໆ).

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານສະກຸນເງິນ account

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

        # ອ່ານສະກຸນເງິນ
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"ສະກຸນເງິນ account: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) ອ່ານຊື່ເຈົ້າຂອງ account

```python
async def get_account_name(account: MT5Account) -> str:
    """ອ່ານຊື່ເຈົ້າຂອງ account"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# ການໃຊ້:
name = await get_account_name(account)
print(f"ຊື່ account: {name}")
```

### 3) ອ່ານຊື່ trading server

```python
async def get_server_name(account: MT5Account) -> str:
    """ອ່ານຊື່ trading server"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# ການໃຊ້:
server = await get_server_name(account)
print(f"Trading server ທີ່ໃຊ້: {server}")
```

### 4) ອ່ານຊື່ບໍລິສັດ broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """ອ່ານຊື່ broker/ບໍລິສັດ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# ການໃຊ້:
broker = await get_broker_name(account)
print(f"ນາຍໜ້າ: {broker}")
```

### 5) ບັນທຶກລາຍລະອຽດ account

```python
async def log_account_details(account: MT5Account):
    """ບັນທຶກ account properties ປະເພດ string ທັງໝົດ"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ອ່ານ properties ປະເພດ string ທັງໝົດ
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # ບັນທຶກລາຍລະອຽດລົງ log
    print(f"=" * 50)
    print(f"ລາຍລະອຽດ account:")
    print(f"  ເຈົ້າຂອງ: {name}")
    print(f"  Server: {server}")
    print(f"  ສະກຸນເງິນ: {currency}")
    print(f"  ນາຍໜ້າ: {company}")
    print(f"=" * 50)

# ການໃຊ້:
await log_account_details(account)
```

### 6) ກວດ connection ກັບ server

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    ກວດວ່າເຊື່ອມຕໍ່ກັບ server ທີ່ຕ້ອງການຫຼືບໍ່.

    ພາຣາມິເຕີ:
        account: MT5Account instance
        expected_server: ຊື່ server ທີ່ຕ້ອງການ

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າເຊື່ອມຕໍ່ກັບ server ທີ່ຖືກຕ້ອງ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] ເຊື່ອມຕໍ່ກັບ {server} ແຕ່ຄາດໄວ້ວ່າເປັນ {expected_server}")
        return False

    print(f"[OK] ຢືນຢັນການເຊື່ອມຕໍ່ກັບ {server}")
    return True

# ການໃຊ້:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Server ບໍ່ຖືກຕ້ອງ!")
```

### 7) ຈັດຮູບແບບຕາມສະກຸນເງິນ

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    ຈັດຮູບແບບ balance ພ້ອມສັນຍາລັກສະກຸນເງິນຂອງ account.

    ພາຣາມິເຕີ:
        account: MT5Account instance
        balance: ຈຳນວນ balance

    ຄ່າທີ່ສົ່ງກັບ:
        ຂໍ້ຄວາມ balance ທີ່ຈັດຮູບແບບແລ້ວ
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # ຈັບຄູ່ລະຫັດສະກຸນເງິນກັບສັນຍາລັກ
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # ຈັດຮູບແບບຕາມສະກຸນເງິນ
    if currency == "JPY":
        # JPY ບໍ່ໃຊ້ຕຳແໜ່ງທົດສະນິຍົມ
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# ການໃຊ້:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"ຍອດ balance: {formatted}")  # Output: Balance: $10000.50
```

### 8) ສ້າງຫົວຂໍ້ session

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """ອ່ານຂໍ້ມູນ session ຄົບຊຸດເພື່ອບັນທຶກ log"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # ອ່ານ properties ປະເພດ string ທັງໝົດ
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# ການໃຊ້:
session = await get_session_info(account)
print(f"ເລີ່ມ session: {session.timestamp}")
print(f"ບັນຊີ: {session.account_name}")
print(f"ນາຍໜ້າ: {session.broker} ({session.server})")
print(f"ສະກຸນເງິນ: {session.currency}")
```

---

## ຮູບແບບທີ່ໃຊ້ປະຈຳ

### ລະບຸ account

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    ສ້າງ identifier ສະເພາະຂອງ account ເພື່ອບັນທຶກ log.

    ຄ່າທີ່ສົ່ງກັບ:
        ຂໍ້ຄວາມ identifier ໃນຮູບແບບ "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# ການໃຊ້:
account_id = await get_account_identifier(account)
print(f"ຊື່ທີ່ໃຊ້ຊື້ຂາຍ: {account_id}")
# Output: Trading as: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### ກວດສະກຸນເງິນ

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    ກວດວ່າສະກຸນເງິນຂອງ account ຢູ່ໃນລາຍຊື່ທີ່ອະນຸຍາດຫຼືບໍ່.

    ພາຣາມິເຕີ:
        account: MT5Account instance
        allowed_currencies: ລາຍຊື່ລະຫັດສະກຸນເງິນທີ່ອະນຸຍາດ (ເຊັ່ນ ["USD", "EUR"])

    ຄ່າທີ່ສົ່ງກັບ:
        True ຖ້າອະນຸຍາດສະກຸນເງິນນີ້
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] ສະກຸນເງິນ {currency} ບໍ່ອະນຸຍາດ. ທີ່ອະນຸຍາດ: {allowed_currencies}")
        return False

    print(f"[OK] ສະກຸນເງິນ {currency} ໃຊ້ໄດ້")
    return True

# ການໃຊ້:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("ບໍ່ຮອງຮັບສະກຸນເງິນຂອງ account")
```

### ກວດປະເພດ server

```python
async def get_environment(account: MT5Account) -> str:
    """
    ລະບຸ environment (production/demo) ຕາມຊື່ server.

    ຄ່າທີ່ສົ່ງກັບ:
        "PRODUCTION", "DEMO", or "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# ການໃຊ້:
env = await get_environment(account)
print(f"ສະພາບແວດລ້ອມ: {env}")

if env == "PRODUCTION":
    print("[WARNING] ກຳລັງຊື້ຂາຍໃນ PRODUCTION server!")
```

---

## 📚 ເບິ່ງເພີ່ມເຕີມ

* [account_summary](./account_summary.md) - ອ່ານ account properties ທັງໝົດໃນຄັ້ງດຽວ (ແນະນຳ)
* [account_info_double](./account_info_double.md) - ອ່ານ account property ປະເພດ double ທີ່ລະບຸ
* [account_info_integer](./account_info_integer.md) - ອ່ານ account property ປະເພດ integer ທີ່ລະບຸ
