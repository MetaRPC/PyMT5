# ອ່ານ property ປະເພດ integer ຂອງ symbol

> **Request:** ອ່ານຄ່າ property ປະເພດ integer ຂອງ symbol.

**ຂໍ້ມູນ API:**

* **Low-level API:** `MT5Account.symbol_info_integer(...)` (ກຳນົດໄວ້ໃນ `package/MetaRpcMT5/mt5_account.py`)
* **ບໍລິການ gRPC:** `mt5_term_api.MarketInfo`
* **ຄຳນິຍາມ proto:** `SymbolInfoInteger` (ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`)

### RPC

* **ບໍລິການ:** `mt5_term_api.MarketInfo`
* **method:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Low-level client (ສ້າງອັດຕະໂນມັດ):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 ສາລະສຳຄັນ

* **method ນີ້ເຮັດຫຍັງ.** ອ່ານຄ່າ property ປະເພດ integer ລາຍການດຽວຂອງ symbol (DIGITS, SPREAD, TRADE_MODE, etc.).
* **ໃຊ້ເພື່ອຫຍັງ.** ອ່ານ property ປະເພດ integer ທີ່ຕ້ອງການ ໂດຍບໍ່ຕ້ອງດຶງຂໍ້ມູນຂອງ symbol ທັງໝົດ.
* **ໃຊ້ເມື່ອໃດ.** ຖ້າຕ້ອງການຫຼາຍ properties ໃຫ້ໃຊ້ `symbol_params_many()`. ຖ້າຕ້ອງການຄ່າດຽວ ໃຫ້ໃຊ້ method ນີ້.

---

## 🎯 ຈຸດປະສົງ

ໃຊ້ method ນີ້ເພື່ອອ່ານ property ປະເພດ integer ຂອງ symbol:

* ອ່ານຈຳນວນຫຼັກທົດສະນິຍົມຂອງ symbol
* ກວດ Spread ປັດຈຸບັນເປັນ points
* ອ່ານ mode ການຊື້ຂາຍແລະ mode ການປະຕິບັດ order
* ອ່ານ timestamp (ເວລາເລີ່ມແລະເວລາໝົດອາຍຸ)
* ກວດຄ່າ volume
* ອ່ານລະດັບການວາງ stop ແລະລະດັບ freeze
* ອ່ານການຕັ້ງຄ່າວັນຄິດໄລ່ swap
* ກວດ mode ຂອງ order ແລະວິທີຈັດການການ fill

---

## 📚 ຄູ່ມືລະອຽດ

ເບິ່ງຄຳອະທິບາຍແຕ່ລະແຖວພ້ອມຕົວຢ່າງທີ່:
**-> [symbol_info_integer - ວິທີໃຊ້ງານ](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## ວິທີເອີ້ນ method

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Request:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Reply:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 ພາຣາມິເຕີຂາເຂົ້າ

| ພາຣາມິເຕີ | ປະເພດ | ຄຳອະທິບາຍ |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (ຕ້ອງລະບຸ)                  | ຊື່ symbol                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | property ທີ່ຕ້ອງການອ່ານ (DIGITS, SPREAD, etc.) |
| `deadline`    | `datetime` (ບໍ່ບັງຄັບ)             | ເວລາສິ້ນສຸດການລໍຖ້າ gRPC call (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ບໍ່ບັງຄັບ) | Event ສຳລັບຢຸດການເຮັດວຽກ |

---

## ⬆️ ຜົນທີ່ສົ່ງກັບ

| ຟິວ | ປະເພດ | ປະເພດ Python | ຄຳອະທິບາຍ |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | ຄ່າ integer ຂອງ property  |

**ຄ່າທີ່ສົ່ງກັບ:** method ສົ່ງ object `SymbolInfoIntegerData` ທີ່ມີ field `value` ເກັບຄ່າ property ທີ່ຮ້ອງຂໍ.

---

## 🧱 enum ທີ່ກ່ຽວຂ້ອງ (ຈາກ proto)

> **ໝາຍເຫດ:** ໃນ Python code ໃຫ້ໃຊ້ path ເຕັມຂອງ enum ຈາກ module market_info.

### `SymbolInfoIntegerProperty`

ກຳນົດໄວ້ໃນ `mt5-term-api-market-info.proto`.

### ສະຖານະແລະການສະແດງ symbol

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | flag ລະບຸວ່າມີ symbol |
| `SYMBOL_SELECT` | 7 | symbol ຖືກເລືອກໃນ Market Watch |
| `SYMBOL_VISIBLE` | 8 | symbol ສະແດງໃນ Market Watch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | ຄວາມລ່າຊ້າຂອງ subscription |
| `SYMBOL_CUSTOM` | 3 | flag ລະບຸວ່າເປັນ custom symbol |
| `SYMBOL_BACKGROUND_COLOR` | 4 | ສີພື້ນຫຼັງ |
| `SYMBOL_CHART_MODE` | 5 | mode ຂອງ chart |

### ການຈັດປະເພດ

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | ຂະແໜງ |
| `SYMBOL_INDUSTRY` | 2 | ອຸດສາຫະກຳ |

### ເວລາແລະຄວາມລະອຽດ

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | ເວລາຂອງ quote ລ່າສຸດ |
| `SYMBOL_TIME_MSC` | 16 | ເວລາຂອງ quote ລ່າສຸດ in milliວິນາທີ |
| `SYMBOL_DIGITS` | 17 | ຈຳນວນຫຼັກຫຼັງຈຸດທົດສະນິຍົມ |
| `SYMBOL_START_TIME` | 23 | ເວລາເລີ່ມໃຊ້ symbol |
| `SYMBOL_EXPIRATION_TIME` | 24 | ເວລາໝົດອາຍຸຂອງ symbol |

### Spread ແລະ volume

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | ຄ່າ Spread ເປັນ points |
| `SYMBOL_SPREAD_FLOAT` | 18 | flag ລະບຸວ່າ Spread ປ່ຽນແປງໄດ້ |
| `SYMBOL_VOLUME` | 12 | volume ຂອງ deal ລ່າສຸດ |
| `SYMBOL_VOLUMEHIGH` | 13 | volume ສູງສຸດຂອງມື້ |
| `SYMBOL_VOLUMELOW` | 14 | volume ຕ່ຳສຸດຂອງມື້ |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | ຈຳນວນລຳດັບສູງສຸດທີ່ສະແດງໃນ DOM |

### ຂໍ້ມູນ session

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | ຈຳນວນ deal ໃນ session ປັດຈຸບັນ |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | ຈຳນວນ order BUY |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | ຈຳນວນ order SELL |

### property ການຊື້ຂາຍ

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | mode ຄຳນວນລາຄາສັນຍາ |
| `SYMBOL_TRADE_MODE` | 22 | mode ການຊື້ຂາຍທີ່ອະນຸຍາດສຳລັບ symbol |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | ໄລຍະຫ່າງຕ່ຳສຸດສຳລັບ stop |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | ໄລຍະທີ່ freeze ການເຮັດທຸລະກຳ |
| `SYMBOL_TRADE_EXEMODE` | 27 | mode ການປະຕິບັດ deal |

### mode ຂອງ order ແລະການໝົດອາຍຸ

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | flag ຂອງ mode ການໝົດອາຍຸທີ່ອະນຸຍາດ |
| `SYMBOL_FILLING_MODE` | 32 | flag ຂອງ mode ການ fill ທີ່ອະນຸຍາດ |
| `SYMBOL_ORDER_MODE` | 33 | flag ຂອງ order type ທີ່ອະນຸຍາດ |
| `SYMBOL_ORDER_GTC_MODE` | 34 | ການໝົດອາຍຸຂອງ pending order ໃນ mode GTC |

### Swap ແລະ margin

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | ວິທີຄຳນວນ swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | ມື້ໃນອາທິດທີ່ຄິດ swap ສາມເທົ່າ |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | ຄຳນວນ margin ສຳລັບ position hedge ໂດຍໃຊ້ຂາທີ່ໃຫຍ່ກວ່າ |

### Options

| Constant | ຄ່າ | ຄຳອະທິບາຍ |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | ປະເພດ option |
| `SYMBOL_OPTION_RIGHT` | 36 | ສິດຂອງ option (Call/Put) |

**ຕົວຢ່າງການໃຊ້ໃນ Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານຈຳນວນຫຼັກຂອງ symbol
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"ຈຳນວນຫຼັກ: {digits_data.value}")

# ກວດ Spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 ໝາຍເຫດແລະຄຳແນະນຳ

* **ການເຊື່ອມຕໍ່ຄືນອັດຕະໂນມັດ:** ມີການປ້ອງກັນ gRPC errors ຊົ່ວຄາວໃນຕົວ ແລະເຊື່ອມຕໍ່ຄືນຜ່ານ `execute_with_reconnect`.
* **Timeout ເລີ່ມຕົ້ນ:** ຖ້າ `deadline` ເປັນ `None` method ຈະລໍຖ້າໄປເລື້ອຍໆ ຫຼືຈົນກວ່າ server ຈະ timeout.
* **ອ່ານຄ່າ:** object `SymbolInfoIntegerData` ທີ່ method ສົ່ງກັບມາມີ field `.value` ເຊິ່ງເກັບຄ່າ integer ໄວ້.
* **mode ການຊື້ຂາຍ:** property ປະເພດ mode ຈະສົ່ງກັບຄ່າ flag ເປັນ integer. ເບິ່ງເອກະສານ MT5 ສຳລັບຄວາມໝາຍຂອງແຕ່ລະ flag.
* **timestamp:** property TIME ແລະ TIME_MSC ສົ່ງກັບ Unix timestamp ເປັນວິນາທີຫຼືມິນລິວິນາທີ.
* **ຫົວໜ່ວຍຂອງ Spread:** SYMBOL_SPREAD ສົ່ງຄ່າ Spread ເປັນ points ບໍ່ແມ່ນ pips.
* **flag ແບບ Boolean:** property ເຊັ່ນ SYMBOL_EXIST, SYMBOL_SELECT ແລະ SYMBOL_VISIBLE ສົ່ງກັບຄ່າ 0 ຫຼື 1.

---

## 🔗 ຕົວຢ່າງການໃຊ້

### 1) ອ່ານຈຳນວນ digits ແລະ Spread ຂອງ symbol

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# ອ່ານຈຳນວນຫຼັກທົດສະນິຍົມ
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"ຈຳນວນຫຼັກ: {result.value}")  # Output: ຈຳນວນຫຼັກ: 5

# ອ່ານ Spread ເປັນ points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} ຈຸດ")  # Output: Spread: 10 points
```

### 2) ກວດວ່າເລືອກ symbol ໃນ Market Watch ແລ້ວຫຼືບໍ່

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("symbol ຢູ່ໃນ Market Watch")
else:
    print("symbol ບໍ່ຢູ່ໃນ Market Watch")
```

### 3) ອ່ານ trade mode

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# ແປງຄ່າເປັນຊື່ mode ການຊື້ຂາຍ
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"mode ຊື້ຂາຍ: {mode_name} (value: {result.value})")
```

### 4) ອ່ານ timestamp ຂອງ quote ລ່າສຸດ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# ອ່ານ timestamp ເປັນວິນາທີ
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# ແປງເປັນ datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"ເວລາ quote ລ່າສຸດ: {quote_time}")

# ຫຼືອ່ານ timestamp ເປັນມິນລິວິນາທີ
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"ເວລາ quote ລ່າສຸດ (ຄວາມລະອຽດ ms): {quote_time_msc}")
```

### 5) ກວດ stops level ກ່ອນສົ່ງ order

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"ລະດັບ stop ຕ່ຳສຸດ: {stops_level} points")
print(f"SL/TP ຕ້ອງຫ່າງຢ່າງໜ້ອຍ {stops_level} points ຈາກລາຄາປັດຈຸບັນ")
```

### 6) ອ່ານ freeze level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
print(f"ລະດັບ freeze: {freeze_level} points")
    print(f"ບໍ່ສາມາດແກ້ໄຂ order ເມື່ອລາຄາຢູ່ໃນໄລຍະ {freeze_level} points")
else:
    print("ບໍ່ໄດ້ກຳນົດ freeze level")
```

### 7) ກວດ order types ທີ່ອະນຸຍາດ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE ເປັນ bitfield
order_flags = result.value

# ກວດ order type ທີ່ລະບຸ (ຕົວຢ່າງຄ່າ flag)
if order_flags & 1:
    print("ອະນຸຍາດ market order")
if order_flags & 2:
    print("ອະນຸຍາດ LIMIT order")
if order_flags & 4:
    print("ອະນຸຍາດ STOP order")
if order_flags & 8:
    print("Stop ອະນຸຍາດ LIMIT order")
```

---

## 📚 ອ່ານຕໍ່

* [symbol_info_double](./symbol_info_double.md) - ອ່ານ property ປະເພດ double
* [symbol_info_string](./symbol_info_string.md) - ອ່ານ property string
* [symbol_params_many](./symbol_params_many.md) - ອ່ານ parameters ຂອງ symbol ທັງໝົດໃນຄັ້ງດຽວ
