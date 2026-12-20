# ແຫຼ່ງອ້າງອີງ MT5 Return Codes (RetCodes) - Python

## 🛡️ RetCode ແມ່ນຫຍັງ?

**RetCode** (Return Code) ແມ່ນ status code ທີ່ MT5 terminal ສົ່ງຄືນຫຼັງດຳເນີນການຊື້ຂາຍ. ມັນບອກວ່າສຳເລັດ ຫຼື ລົ້ມເຫຼວຍ້ອນຫຍັງ.

RetCodes **ມີສະເພາະໃນ methods ການຊື້ຂາຍ** ເພາະວຽກເຫຼົ່ານີ້ຜ່ານ broker ແລະ ອາດຖືກປະຕິເສດຍ້ອນ margin ບໍ່ພໍ, ລາຄາຜິດ, ຕະຫຼາດປິດ ຫຼື ເຫດຜົນອື່ນ.

### ຕົວຢ່າງດ່ວນ ການຈັດການ RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# ສົ່ງ order
result = await service.place_order(request)

# ✅ ກວດ returned_code ໂດຍກົງສະເໝີ
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ ຊື້ຂາຍສຳເລັດ! Order #{result.order}")
else:
    print(f"✗ ຊື້ຂາຍບໍ່ສຳເລັດ: {get_retcode_message(result.returned_code)}")
    # Example: "Insufficient funds" (10019) or "Market closed" (10018)
```

**ຈຸດສຳຄັນ:** ຖ້າບໍ່ມີ exception ການເອີ້ນ API ສຳເລັດ. ໃຫ້ **ກວດ RetCode** ເພື່ອຮູ້ວ່າ **trade ສຳເລັດ** ຫຼືບໍ່.

---

## ແຫຼ່ງທີ່ມາຂອງ RetCode

RetCodes ແມ່ນ **codes ມາດຕະຖານຂອງ MQL5** ທີ່ກຳນົດໃນເອກະສານທາງການຂອງ MetaQuotes:

**ເອກະສານ MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Codes ເຫຼົ່ານີ້:

- **ໃຊ້ຄືກັນທຸກພາສາ** (C#, Python, Java, Node.js, Go, PHP)
- **ກົງກັບ MT5 terminal** - ສົ່ງຄືນໂດຍກົງຈາກ trading server
- **ກຳນົດໃນ protobuf** - ສົ່ງຄືນເປັນ field `uint32` ຊື່ `returned_code` ໃນຜົນການຊື້ຂາຍ
- **ມີເປັນ Python constants** - ກຳນົດໃນ `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 RetCode ໃຊ້ຢູ່ໃສໃນ API?

RetCode ຖືກສົ່ງຄືນໃນ **ທຸກການຊື້ຂາຍ** ທີ່ປ່ຽນ positions ຫຼື orders:

### 1. OrderSend (ເປີດ Orders)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# ໃຊ້ Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] ເປີດ order ແລ້ວ: #{ticket}")
except ApiError as e:
    # ກວດ RetCode ວ່າເປັນ trade error ຫຼືບໍ່
    retcode = e.mql_error_trade_int_code()
    print(f"ລະຫັດ RetCode: {retcode}")
    print(f"ຄຳອະທິບາຍ: {e.mql_error_trade_description()}")

# ໃຊ້ Service API (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] ເປີດ order ແລ້ວ! ໝາຍເລກ ticket: {result.order}")
else:
    print(f"[X] order ບໍ່ສຳເລັດ: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (ປ່ຽນ SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# ໃຊ້ Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] ປັບ SL/TP ສຳເລັດແລ້ວ")
except ApiError as e:
    print(f"[X] ການປັບປ່ຽນລົ້ມເຫຼວ: {e.mql_error_trade_description()}")

# ໃຊ້ Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] ປັບ SL/TP ສຳເລັດແລ້ວ")
else:
    print(f"[X] ການປັບປ່ຽນລົ້ມເຫຼວ: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (ປິດ Positions)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# ໃຊ້ Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] ປິດ position ແລ້ວ")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position ຖືກປິດແລ້ວ")
    else:
        print(f"[X] ປິດບໍ່ສຳເລັດ: {e}")

# ໃຊ້ Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] ປິດ position ແລ້ວ")
```

---

## 👁️ ເປັນຫຍັງ RetCode ຈຶ່ງມີສະເພາະໃນ trading methods?

**Methods ອ່ານຂໍ້ມູນ** (ລາຄາ, symbols, balance) **ບໍ່ສົ່ງ RetCode** ເພາະວ່າ:

- ບໍ່ຜ່ານ broker
- ບໍ່ມີການປະຕິເສດ ມີຂໍ້ມູນໃຫ້ ຫຼື ເກີດ gRPC error
- ໃຊ້ຂໍ້ມູນຂອງ terminal ໃນເຄື່ອງ

**Trading methods** ສົ່ງ RetCode ເພາະວ່າ:

- Request ຖືກສົ່ງຫາ broker ຜ່ານ trading server
- Broker ກວດ margin, ກົດຂອງ symbol, ເວລາຊື້ຂາຍ ແລະ limits
- Broker ອາດປະຕິເສດ request ດ້ວຍເຫດຜົນຫຼາຍແບບ
- ແຕ່ລະເຫດຜົນມີ code ສະເພາະ

---

## ລາຍການ RetCode ຄົບຖ້ວນ

### Codes ທີ່ສຳເລັດ

| Code | Python Constant | ຄຳອະທິບາຍ | ເວລາທີ່ສົ່ງຄືນ |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Request ສຳເລັດ** | ເປີດ/ປິດ market order |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **ດຳເນີນການບາງສ່ວນ** | ດຳເນີນການພຽງບາງສ່ວນຂອງ volume |
| **10008** | `TRADE_RETCODE_PLACED` | **ວາງ pending order ແລ້ວ** | ວາງ Limit/Stop order ແລ້ວ |

### Requote Codes (ແນະນຳໃຫ້ລອງຄືນ)

| Code | Python Constant | ຄຳອະທິບາຍ | ການດຳເນີນການ |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | ລາຄາປ່ຽນ ໃຫ້ລອງ request ຄືນ |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **ລາຄາປ່ຽນ** | ຄ້າຍກັບ requote ໃຫ້ລອງຄືນ |

**ຟັງຊັນຊ່ວຍ:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # ລອງອີກຄັ້ງດ້ວຍລາຄາໃໝ່
    pass
```

### ⚠️ errors ໃນການກວດສອບ request

| Code | Python Constant | ຄຳອະທິບາຍ | ສາເຫດທີ່ພົບບ່ອຍ |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Request ບໍ່ຖືກຕ້ອງ** | ພາລາມິເຕີບໍ່ຖືກຕ້ອງ |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume ບໍ່ຖືກຕ້ອງ** | Volume < MinVolume ຫຼື > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **ລາຄາບໍ່ຖືກຕ້ອງ** | ລາຄາບໍ່ກົງກັບກົດຂອງ symbol |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stops ບໍ່ຖືກຕ້ອງ** | SL/TP ໃກ້ລາຄາເກີນໄປ (ກວດ StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Expiration ບໍ່ຖືກຕ້ອງ** | ເວລາໝົດອາຍຸບໍ່ຖືກຕ້ອງ |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Order filling type ບໍ່ຖືກຕ້ອງ** | Fill type ບໍ່ຖືກອະນຸຍາດ |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Order type ບໍ່ຖືກຕ້ອງ** | ບໍ່ອະນຸຍາດ order type ນີ້ສຳລັບ symbol |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Close ຂະໜາດບໍ່ຖືກຕ້ອງ** | Close volume ເກີນ volume ຂອງ position |

### 🚫 ຂໍ້ຈຳກັດການຊື້ຂາຍ

| Code | Python Constant | ຄຳອະທິບາຍ | ເຫດຜົນ |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **ປິດການຊື້ຂາຍ** | ປິດການຊື້ຂາຍ symbol ນີ້ |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **ຕະຫຼາດປິດ** | ນອກເວລາຊື້ຂາຍ |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Server ປິດ autotrading** | Server ປິດ auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Client ປິດ autotrading** | Terminal ປິດ auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **ສະເພາະບັນຊີຈິງ** | ໃຊ້ການດຳເນີນງານນີ້ໃນ demo ບໍ່ໄດ້ |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **ອະນຸຍາດສະເພາະ long positions** | ຫ້າມ short positions |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **ອະນຸຍາດສະເພາະ short positions** | ຫ້າມ long positions |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **ອະນຸຍາດສະເພາະການປິດ position** | ຫ້າມເປີດ positions ໃໝ່ |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **ປິດ position ຕາມກົດ FIFO ເທົ່ານັ້ນ** | ບັງຄັບໃຊ້ກົດ FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **ຫ້າມ positions ທິດກົງກັນຂ້າມ** | ປິດ hedging |

### 💰 Resource Limits

| Code | Python Constant | ຄຳອະທິບາຍ | ວິທີແກ້ |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **ເງິນໃນບັນຊີບໍ່ພໍ** | ກວດ free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **ເຖິງຂີດຈຳກັດ pending orders** | ຍົກເລີກ pending orders ບາງອັນ |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **ຂີດຈຳກັດ volume** | ຫຼຸດ volume ຂອງ position |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **ຂີດຈຳກັດ positions** | ປິດ positions ບາງອັນ |

### 🔄 ບັນຫາເຕັກນິກ (ລອງຄືນໄດ້)

| Code | Python Constant | ຄຳອະທິບາຍ | ລອງຄືນໄດ້ບໍ? |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **error ໃນການປະມວນຜົນ** | ບໍ່ |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Request ເກີນເວລາ** | ໄດ້ |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **ບໍ່ມີ quotes** | ໄດ້ |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **ຈຳກັດອັດຕາ requests** | ໄດ້ ໂດຍລໍຖ້າກ່ອນ |
| **10028** | `TRADE_RETCODE_LOCKED` | **Request ຖືກ lock ເພື່ອປະມວນຜົນ** | ໄດ້ |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order ຫຼື position ຖືກ freeze** | ໄດ້ |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **ບໍ່ມີ connection** | ໄດ້ |

**ຟັງຊັນຊ່ວຍ:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # ລອງໃໝ່ໄດ້ໂດຍເພີ່ມເວລາລໍຖ້າແບບ exponential
    await asyncio.sleep(2)
    # ລອງດຳເນີນການອີກຄັ້ງ...
```

### State Management

| Code | Python Constant | ຄຳອະທິບາຍ | ຄວາມໝາຍ |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **State ຂອງ order ປ່ຽນແລ້ວ** | Order ຖືກປ່ຽນ/ປິດແລ້ວ |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **ບໍ່ມີການປ່ຽນແປງ** | ພາລາມິເຕີໃໝ່ເທົ່າກັບຄ່າປັດຈຸບັນ |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **ປິດ position ແລ້ວ** | ບໍ່ມີ position ນີ້ |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **ມີ close order ແລ້ວ** | ປິດເກີນ volume ຂອງ position ບໍ່ໄດ້ |

### ❌ Codes ການປະຕິເສດ

| Code | Python Constant | ຄຳອະທິບາຍ | ເຫດຜົນ |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Request ຖືກປະຕິເສດ** | Broker ປະຕິເສດ |
| **10007** | `TRADE_RETCODE_CANCEL` | **Request ຖືກຍົກເລີກ** | Trader ຍົກເລີກ |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **ປະຕິເສດການເປີດໃຊ້ pending order** | ປະຕິເສດການເປີດໃຊ້ ແລະ ຍົກເລີກແລ້ວ |

---

## error-handling ສູນກາງ (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 ມີ module ສຳລັບ error-handling ສູນກາງ** ເພື່ອໃຊ້ RetCodes ໄດ້ງ່າຍຂຶ້ນ.

ໃຊ້ helper functions ຈາກ `package/MetaRpcMT5/helpers/errors.py` ເພື່ອກວດ return codes ແລະ ສະແດງຂໍ້ຄວາມ error ໂດຍບໍ່ຕ້ອງຂຽນເອງ:

### ສິ່ງທີ່ມີໃນ module

Module ປະກອບມີ:

- **RetCode constants ທັງໝົດ** (e.g., `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Helper functions** ສຳລັບກວດ return codes (`is_retcode_success`, `is_retcode_requote`, etc.)

- **ຂໍ້ຄວາມ error ທີ່ອ່ານເຂົ້າໃຈໄດ້** ສຳລັບ RetCodes ທັງໝົດ

- **error-handling logic ທີ່ກຽມໄວ້ແລ້ວ** ສຳລັບກໍລະນີທົ່ວໄປ

### ເປັນຫຍັງຄວນໃຊ້?

✅ **ໃຊ້ constants ທີ່ມີຊື່** ແທນ `10009`, `10019`

✅ **ຄຳອະທິບາຍ error ອັດຕະໂນມັດ** ອ່ານຂໍ້ຄວາມຂອງ RetCode ໃດກໍໄດ້

✅ **ແຍກປະເພດໄດ້ງ່າຍ** ເຊັ່ນ requotes ແລະ errors ທີ່ລອງຄືນໄດ້

✅ **error-handling ສອດຄ່ອງກັນ** ໃຊ້ logic ດຽວກັນທົ່ວໂປຣເຈັກ

### ເມື່ອໃດຄວນກວດ RetCode ໂດຍກົງ

**ສຳຄັນ:** ຕ້ອງກວດ `returned_code` ໂດຍກົງຫຼັງທຸກການຊື້ຂາຍ:

```python
# ❌ ຜິດ - ການຈັບ exceptions ຢ່າງດຽວບໍ່ພໍ!
try:
    result = await service.place_order(request)
    print(f"ສົ່ງ order ແລ້ວ: {result.order}")  # ← ນີ້ຍັງບໍ່ໝາຍຄວາມວ່າສຳເລັດ!
except ApiError as e:
    print(f"ຂໍ້ຜິດພາດ: {e}")

# ✅ ຖືກຕ້ອງ - ກວດ returned_code ສະເໝີ
try:
    result = await service.place_order(request)

    # ຕ້ອງກວດ RetCode ໂດຍກົງ
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ ສົ່ງ order ແລ້ວ: {result.order}")
    else:
        print(f"✗ order ບໍ່ສຳເລັດ: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API ເກີດຂໍ້ຜິດພາດ: {e}")
```

**ເພາະຫຍັງ?**

- ຖ້າບໍ່ມີ exception ໝາຍເຖິງ **API call ສຳເລັດ** (connection ໃຊ້ໄດ້ ແລະ terminal ຕອບແລ້ວ)

- ຍັງບໍ່ໝາຍວ່າ **trade ສຳເລັດ** broker ອາດປະຕິເສດ

- ກວດ `returned_code` ເພື່ອຮູ້ **ຜົນການຊື້ຂາຍຈິງ**

---

## ຟັງຊັນຊ່ວຍໃນ Python

Module `package/MetaRpcMT5/helpers/errors.py` ມີ helper functions ສຳລັບໃຊ້ RetCodes:

### is_retcode_success()

ກວດວ່າ RetCode ບອກເຖິງການຊື້ຂາຍທີ່ສຳເລັດຫຼືບໍ່.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# ວິທີໃຊ້
if is_retcode_success(result.returned_code):
    print("ຊື້ຂາຍສຳເລັດ!")

# ສົ່ງ True ກັບມາສະເພາະເມື່ອ retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

ກວດວ່າ RetCode ບອກເຖິງລາຄາປ່ຽນ (requote) ຫຼືບໍ່ ສາມາດລອງຄືນທັນທີໄດ້.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# ວິທີໃຊ້
if is_retcode_requote(result.returned_code):
    print("ລາຄາປ່ຽນແລ້ວ, ກຳລັງລອງອີກຄັ້ງ...")
    # ລອງອີກຄັ້ງດ້ວຍລາຄາໃໝ່

# ສົ່ງ True ກັບມາສຳລັບ 10004 ຫຼື 10020
```

### is_retcode_retryable()

ກວດວ່າ RetCode ເປັນ error ຊົ່ວຄາວຫຼືບໍ່ ສາມາດລໍຖ້າແລ້ວລອງຄືນໄດ້.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# ວິທີໃຊ້
if is_retcode_retryable(result.returned_code):
    # Errors ເຫຼົ່ານີ້ເກີດຂຶ້ນຊົ່ວຄາວ ໃຫ້ລໍຖ້າກ່ອນລອງໃໝ່
    await asyncio.sleep(2)
    # ລອງດຳເນີນການອີກຄັ້ງ

# ສົ່ງ True ກັບມາສຳລັບ Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

ສົ່ງຄືນຄຳອະທິບາຍ RetCode ທີ່ອ່ານເຂົ້າໃຈໄດ້.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# ວິທີໃຊ້
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"ຂໍ້ຜິດພາດ: {get_retcode_message(result.returned_code)}")

# ສົ່ງຄຳອະທິບາຍ RetCode ທີ່ອ່ານເຂົ້າໃຈໄດ້ກັບມາ
```

### check_retcode()

ພິມຂໍ້ຄວາມພ້ອມຄຳແນະນຳ ແລະ ສົ່ງ `True` ຖ້າສຳເລັດ.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# ວິທີໃຊ້
result = await service.place_order(request)
if check_retcode(result.returned_code, "ສົ່ງ order"):
    print(f"ໝາຍເລກ ticket ຂອງ order: {result.order}")

# ພິມຂໍ້ຄວາມທີ່ຈັດຮູບແບບແລ້ວ ພ້ອມຄຳແນະນຳສຳລັບ errors ທີ່ພົບບ່ອຍ
```

---

## ຕົວຢ່າງການໃຊ້ງານ

### ຕົວຢ່າງ 1: ວາງ Order ແລະ ກວດ RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # ສ້າງ MT5Account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # ເຊື່ອມຕໍ່ກັບ MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # ສ້າງ service ແລະ sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # ສົ່ງ BUY MARKET order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # MARKET order
        )

        result = await service.place_order(request)

        # ກວດ RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] ເປີດ order ສຳເລັດ!")
            print(f"   ໝາຍເລກ ticket: #{result.order}")
            print(f"   ຂະໜາດ: {result.volume:.2f} lots")
            print(f"   ລາຄາ: {result.price:.5f}")
        else:
            print(f"[X] ສົ່ງ order ບໍ່ສຳເລັດ!")
            print(f"   ລະຫັດ RetCode: {result.returned_code}")
            print(f"   ຄຳອະທິບາຍ: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### ຕົວຢ່າງ 2: ຈັດການ errors ທົ່ວໄປດ້ວຍ if/elif

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] ເປີດ order #{ticket} ແລ້ວ")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] ເງິນໃນບັນຊີບໍ່ພໍ!")
        print("   ວິທີແກ້: ຫຼຸດ volume ຫຼື ເພີ່ມ margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] ຕະຫຼາດປິດແລ້ວ")
        print("   ວິທີແກ້: ລອງໃໝ່ໃນເວລາຊື້ຂາຍ")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP ໃກ້ລາຄາຕະຫຼາດເກີນໄປ")
        print("   ວິທີແກ້: ເພີ່ມໄລຍະຫ່າງ (ກວດ StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] ຂະໜາດບໍ່ຖືກຕ້ອງ")
        # ອ່ານ limits ຂອງ symbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   ຕ່ຳສຸດ: {symbol_info.volume_min:.2f}, "
              f"ສູງສຸດ: {symbol_info.volume_max:.2f}, "
              f"step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] ລາຄາປ່ຽນແລ້ວ, ກຳລັງລອງອີກຄັ້ງ...")
        await asyncio.sleep(0.1)
        # ລອງສົ່ງ order ອີກຄັ້ງ

    else:
        print(f"[X] ຂໍ້ຜິດພາດ: {e.mql_error_trade_description()}")
```

### ຕົວຢ່າງ 3: ລອງຄືນເມື່ອເກີດ errors ຊົ່ວຄາວ

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """ສົ່ງ order ພ້ອມ logic ສຳລັບລອງໃໝ່ອັດຕະໂນມັດ."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # ສຳເລັດ
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - ລອງອີກຄັ້ງທັນທີ
            if is_retcode_requote(retcode):
                print(f"ເກີດ requote ໃນຄັ້ງທີ {attempt}, ກຳລັງລອງອີກຄັ້ງ...")
                await asyncio.sleep(0.1)
                continue

            # Error ທີ່ລອງໃໝ່ໄດ້ - ເພີ່ມເວລາລໍຖ້າແບບ exponential
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"ເກີດຂໍ້ຜິດພາດຊົ່ວຄາວໃນຄັ້ງທີ {attempt}, "
                      f"ລໍຖ້າ {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Error ຖາວອນ - ຢຸດລອງ
            raise RuntimeError(
                f"ເກີດຂໍ້ຜິດພາດຖາວອນ: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Error ອື່ນ (network ແລະອື່ນໆ)
            raise

    raise RuntimeError(f"ລົ້ມເຫຼວຫຼັງລອງ {max_retries} ຄັ້ງ")

# ວິທີໃຊ້
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"ສົ່ງ order ແລ້ວ: #{ticket}")
except Exception as e:
    print(f"ສົ່ງ order ບໍ່ສຳເລັດ: {e}")
```

### ຕົວຢ່າງ 4: ໃຊ້ check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode ພິມຂໍ້ຄວາມທີ່ຈັດຮູບແບບແລ້ວ ແລະ ສົ່ງ True ກັບມາເມື່ອສຳເລັດ
if check_retcode(result.returned_code, "ສົ່ງ order"):
    print(f"ໝາຍເລກ ticket ຂອງ order: {result.order}")

# ຜົນລັບເມື່ອສຳເລັດ:
#   [OK] ສົ່ງ order ສຳເລັດ (RetCode: 10009)

# ຜົນລັບເມື່ອລົ້ມເຫຼວ (ເຊັ່ນ ຕະຫຼາດປິດ):
#   [FAIL] ສົ່ງ order ບໍ່ສຳເລັດ (RetCode: 10018)
#      ຕະຫຼາດປິດ
#      ຄຳແນະນຳ: ຕະຫຼາດປິດ - ກວດເວລາຊື້ຂາຍ
```

### ຕົວຢ່າງ 5: ປ່ຽນ SL/TP ພ້ອມການກວດສອບ

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] ອັບເດດ SL/TP ສຳເລັດ")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP ໃໝ່ຄືກັບຄ່າປັດຈຸບັນ - ບໍ່ມີການປ່ຽນແປງ")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] position ຖືກປິດແລ້ວດ້ວຍ SL/TP ຫຼື ປິດເອງ")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] ໄລຍະຫ່າງ SL/TP ບໍ່ຖືກຕ້ອງ")
        # ອ່ານ stop level ຂອງ symbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   ໄລຍະຫ່າງຕ່ຳສຸດ: {symbol_info.spread} points")

    else:
        print(f"[X] ການປັບປ່ຽນລົ້ມເຫຼວ: {get_retcode_message(retcode)}")
```

---

## ແນວທາງທີ່ແນະນຳ

### ຄວນເຮັດ:

1. **ກວດ returned_code ສະເໝີ** ຫຼັງການຊື້ຂາຍ
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # ສຳເລັດ
       pass
   ```

2. **ໃຊ້ helper functions** ເພື່ອໃຫ້ code ອ່ານງ່າຍ
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **ລອງຄືນເມື່ອເກີດ requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # ລອງອີກຄັ້ງດ້ວຍລາຄາໃໝ່
       pass
   ```

4. **ກວດ margin ກ່ອນຊື້ຂາຍ** ເພື່ອຫຼີກລ້ຽງ 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Insufficient margin!")
   ```

### ❌ ບໍ່ຄວນເຮັດ:

1. **ຢ່າລະເລີຍ returned_code** ການຈັບ exceptions ຢ່າງດຽວຍັງບໍ່ພໍ!
   ```python
   # ❌ ຜິດ - ອັນຕະລາຍ! ເບິ່ງຄືສຳເລັດ ແຕ່ trade ອາດລົ້ມເຫຼວ!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← ບໍ່ແມ່ນ! ຄ່ານີ້ອາດເປັນ 0 ຖ້າ trade ລົ້ມເຫຼວ
       # ຖ້າບໍ່ກວດ RetCode ອາດບໍ່ຮູ້ວ່າລົ້ມເຫຼວ!
   except ApiError:
       pass

   # ✅ ຖືກຕ້ອງ - ກວດ returned_code ສະເໝີ
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # ຕອນນີ້ຮູ້ແລ້ວວ່າ trade ສຳເລັດ
           print(f"Order: {result.order}")
       else:
           # Trade ລົ້ມເຫຼວ - ຈັດການ error
           print(f"Failed: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # ຈັດການ API/connection error
       print(f"API ເກີດຂໍ້ຜິດພາດ: {e}")
   ```

2. **ຢ່າໃຊ້ຕົວເລກທີ່ບໍ່ມີຊື່** ໃຫ້ໃຊ້ constants
   ```python
   # WRONG:
   if retcode == 10009: ...

   # CORRECT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **ຢ່າລອງຄືນສຳລັບ errors ຖາວອນ** (margin ບໍ່ພໍ, ຕະຫຼາດປິດ)
   ```python
   # ໃຊ້ is_retcode_retryable() ເພື່ອກວດ
   if is_retcode_retryable(retcode):
       # ລອງໃໝ່ໄດ້ຢ່າງປອດໄພ
       pass
   ```

4. **ຢ່າຄິດວ່າບໍ່ມີ exception ໝາຍເຖິງສຳເລັດ**
   ```python
   # ຕ້ອງກວດທັງ exception ແລະ RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # ຈັດການ error
       pass
   ```

---

## ℹ️ ຕາຕະລາງອ້າງອີງດ່ວນ

| Category | RetCodes | ການດຳເນີນການ |
|----------|----------|--------|
| **ສຳເລັດ** | 10008, 10009, 10010 | ດຳເນີນຕໍ່ຕາມປົກກະຕິ |
| **Requote** | 10004, 10020 | ລອງຄືນທັນທີ |
| **ຊົ່ວຄາວ** | 10012, 10021, 10024, 10028, 10029, 10031 | ລໍຖ້າແລ້ວລອງຄືນ |
| **ກວດສອບ** | 10013-10016, 10022, 10030, 10035, 10038 | ແກ້ພາລາມິເຕີ |
| **ຂໍ້ຈຳກັດ** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | ກວດເງື່ອນໄຂຊື້ຂາຍ |
| **ຂີດຈຳກັດ** | 10019, 10033, 10034, 10040 | ຫຼຸດ volume ຫຼື positions |
| **State** | 10023, 10025, 10036, 10039 | ກວດ state ປັດຈຸບັນ |
| **ປະຕິເສດ** | 10006, 10007, 10041 | ກວດ request |
| **ເຕັກນິກ** | 10011 | ຕິດຕໍ່ support |

---

## ແຫຼ່ງອ້າງອີງ Constants

RetCode constants ທັງໝົດກຳນົດໃນ `package/MetaRpcMT5/helpers/errors.py`:

```python
# Codes ທີ່ສຳເລັດ
TRADE_RETCODE_SUCCESS = 0           # ສຳເລັດ (ທົ່ວໄປ ບໍ່ຄ່ອຍໃຊ້ - ແນະນຳ DONE)
TRADE_RETCODE_DONE = 10009          # Request ສຳເລັດແລ້ວ
TRADE_RETCODE_DONE_PARTIAL = 10010  # Request ສຳເລັດພຽງບາງສ່ວນ
TRADE_RETCODE_PLACED = 10008        # ສົ່ງ order ແລ້ວ (pending order ເລີ່ມໃຊ້ງານ)

# codes ຂອງ requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (ລາຄາປ່ຽນ ຕ້ອງລອງໃໝ່)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prices changed (same as requote)

# Codes ຂອງ request ທີ່ຖືກປະຕິເສດ
TRADE_RETCODE_REJECT = 10006        # Server ປະຕິເສດ request
TRADE_RETCODE_CANCEL = 10007        # ຜູ້ຄ້າຍົກເລີກ request
TRADE_RETCODE_INVALID_REQUEST = 10013       # Request ບໍ່ຖືກຕ້ອງ
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volume ໃນ request ບໍ່ຖືກຕ້ອງ
TRADE_RETCODE_INVALID_PRICE = 10015         # ລາຄາໃນ request ບໍ່ຖືກຕ້ອງ
TRADE_RETCODE_INVALID_STOPS = 10016         # Stops ບໍ່ຖືກຕ້ອງ (SL/TP ໃກ້ລາຄາເກີນໄປ)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # ວັນໝົດອາຍຸ order ບໍ່ຖືກຕ້ອງ
TRADE_RETCODE_INVALID_FILL = 10030          # Order filling type ບໍ່ຖືກຕ້ອງ
TRADE_RETCODE_INVALID_ORDER = 10035         # Order type ບໍ່ຖືກຕ້ອງ ຫຼື ຖືກຫ້າມ
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volume ສຳລັບປິດບໍ່ຖືກຕ້ອງ

# Alias ສຳລັບໃຊ້ກັບຮຸ່ນເກົ່າ
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Codes ຂອງຂໍ້ຈຳກັດການຄ້າ
TRADE_RETCODE_TRADE_DISABLED = 10017    # ປິດການຄ້າໄວ້
TRADE_RETCODE_MARKET_CLOSED = 10018     # ຕະຫຼາດປິດ
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading disabled by server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading disabled by client terminal
TRADE_RETCODE_ONLY_REAL = 10032         # ອະນຸຍາດໃຫ້ດຳເນີນການສະເພາະໃນ live accounts
TRADE_RETCODE_LONG_ONLY = 10042         # ອະນຸຍາດສະເພາະ long positions
TRADE_RETCODE_SHORT_ONLY = 10043        # ອະນຸຍາດສະເພາະ short positions
TRADE_RETCODE_CLOSE_ONLY = 10044        # ອະນຸຍາດສະເພາະການປິດ position
TRADE_RETCODE_FIFO_CLOSE = 10045        # ປິດ position ໄດ້ຕາມກົດ FIFO ເທົ່ານັ້ນ
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # ຫ້າມ positions ຄົນລະທິດ (ປິດ hedging)

# Codes ຂອງ Resource Limits
TRADE_RETCODE_NO_MONEY = 10019          # ເງິນໃນບັນຊີບໍ່ພໍ (margin ບໍ່ພໍ)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # ຈຳນວນ pending orders ຮອດຂີດຈຳກັດແລ້ວ
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume ຂອງ orders ແລະ positions ຮອດຂີດຈຳກັດແລ້ວ
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # ຈຳນວນ positions ທີ່ເປີດຮອດຂີດຈຳກັດແລ້ວ

# Codes ຂອງບັນຫາທາງເຕັກນິກ
TRADE_RETCODE_ERROR = 10011             # Error ໃນການປະມວນຜົນ request
TRADE_RETCODE_TIMEOUT = 10012           # Request ຖືກຍົກເລີກເພາະ timeout
TRADE_RETCODE_NO_QUOTES = 10021         # ບໍ່ມີ quotes ເພື່ອປະມວນຜົນ request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Too frequent requests
TRADE_RETCODE_LOCKED = 10028            # Request ຖືກລັອກໄວ້ເພື່ອປະມວນຜົນ
TRADE_RETCODE_FROZEN = 10029            # Order ຫຼື position ຖືກ freeze
TRADE_RETCODE_NO_CONNECTION = 10031     # ບໍ່ມີ connection ກັບ trade server

# aliases ສຳລັບຮອງຮັບລຸ້ນເກົ່າ
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Codes ຂອງ State Management
TRADE_RETCODE_ORDER_CHANGED = 10023     # State ຂອງ order ປ່ຽນໃນລະຫວ່າງ request
TRADE_RETCODE_NO_CHANGES = 10025        # ບໍ່ມີການປ່ຽນແປງໃນ request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position ທີ່ມີ ID ນີ້ຖືກປິດແລ້ວ
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # A close order already exists for position
TRADE_RETCODE_REJECT_CANCEL = 10041     # ການເປີດໃຊ້ pending order ຖືກປະຕິເສດ ແລະ ຍົກເລີກ
```


## ບໍ່ຮູ້ຜົນ trade ເມື່ອ transport ລົ້ມເຫຼວ

Trade call ເຊັ່ນ `order_send`, `order_modify`, `order_close` ອາດລົ້ມເຫຼວໃນຊັ້ນ **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` ຫຼື `INTERNAL`) **ຫຼັງຈາກ request ອາດໄປຮອດ terminal ແລ້ວ**. ການສົ່ງຊ້ຳອາດສ້າງ trade **ຊ້ຳກັນ**. SDK ຈຶ່ງບໍ່ retry ອັດຕະໂນມັດ ແຕ່ສົ່ງ `TradeOutcomeUnknownError`. Calls ແບບ read-only ຍັງ retry/reconnect ໄດ້ອັດຕະໂນມັດ.

`TradeOutcomeUnknownError` ເປັນທັງ `ApiError` (ມີ `error_code` ເປັນ `"TRADE_OUTCOME_UNKNOWN"`) ແລະ `grpc.aio.AioRpcError`. `code()` / `details()` ມີ transport status ເດີມ ຈຶ່ງຈັບໄດ້ທັງ `except ApiError` ແລະ `except grpc.RpcError`. Attribute `operation` ບອກຊື່ call ທີ່ລົ້ມເຫຼວ.

**ຢ່າສົ່ງຊ້ຳທັນທີ.** Order ອາດດຳເນີນການແລ້ວ ຫຼື ຍັງບໍ່ດຳເນີນ. ໃຫ້ກວດ state ຈິງຜ່ານ `order_history`, `opened_orders` ກ່ອນ ແລະ ສົ່ງຊ້ຳສະເພາະເມື່ອຢືນຢັນວ່າ trade ບໍ່ສຳເລັດ.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport ລົ້ມເຫຼວຫຼັງຈາກ request ອາດໄປຮອດ terminal ແລ້ວ - ຫ້າມສົ່ງຊ້ຳ.
    # ກວດທຽບກັບ order_history / opened_orders ກ່ອນລອງໃໝ່.
    print(f"ບໍ່ຮູ້ຜົນການດຳເນີນງານ {e.operation}: {e.code()} {e.details()}")
```
