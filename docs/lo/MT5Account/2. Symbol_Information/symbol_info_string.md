# ອ່ານ property ປະເພດ string ຂອງ symbol

> **Request:** ອ່ານຄ່າ property ປະເພດ string ຂອງ symbol.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_string(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoString` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານຄ່າ property ປະເພດ string ລາຍການດຽວຂອງ symbol (ເຊັ່ນ DESCRIPTION, CURRENCY_BASE ແລະ PATH).
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານ property ຂໍ້ຄວາມຂອງ symbol ທີ່ຕ້ອງການ ເຊັ່ນ ລະຫັດສະກຸນເງິນ, ຄຳອະທິບາຍ ແລະ metadata.
* **ໃຊ້ເມື່ອໃດ.** ຖ້າຕ້ອງການຫຼາຍ properties ໃຫ້ໃຊ້ `symbol_params_many()`. ຖ້າຕ້ອງການຄ່າດຽວ ໃຫ້ໃຊ້ method ນີ້.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອອ່ານ property ປະເພດ string ສະເພາະຂອງ symbol:

* ອ່ານຄຳອະທິບາຍແລະຊື່ສະແດງຂອງ symbol
* ອ່ານລະຫັດສະກຸນເງິນ (base, profit, margin)
* ກວດ path ແລະໝວດໝູ່ຂອງ symbol
* ອ່ານຂໍ້ມູນ exchange ແລະ ISIN
* ອ່ານສູດຄຳນວນແລະ metadata ຂອງ symbol
* ກວດຂໍ້ມູນທະນາຄານແລະປະເທດ

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_string - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Request:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Reply:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (ຕ້ອງລະບຸ)                 | ຊື່ symbol                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | property ທີ່ຕ້ອງການອ່ານ (DESCRIPTION, PATH, etc.) |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | ຄ່າ string ຂອງ property   |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `SymbolInfoStringData` ກັບມາ. field `value` ເກັບຄ່າຂອງ property ທີ່ຮ້ອງຂໍໄວ້.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ໃຫ້ໃຊ້ path ເຕັມຂອງ enum ຈາກ module market_info.

### `SymbolInfoStringProperty`

ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`.

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | ພື້ນຖານຂອງ symbol |
| `SYMBOL_CATEGORY` | 1 | ໝວດໝູ່ຂອງ symbol |
| `SYMBOL_COUNTRY` | 2 | ປະເທດຂອງ symbol |
| `SYMBOL_SECTOR_NAME` | 3 | ຂະແໜງ name |
| `SYMBOL_INDUSTRY_NAME` | 4 | ອຸດສາຫະກຳ name |
| `SYMBOL_CURRENCY_BASE` | 5 | ສະກຸນເງິນພື້ນຖານ |
| `SYMBOL_CURRENCY_PROFIT` | 6 | ສະກຸນເງິນກຳໄລ |
| `SYMBOL_CURRENCY_MARGIN` | 7 | ສະກຸນເງິນຂອງ margin |
| `SYMBOL_BANK` | 8 | ທະນາຄານຜູ້ອອກຫຼັກຊັບ |
| `SYMBOL_DESCRIPTION` | 9 | ຄຳອະທິບາຍ symbol |
| `SYMBOL_EXCHANGE` | 10 | ຊື່ exchange |
| `SYMBOL_FORMULA` | 11 | ສູດຄຳນວນ for custom symbol |
| `SYMBOL_ISIN` | 12 | ລະຫັດ ISIN |
| `SYMBOL_PAGE` | 13 | URL ຂອງໜ້າເວັບ |
| `SYMBOL_PATH` | 14 | path ຂອງ symbol in symbol tree |

**ຕົວຢ່າງການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານຄຳອະທິບາຍ symbol
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"ຄຳອະທິບາຍ: {desc.value}")

# ອ່ານຄູ່ສະກຸນເງິນ
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"ຄູ່ສະກຸນເງິນ: {base.value}/{profit.value}")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ອ່ານຄ່າ:** object `SymbolInfoStringData` ທີ່ method ສົ່ງກັບມາມີ field `.value` ເຊິ່ງເກັບຄ່າ string ໄວ້.
* **Currency properties:** CURRENCY_BASE, CURRENCY_PROFIT ແລະ CURRENCY_MARGIN ເປັນຂໍ້ມູນສຳຄັນສຳລັບຄຳນວນ margin ແລະກຳໄລ.
* **ຮູບແບບ Path:** SYMBOL_PATH ແຍກລຳດັບດ້ວຍ backslash (ເຊັ່ນ "Forex\\Majors\\EURUSD").
* **ຄ່າຫວ່າງ:** property ບາງລາຍການອາດສົ່ງກັບ string ຫວ່າງ ຖ້າ broker ບໍ່ໄດ້ກຳນົດຄ່າໄວ້.
* **ລະຫັດ ISIN:** ມີສະເພາະໃນຫຼັກຊັບບາງປະເພດ ເຊັ່ນ ຫຸ້ນແລະພັນທະບັດ.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານຄຳອະທິບາຍ symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານຄຳອະທິບາຍ symbol
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"ຄຳອະທິບາຍ: {result.value}")  # Output: ຄຳອະທິບາຍ: Euro vs US Dollar
```

### 2) ອ່ານສະກຸນເງິນທັງສາມປະເພດ (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານລະຫັດສະກຸນເງິນທັງສາມລາຍການ
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD ສະກຸນເງິນ:")
print(f"  ພື້ນຖານ: {base.value}")      # XAU (Gold)
print(f"  ກຳໄລ: {profit.value}")  # USD
print(f"  margin: {margin.value}")  # USD
```

### 3) ອ່ານ path ຂອງ symbol ແລະແຍກລຳດັບຊັ້ນ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# ແຍກລຳດັບຊັ້ນຈາກ path
path = result.value
folders = path.split("\\")

print(f"path ຂອງ symbol: {path}")
print(f"ລຳດັບຊັ້ນ: {' > '.join(folders)}")
# Output: ລຳດັບຊັ້ນ: Forex > Majors > EURUSD
```

### 4) ອ່ານລະຫັດ ISIN ຂອງຫຸ້ນ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN ຂອງ AAPL: {result.value}")
else:
    print("ບໍ່ມີ ISIN")
```

### 5) ອ່ານຊື່ exchange

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"ຕະຫຼາດຊື້ຂາຍ: {result.value}")
```

### 6) ສະແດງ metadata ຂອງ symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """ສະແດງ metadata ຂໍ້ຄວາມຂອງ symbol ແບບຄົບຖ້ວນ"""

    # ອ່ານຄຳອະທິບາຍ
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # ອ່ານ path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # ອ່ານສະກຸນເງິນ
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"metadata ຂອງ symbol: {symbol}")
    print(f"  ຄຳອະທິບາຍ: {desc.value}")
    print(f"  ເສັ້ນທາງ: {path.value}")
    print(f"  ສະກຸນເງິນພື້ນຖານ: {base_curr.value}")
    print(f"  ສະກຸນເງິນກຳໄລ: {profit_curr.value}")

# ວິທີໃຊ້
await display_symbol_metadata(account, "EURUSD")
```

### 7) ອ່ານຂໍ້ມູນ symbol ໂດຍກຳນົດ timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"ຄຳອະທິບາຍ: {result.value}")
except Exception as e:
    print(f"ໝົດເວລາລໍຖ້າ ຫຼື error: {e}")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property ປະເພດ double
* [symbol_info_integer](./symbol_info_integer.md) - ອ່ານ property ປະເພດ integer
* [symbol_params_many](./symbol_params_many.md) - ອ່ານ parameters ຂອງ symbol ທັງໝົດໃນຄັ້ງດຽວ
