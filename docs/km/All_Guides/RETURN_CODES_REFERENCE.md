# ឯកសារយោងកូដត្រឡប់ MT5 (RetCode) — Python

## 🛡️ RetCode គឺជាអ្វី?

**RetCode** (Return Code) គឺជាកូដស្ថានភាពដែល terminal MT5 ត្រឡប់បន្ទាប់ពីប្រតិបត្តិការជួញ។ កូដប្រាប់ថាជោគជ័យ ឬហេតុផលដែលបរាជ័យ។

RetCode **លេចតែក្នុងវិធីជួញ** ព្រោះមានតែប្រតិបត្តិការជួញដែលឆ្លងកាត់ broker ហើយអាចត្រូវបានបដិសេធ (margin មិនគ្រប់, តម្លៃមិនត្រឹមត្រូវ, ទីផ្សារបិទ ។ល។)។

### ឧទាហរណ៍រហ័ស៖ ដោះស្រាយ RetCode ត្រឹមត្រូវ

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Place order
result = await service.place_order(request)

# ✅ ALWAYS check returned_code explicitly
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade successful! Order #{result.order}")
else:
    print(f"✗ Trade failed: {get_retcode_message(result.returned_code)}")
    # Example: "Insufficient funds" (10019) or "Market closed" (10018)
```

**ចំណុចសំខាន់៖** គ្មាន exception មានន័យថា API ដំណើរការ ប៉ុន្តែ **ត្រូវពិនិត្យ RetCode** ដើម្បីដឹងថា **ពាណិជ្ជកម្មជោគជ័យ**។

---

## ប្រភព RetCode

RetCode គឺជា **កូដ MQL5 ស្តង់ដារ** ដែលកំណត់ក្នុងឯកសារផ្លូវការ MetaQuotes៖

**ឯកសារ MQL5**៖ [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

កូដទាំងនេះ៖

- **ដូចគ្នាគ្រប់ភាសា** (C#, Python, Java, Node.js, Go, PHP)
- **ដូចគ្នាជាមួយ terminal MT5** — ត្រឡប់ផ្ទាល់ពីម៉ាស៊ីនមេជួញ
- **កំណត់ក្នុង protobuf** — ត្រឡប់ជាវាល `uint32` ឈ្មោះ `returned_code` ក្នុងរចនាសម្ព័ន្ធលទ្ធផលជួញ
- **មានជាថេរ Python** — កំណត់ក្នុង `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 RetCode ប្រើនៅណាក្នុង API?

RetCode ត្រឡប់ក្នុង **ប្រតិបត្តិការជួញទាំងអស់** ដែលកែទីតាំង ឬពាក្យបញ្ជា៖

### 1. OrderSend (បើកពាក្យបញ្ជា)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Using Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order opened: #{ticket}")
except ApiError as e:
    # Check if it's a trade error with RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Description: {e.mql_error_trade_description()}")

# Using Service API (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order opened! Ticket: {result.order}")
else:
    print(f"[X] Order failed: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (កែ SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Using Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modified successfully")
except ApiError as e:
    print(f"[X] Modification failed: {e.mql_error_trade_description()}")

# Using Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modified successfully")
else:
    print(f"[X] Modification failed: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (បិទទីតាំង)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Using Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Position closed")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed")
    else:
        print(f"[X] Close failed: {e}")

# Using Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position closed")
```

---

## 👁️ ហេតុអ្វី RetCode មានតែក្នុងវិធីជួញ?

**វិធីព័ត៌មាន** (យកតម្លៃ, និមិត្តសញ្ញា, សមតុល្យ) **មិនត្រឡប់ RetCode** ព្រោះ៖

- ពួកវាមិនឆ្លងកាត់ broker
- ពួកវាមិនអាច «បដិសេធ» — ទិន្នន័យមាន ឬមានកំហុស gRPC
- ពួកវាធ្វើការជាមួយទិន្នន័យក្នុង terminal

**វិធីជួញ** ត្រឡប់ RetCode ព្រោះ៖

- សំណើផ្ញើទៅ broker តាមម៉ាស៊ីនមេជួញ
- broker ពិនិត្យ៖ margin, ច្បាប់និមិត្តសញ្ញា, ម៉ោងជួញ, ដែនកំណត់
- broker អាចបដិសេធសំណើដោយហេតុផលរាប់សិប
- ហេតុផលនីមួយៗមានកូដផ្ទាល់ខ្លួន

---

## បញ្ជី RetCode ពេញ

### កូដជោគជ័យ

| កូដ | ថេរ Python | ការពិពណ៌នា | ពេលណាត្រឡប់ |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **សំណើបញ្ចប់ដោយជោគជ័យ** | ពាក្យបញ្ជាទីផ្សារបើក/បិទ |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **ប្រតិបត្តិមួយផ្នែក** | បរិមាណបានប្រតិបត្តិតែមួយផ្នែក |
| **10008** | `TRADE_RETCODE_PLACED` | **ពាក្យបញ្ជារង់ចាំបានដាក់** | ពាក្យបញ្ជា Limit/Stop បានដាក់ |

### កូដ requote (គួរព្យាយាមម្ដងទៀត)

| កូដ | ថេរ Python | ការពិពណ៌នា | សកម្មភាព |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | តម្លៃប្តូរ សូមផ្ញើសំណើម្ដងទៀត |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **តម្លៃបានប្តូរ** | ស្រដៀង requote សូមព្យាយាមម្ដងទៀត |

**អនុគមន៍ជំនួយ៖**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Retry with updated price
    pass
```

### ⚠️ កំហុសផ្ទៀងផ្ទាត់សំណើ

| កូដ | ថេរ Python | ការពិពណ៌នា | មូលហេតុញឹកញាប់ |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **សំណើមិនត្រឹមត្រូវ** | ប៉ារ៉ាម៉ែត្រខុស |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **បរិមាណមិនត្រឹមត្រូវ** | បរិមាណ < MinVolume ឬ > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **តម្លៃមិនត្រឹមត្រូវ** | តម្លៃមិនត្រូវច្បាប់និមិត្តសញ្ញា |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **stop មិនត្រឹមត្រូវ** | SL/TP ជិតតម្លៃពេក (ពិនិត្យ StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **ពេលផុតកំណត់មិនត្រឹមត្រូវ** | ពេលផុតកំណត់ខុស |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **ប្រភេទបំពេញពាក្យបញ្ជាមិនត្រឹមត្រូវ** | ប្រភេទ fill មិនអនុញ្ញាត |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **ប្រភេទពាក្យបញ្ជាមិនត្រឹមត្រូវ** | ប្រភេទពាក្យបញ្ជាហាមសម្រាប់និមិត្តសញ្ញា |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **បរិមាណបិទមិនត្រឹមត្រូវ** | បរិមាណបិទលើសបរិមាណទីតាំង |

### 🚫 ការរឹតត្បិតជួញ

| កូដ | ថេរ Python | ការពិពណ៌នា | ហេតុផល |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **ការជួញត្រូវបានបិទ** | ការជួញត្រូវបានបិទសម្រាប់និមិត្តសញ្ញា |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **ទីផ្សារបិទ** | ក្រៅម៉ោងជួញ |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **ជួញស្វ័យប្រវត្តិត្រូវបានបិទដោយម៉ាស៊ីនមេ** | ម៉ាស៊ីនមេបិទ auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **ជួញស្វ័យប្រវត្តិត្រូវបានបិទដោយ client** | terminal បិទ auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **តែគណនីពិត** | សកម្មភាពមិនមានលើ demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **អនុញ្ញាតតែទីតាំង long** | ទីតាំង short ត្រូវបានហាម |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **អនុញ្ញាតតែទីតាំង short** | ទីតាំង long ត្រូវបានហាម |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **អនុញ្ញាតតែការបិទទីតាំង** | ការបើកទីតាំងថ្មីត្រូវបានហាម |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **បិទទីតាំងតាមច្បាប់ FIFO តែប៉ុណ្ណោះ** | ច្បាប់ FIFO ត្រូវបានអនុវត្ត |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **ទីតាំងផ្ទុយគ្នាត្រូវបានហាម** | hedging ត្រូវបានបិទ |

### 💰 ដែនកំណត់ធនធាន

| កូដ | ថេរ Python | ការពិពណ៌នា | ដំណោះស្រាយ |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **លុយមិនគ្រប់** | ពិនិត្យ free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **ដែនកំណត់ពាក្យបញ្ជារង់ចាំ** | បិទពាក្យបញ្ជារង់ចាំខ្លះ |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **ដែនកំណត់បរិមាណ** | បន្ថយបរិមាណទីតាំង |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **ដែនកំណត់ទីតាំង** | បិទទីតាំងខ្លះ |

### 🔄 បញ្ហាបច្ចេកទេស (អាចព្យាយាមម្ដងទៀត)

| កូដ | ថេរ Python | ការពិពណ៌នា | អាចព្យាយាមម្ដងទៀត |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **កំហុសដំណើរការ** | ទេ |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **សំណើអស់ពេល** | បាន |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **គ្មាន quote** | បាន |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **កំណត់អត្រា** | បាន (រង់ចាំសិន) |
| **10028** | `TRADE_RETCODE_LOCKED` | **សំណើត្រូវបានចាក់សោខណៈដំណើរការ** | បាន |
| **10029** | `TRADE_RETCODE_FROZEN` | **ពាក្យបញ្ជា ឬទីតាំងត្រូវបានបង្កក** | បាន |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **គ្មានការតភ្ជាប់** | បាន |

**អនុគមន៍ជំនួយ៖**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Safe to retry with exponential backoff
    await asyncio.sleep(2)
    # Retry operation...
```

### ការគ្រប់គ្រងស្ថានភាព

| កូដ | ថេរ Python | ការពិពណ៌នា | អត្ថន័យ |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **ស្ថានភាពពាក្យបញ្ជាបានប្តូរ** | ពាក្យបញ្ជាត្រូវបានកែ/បិទរួច |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **គ្មានការផ្លាស់ប្តូរ** | ប៉ារ៉ាម៉ែត្រថ្មី = ប៉ារ៉ាម៉ែត្របច្ចុប្បន្ន |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **ទីតាំងបានបិទ** | ទីតាំងមិនមាន |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **មានពាក្យបញ្ជាបិទរួច** | បិទលើសបរិមាណទីតាំងមិនបាន |

### ❌ កូដបដិសេធ

| កូដ | ថេរ Python | ការពិពណ៌នា | ហេតុផល |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **សំណើត្រូវបានបដិសេធ** | broker បដិសេធ |
| **10007** | `TRADE_RETCODE_CANCEL` | **សំណើត្រូវបានបោះបង់** | អ្នកជួញបោះបង់ |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **ការធ្វើឱ្យពាក្យបញ្ជារង់ចាំសកម្មត្រូវបានបដិសេធ** | ការធ្វើឱ្យសកម្មត្រូវបានបដិសេធ ហើយបោះបង់ |

---

## អ្នកដោះស្រាយកំហុសកណ្តាល (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 មានម៉ូឌុលដោះស្រាយកំហុសកណ្តាល** ដែលធ្វើឱ្យការធ្វើការជាមួយ RetCode ងាយ។

ជំនួសឱ្យការពិនិត្យកូដដោយដៃ និងសរសេរសារកំហុសផ្ទាល់ខ្លួន អ្នកអាចប្រើអនុគមន៍ជំនួយក្នុង `package/MetaRpcMT5/helpers/errors.py`៖

### មានអ្វីខាងក្នុង

ម៉ូឌុលមាន៖

- **ថេរ RetCode ទាំងអស់** (ឧ. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **អនុគមន៍ជំនួយ** ដើម្បីពិនិត្យកូដត្រឡប់ (`is_retcode_success`, `is_retcode_requote` ។ល។)

- **សារកំហុសអានបាន** សម្រាប់ RetCode ទាំងអស់

- **តក្កដោះស្រាយកំហុសរួច** សម្រាប់ស្ថានភាពញឹកញាប់

### ហេតុអ្វីគួរប្រើ

✅ **គ្មានលេខគ្មានឈ្មោះ** — ប្រើថេរមានឈ្មោះ ជំនួស `10009`, `10019`

✅ **ការពិពណ៌នាកំហុសស្វ័យប្រវត្តិ** — យកសារអានបានសម្រាប់ RetCode ណាមួយ

✅ **ចំណាត់ជាក្រុមបានងាយ** — ស្គាល់ requote និងកំហុសដែលអាចព្យាយាមម្ដងទៀតបានងាយ

✅ **ការដោះស្រាយកំហុសដូចគ្នា** — ប្រើតក្កតែមួយពេញគម្រោង

### ពេលណាគួរពិនិត្យ RetCode ដោយផ្ទាល់

**សំខាន់៖** អ្នក **ត្រូវពិនិត្យ** `returned_code` ដោយផ្ទាល់ បន្ទាប់ពីប្រតិបត្តិការជួញនីមួយៗ៖

```python
# ❌ WRONG - Only catching exceptions is NOT enough!
try:
    result = await service.place_order(request)
    print(f"Order placed: {result.order}")  # ← This doesn't mean success!
except ApiError as e:
    print(f"Error: {e}")

# ✅ CORRECT - Always check returned_code
try:
    result = await service.place_order(request)

    # MUST check RetCode explicitly
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order placed: {result.order}")
    else:
        print(f"✗ Order failed: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API Error: {e}")
```

**ហេតុអ្វី?** ព្រោះ៖

- គ្មាន exception មានន័យថា **ការហៅ API ជោគជ័យ** (តភ្ជាប់បាន, terminal ឆ្លើយ)

- ប៉ុន្តែវា **មិនមានន័យថាពាណិជ្ជកម្មជោគជ័យ** (broker អាចបដិសេធ)

- អ្នកត្រូវពិនិត្យ `returned_code` ដើម្បីដឹង **លទ្ធផលជួញពិត**

---

## អនុគមន៍ជំនួយ Python

ម៉ូឌុល `package/MetaRpcMT5/helpers/errors.py` ផ្តល់អនុគមន៍ជំនួយសម្រាប់ធ្វើការជាមួយ RetCode៖

### is_retcode_success()

ពិនិត្យថា RetCode បង្ហាញការប្រតិបត្តិជួញជោគជ័យ។

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Usage
if is_retcode_success(result.returned_code):
    print("Trade successful!")

# Returns True only for retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

ពិនិត្យថា RetCode បង្ហាញតម្លៃប្តូរ (requote) — ព្យាយាមម្ដងទៀតភ្លាមបានសុវត្ថិភាព។

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Usage
if is_retcode_requote(result.returned_code):
    print("Price changed, retrying...")
    # Retry with updated price

# Returns True for 10004 or 10020
```

### is_retcode_retryable()

ពិនិត្យថា RetCode បង្ហាញកំហុសបណ្តោះអាសន្ន — ព្យាយាមម្ដងទៀតដោយរង់ចាំបានសុវត្ថិភាព។

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Usage
if is_retcode_retryable(result.returned_code):
    # These errors are temporary, retry with delay
    await asyncio.sleep(2)
    # Retry operation

# Returns True for: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

ត្រឡប់ការពិពណ៌នាអានបានសម្រាប់ RetCode ណាមួយ។

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Usage
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Returns human-readable description for any RetCode
```

### check_retcode()

បោះពុម្ពសាររៀបចំរួចជាមួយគន្លឹះ ហើយត្រឡប់ `True` បើជោគជ័យ។

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Usage
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Prints formatted message and helpful hints for common errors
```

---

## ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ដាក់ពាក្យបញ្ជាមូលដ្ឋាន ហើយពិនិត្យ RetCode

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
    # Create MT5Account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Connect to MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Create service and sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Place buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Check RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order opened successfully!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Price: {result.price:.5f}")
        else:
            print(f"[X] Order failed!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Description: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### ឧទាហរណ៍ 2៖ ដោះស្រាយកំហុសញឹកញាប់ (if/elif)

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
    print(f"[OK] Order #{ticket} opened")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Insufficient funds!")
        print("   Solution: Reduce volume or add margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Market closed")
        print("   Solution: Try during trading hours")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP too close to market price")
        print("   Solution: Increase distance (check StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Invalid volume")
        # Get symbol limits
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Price changed, retrying...")
        await asyncio.sleep(0.1)
        # Retry order

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### ឧទាហរណ៍ 3៖ តក្កព្យាយាមម្ដងទៀតសម្រាប់កំហុសបណ្តោះអាសន្ន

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
    """Place order with automatic retry logic."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Success
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - retry immediately
            if is_retcode_requote(retcode):
                print(f"Requote on attempt {attempt}, retrying...")
                await asyncio.sleep(0.1)
                continue

            # Retryable error - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Temporary error on attempt {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent error - stop retrying
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Other error (network, etc.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Usage
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order placed: #{ticket}")
except Exception as e:
    print(f"Failed to place order: {e}")
```

### ឧទាហរណ៍ 4៖ ប្រើ check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode prints formatted message and returns True on success
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Output on success:
#   [OK] Order placement successful (RetCode: 10009)

# Output on failure (e.g., market closed):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### ឧទាហរណ៍ 5៖ កែ SL/TP ជាមួយការផ្ទៀងផ្ទាត់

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
    print("[OK] SL/TP updated successfully")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] New SL/TP same as current - no action taken")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed by SL/TP or manually")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Invalid SL/TP distance")
        # Get symbol stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimum distance: {symbol_info.spread} points")

    else:
        print(f"[X] Modification failed: {get_retcode_message(retcode)}")
```

---

## ទម្លាប់ល្អ

### គួរធ្វើ៖

1. **ពិនិត្យ returned_code ជានិច្ច** បន្ទាប់ពីប្រតិបត្តិការជួញ
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Success
       pass
   ```

2. **ប្រើអនុគមន៍ជំនួយ** ដើម្បីឱ្យកូដស្អាត
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **ព្យាយាម requote ម្ដងទៀត** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Retry with updated price
       pass
   ```

4. **ពិនិត្យ margin មុនជួញ** ដើម្បីជៀស 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Insufficient margin!")
   ```

### ❌ កុំធ្វើ៖

1. **កុំមិនអើពើ returned_code** — ចាប់តែ exception មិនគ្រប់
   ```python
   # ❌ WRONG - Dangerous! This looks like success but trade might have failed!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← NO! This might be 0 if trade failed
       # Missing RetCode check = silent failures!
   except ApiError:
       pass

   # ✅ CORRECT - Always check returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Now we KNOW trade succeeded
           print(f"Order: {result.order}")
       else:
           # Trade failed - handle the error
           print(f"Failed: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Handle API/connection error
       print(f"API Error: {e}")
   ```

2. **កុំប្រើលេខគ្មានឈ្មោះ** — ប្រើថេរ
   ```python
   # WRONG:
   if retcode == 10009: ...

   # CORRECT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **កុំព្យាយាមម្ដងទៀតកំហុសអចិន្ត្រៃយ៍** (margin មិនគ្រប់, ទីផ្សារបិទ)
   ```python
   # Use is_retcode_retryable() to check
   if is_retcode_retryable(retcode):
       # Safe to retry
       pass
   ```

4. **កុំសន្មតថាគ្មាន exception = ជោគជ័យ**
   ```python
   # Need to check both exception AND RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Handle error
       pass
   ```

---

## ℹ️ តារាងយោងរហ័ស

| ប្រភេទ | RetCode | សកម្មភាព |
|----------|----------|--------|
| **ជោគជ័យ** | 10008, 10009, 10010 | បន្តធម្មតា |
| **Requote** | 10004, 10020 | ព្យាយាមម្ដងទៀតភ្លាម |
| **បណ្តោះអាសន្ន** | 10012, 10021, 10024, 10028, 10029, 10031 | ព្យាយាមម្ដងទៀតដោយរង់ចាំ |
| **ការផ្ទៀងផ្ទាត់** | 10013-10016, 10022, 10030, 10035, 10038 | កែប៉ារ៉ាម៉ែត្រ |
| **ការរឹតត្បិត** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | ពិនិត្យលក្ខខណ្ឌជួញ |
| **ដែនកំណត់** | 10019, 10033, 10034, 10040 | បន្ថយបរិមាណ/ទីតាំង |
| **ស្ថានភាព** | 10023, 10025, 10036, 10039 | ពិនិត្យស្ថានភាពបច្ចុប្បន្ន |
| **ការបដិសេធ** | 10006, 10007, 10041 | ពិនិត្យសំណើ |
| **បច្ចេកទេស** | 10011 | ទាក់ទងជំនួយ |

---

## ឯកសារយោងថេរ

ថេរ RetCode ទាំងអស់កំណត់ក្នុង `package/MetaRpcMT5/helpers/errors.py`៖

```python
# Success codes
TRADE_RETCODE_SUCCESS = 0           # Success (generic, rarely used - prefer DONE)
TRADE_RETCODE_DONE = 10009          # Request completed successfully
TRADE_RETCODE_DONE_PARTIAL = 10010  # Only part of the request was completed
TRADE_RETCODE_PLACED = 10008        # Order placed (pending order activated)

# Requote codes
TRADE_RETCODE_REQUOTE = 10004       # Requote (price changed, need to retry)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prices changed (same as requote)

# Request rejection codes
TRADE_RETCODE_REJECT = 10006        # Request rejected by server
TRADE_RETCODE_CANCEL = 10007        # Request canceled by trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Invalid request
TRADE_RETCODE_INVALID_VOLUME = 10014        # Invalid volume in the request
TRADE_RETCODE_INVALID_PRICE = 10015         # Invalid price in the request
TRADE_RETCODE_INVALID_STOPS = 10016         # Invalid stops (SL/TP too close to price)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Invalid order expiration date
TRADE_RETCODE_INVALID_FILL = 10030          # Invalid order filling type
TRADE_RETCODE_INVALID_ORDER = 10035         # Incorrect or prohibited order type
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Invalid close volume

# Backward compatibility alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Trading restriction codes
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading is disabled
TRADE_RETCODE_MARKET_CLOSED = 10018     # Market is closed
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading disabled by server
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading disabled by client terminal
TRADE_RETCODE_ONLY_REAL = 10032         # Operation is allowed only for live accounts
TRADE_RETCODE_LONG_ONLY = 10042         # Only long positions allowed
TRADE_RETCODE_SHORT_ONLY = 10043        # Only short positions allowed
TRADE_RETCODE_CLOSE_ONLY = 10044        # Only position close operations allowed
TRADE_RETCODE_FIFO_CLOSE = 10045        # Position close only by FIFO rule
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Opposite positions prohibited (hedging disabled)

# Resource limit codes
TRADE_RETCODE_NO_MONEY = 10019          # Not enough money (insufficient margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Number of pending orders reached the limit
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume of orders and positions reached the limit
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Number of open positions reached the limit

# Technical issue codes
TRADE_RETCODE_ERROR = 10011             # Request processing error
TRADE_RETCODE_TIMEOUT = 10012           # Request canceled by timeout
TRADE_RETCODE_NO_QUOTES = 10021         # No quotes to process the request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Too frequent requests
TRADE_RETCODE_LOCKED = 10028            # Request locked for processing
TRADE_RETCODE_FROZEN = 10029            # Order or position frozen
TRADE_RETCODE_NO_CONNECTION = 10031     # No connection with the trade server

# Backward compatibility aliases
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# State management codes
TRADE_RETCODE_ORDER_CHANGED = 10023     # Order state changed during request
TRADE_RETCODE_NO_CHANGES = 10025        # No changes in request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position with specified ID already closed
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # A close order already exists for position
TRADE_RETCODE_REJECT_CANCEL = 10041     # Pending order activation rejected and canceled
```


## លទ្ធផលជួញមិនដឹង (ការបរាជ័យផ្លូវដឹកជញ្ជូន)

ការហៅជួញ — `order_send`, `order_modify`, `order_close` — អាចបរាជ័យនៅកម្រិត **ផ្លូវដឹកជញ្ជូន** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` ឬ `INTERNAL`) **បន្ទាប់ពីសំណើអាចទៅដល់ terminal រួច**។ ការផ្ញើម្ដងទៀតអាចបើកពាណិជ្ជកម្ម **ស្ទួន** ដូច្នេះ SDK **មិន** ព្យាយាមម្ដងទៀតដោយស្វ័យប្រវត្តិ — វាបោះ `TradeOutcomeUnknownError` ជំនួស។ ការហៅមិនមែនជួញ (អានតែប៉ុណ្ណោះ) នៅតែព្យាយាមម្ដងទៀត និងភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ។

`TradeOutcomeUnknownError` គឺជា `ApiError` ក្នុងពេលតែមួយ (`error_code` របស់វាគឺ `"TRADE_OUTCOME_UNKNOWN"`) និង `grpc.aio.AioRpcError` ដែល `code()` / `details()` ផ្ទុកស្ថានភាពផ្លូវដឹកជញ្ជូនដើម ដូច្នេះទាំង `except ApiError` និង `except grpc.RpcError` ចាប់វាបាន។ គុណលក្ខណៈ `operation` ប្រាប់ឈ្មោះការហៅដែលបរាជ័យ។

**កុំផ្ញើម្ដងទៀតដោយងងឹតងងល់។** ពាក្យបញ្ជាអាចបានប្រតិបត្តិ ឬមិនបាន។ ផ្គូផ្គងជាមួយស្ថានភាពពិតសិន (`order_history`, `opened_orders`) ហើយផ្ញើម្ដងទៀតតែនៅពេលអ្នកប្រាកដថាពាណិជ្ជកម្មមិនបានឆ្លង។

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport failed AFTER the request may have reached the terminal - do NOT resend.
    # Reconcile with order_history / opened_orders before any retry.
    print(f"Unknown outcome for {e.operation}: {e.code()} {e.details()}")
```
