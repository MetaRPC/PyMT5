# MT5 Return Codes (RetCodes) حوالہ — Python

## 🛡️ RetCode کیا ہے؟

**RetCode** (Return Code) وہ status code ہے جو MT5 ٹرمینل trading operation کے بعد لوٹاتا ہے۔ code کامیابی یا ناکامی کی وجہ بتاتا ہے۔

RetCodes **صرف trading methods** میں آتے ہیں کیونکہ صرف trading operations بروکر سے گزرتی ہیں اور مختلف وجوہ سے reject ہو سکتی ہیں (margin ناکافی، invalid price، market بند، وغیرہ)۔

### فوری مثال: RetCode کا صحیح handle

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

**اہم نکتہ:** exception نہیں = API نے کام کیا، مگر **trade کامیاب ہوا یا نہیں** جاننے کے لیے **RetCode چیک** کریں۔

---

## RetCode کا ماخذ

RetCodes **standard MQL5 codes** ہیں، MetaQuotes کی سرکاری documentation میں:

**MQL5 Documentation**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

یہ codes:

- **تمام languages میں یکساں** (C#, Python, Java, Node.js, Go, PHP)
- **MT5 ٹرمینل کے ساتھ یکساں** — trading server سے براہِ راست
- **protobuf میں defined** — trading result structures میں `uint32` فیلڈ `returned_code`
- **Python constants** — `package/MetaRpcMT5/helpers/errors.py` میں

---

## 📥 API میں RetCode کہاں؟

RetCode **ہر trading operation** میں جو positions یا orders بدلتے ہیں:

### 1. OrderSend (orders کھولنا)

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

### 2. OrderModify (SL/TP تبدیل)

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

### 3. PositionClose (positions بند)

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

## 👁️ RetCode صرف trading methods میں کیوں؟

**Informational methods** (قیمتیں، symbols، balance) **RetCode نہیں لوٹاتے** کیونکہ:

- بروکر سے نہیں گزرتے
- «reject» نہیں ہوتے — یا ڈیٹا ہے یا gRPC error
- local terminal data پر کام

**Trading methods** RetCode اس لیے:

- درخواست trading server کے ذریعے بروکر کو
- بروکر validate: margin، symbol rules، اوقات، limits
- دروجہات سے reject
- ہر وجہ کا اپنا code

---

## مکمل RetCode فہرست

### کامیابی کے codes

| Code | Python Constant | تفصیل | کب لوٹتا ہے |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **درخواست کامیاب** | Market order کھلا/بند |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **جزوی execution** | volume کا حصہ execute |
| **10008** | `TRADE_RETCODE_PLACED` | **Pending order لگا** | Limit/Stop order placed |

### Requote codes (دوبارہ کوشش تجویز)

| Code | Python Constant | تفصیل | عمل |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | قیمت بدلی، دوبارہ request |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **قیمت بدلی** | requote جیسا، دوبارہ کوشش |

**Helper function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Retry with updated price
    pass
```

### ⚠️ Request validation errors

| Code | Python Constant | تفصیل | عام وجہ |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Invalid request** | غلط parameters |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Invalid volume** | Volume < MinVolume یا > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Invalid price** | قیمت symbol rules سے نہ ملے |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Invalid stops** | SL/TP قیمت سے بہت قریب (StopLevel دیکھیں) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Invalid expiration** | expiration وقت غلط |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Invalid fill type** | fill type جائز نہیں |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Invalid order type** | symbol پر order type ممنوع |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Invalid close volume** | close volume position سے زیادہ |

### 🚫 Trading restrictions

| Code | Python Constant | تفصیل | وجہ |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading disabled** | symbol پر trading بند |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Market closed** | trading hours سے باہر |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Server نے autotrading بند** | server نے auto-trading off |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Client نے autotrading بند** | terminal نے auto-trading off |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **صرف real accounts** | ڈیمو پر یہ عمل نہیں |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **صرف long** | short ممنوع |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **صرف short** | long ممنوع |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **صرف close** | نئی positions ممنوع |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **صرف FIFO close** | FIFO rule |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **مخالف positions ممنوع** | hedging بند |

### 💰 Resource limits

| Code | Python Constant | تفصیل | حل |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Insufficient funds** | free margin چیک کریں |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Pending limit** | کچھ pending بند کریں |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volume limit** | volume کم کریں |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Positions limit** | کچھ positions بند کریں |

### 🔄 تکنیکی مسائل (dوبارہ کوشش)

| Code | Python Constant | تفصیل | دوبارہ کوشش |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Processing error** | نہیں |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout** | ہاں |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **No quotes** | ہاں |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Rate limit** | ہاں (تاخیر کے ساتھ) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Request locked** | ہاں |
| **10029** | `TRADE_RETCODE_FROZEN` | **Frozen** | ہاں |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **No connection** | ہاں |

**Helper function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Safe to retry with exponential backoff
    await asyncio.sleep(2)
    # Retry operation...
```

### State management

| Code | Python Constant | تفصیل | معنی |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Order state بدلی** | پہلے ہی modify/close |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **کوئی تبدیلی نہیں** | نئے = موجودہ parameters |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position بند** | position موجود نہیں |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Close order موجود** | position volume سے زیادہ close نہیں |

### ❌ Rejection codes

| Code | Python Constant | تفصیل | وجہ |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Request rejected** | بروکر نے reject |
| **10007** | `TRADE_RETCODE_CANCEL` | **Canceled** | ٹریڈر نے cancel |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Pending activation rejected** | activate reject اور cancel |

---

## مرکزی Error Handler (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 ایک centralized error handling module** دیتا ہے جو RetCodes آسان بناتا ہے۔

return codes خود چیک اور messages خود لکھنے کی بجائے `package/MetaRpcMT5/helpers/errors.py` کے built-in helpers استعمال کریں:

### اندر کیا ہے

ماڈیول میں:

- **تمام RetCode constants** (مثلاً `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Helper functions** return codes چیک (`is_retcode_success`, `is_retcode_requote`, وغیرہ)

- **Human-readable messages** ہر RetCode کے لیے

- **تیار error handling** عام scenarios

### کیوں استعمال کریں؟

✅ **magic numbers نہیں** — `10009`, `10019` کی بجائے named constants

✅ **خود error descriptions** — کسی بھی RetCode کا readable message

✅ **Smart categorization** — requotes، retryable errors، وغیرہ

✅ **یکساں handling** — پورے project میں ایک logic

### RetCode صریح چیک کب ضروری

**انتہائی ضروری:** ہر trading operation کے بعد `returned_code` **صریح چیک** کریں:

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

**کیوں؟** کیونکہ:

- exception نہیں = **API call کامیاب** (connection OK، terminal نے جواب دیا)

- لیکن **trade کامیاب** ضروری نہیں (بروکر reject کر سکتا ہے)

- **اصل trade نتیجہ** کے لیے `returned_code` چیک کریں

---

## Python مددگار functions

`package/MetaRpcMT5/helpers/errors.py` RetCodes کے لیے helpers دیتا ہے:

### is_retcode_success()

RetCode کامیاب trade execution بتاتا ہے یا نہیں۔

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Usage
if is_retcode_success(result.returned_code):
    print("Trade successful!")

# Returns True only for retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

RetCode قیمت کی تبدیلی (requote) بتاتا ہے — فوراً دوبارہ کوشش محفوظ۔

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Usage
if is_retcode_requote(result.returned_code):
    print("Price changed, retrying...")
    # Retry with updated price

# Returns True for 10004 or 10020
```

### is_retcode_retryable()

RetCode عارضی error بتاتا ہے — تاخیر کے ساتھ دوبارہ کوشش محفوظ۔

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

کسی بھی RetCode کا readable description۔

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Usage
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Returns human-readable description for any RetCode
```

### check_retcode()

formatted message اور hints print؛ کامیابی پر `True`۔

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Usage
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Prints formatted message and helpful hints for common errors
```

---

## استعمال کی مثالیں

### مثال 1: RetCode چیک کے ساتھ بنیادی order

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

### مثال 2: عام errors (if/elif)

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

### مثال 3: عارضی errors کے لیے retry logic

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

### مثال 4: check_retcode() استعمال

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

### مثال 5: validation کے ساتھ SL/TP modify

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

## بہترین طریقے

### کریں:

1. **Trading کے بعد ہمیشہ returned_code چیک کریں**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Success
       pass
   ```

2. **صاف code کے لیے helper functions**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Requotes دوبارہ کوشش** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Retry with updated price
       pass
   ```

4. **Trade سے پہلے margin چیک** — 10019 سے بچیں
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Insufficient margin!")
   ```

### ❌ نہ کریں:

1. **returned_code نظرانداز نہیں** — صرف exceptions کافی نہیں!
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

2. **magic numbers نہیں** — constants استعمال کریں
   ```python
   # WRONG:
   if retcode == 10009: ...

   # CORRECT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **مستقل errors دوبارہ نہ کریں** (margin ناکافی، market بند)
   ```python
   # Use is_retcode_retryable() to check
   if is_retcode_retryable(retcode):
       # Safe to retry
       pass
   ```

4. **exception نہیں = success فرض نہ کریں**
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

## ℹ️ Quick Reference Table

| زمرہ | RetCodes | عمل |
|----------|----------|--------|
| **Success** | 10008, 10009, 10010 | معمول جاری رکھیں |
| **Requote** | 10004, 10020 | فوراً دوبارہ کوشش |
| **Temporary** | 10012, 10021, 10024, 10028, 10029, 10031 | تاخیر کے ساتھ retry |
| **Validation** | 10013-10016, 10022, 10030, 10035, 10038 | parameters درست کریں |
| **Restrictions** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | trading conditions چیک |
| **Limits** | 10019, 10033, 10034, 10040 | volume/positions کم کریں |
| **State** | 10023, 10025, 10036, 10039 | موجودہ state چیک |
| **Rejection** | 10006, 10007, 10041 | request چیک |
| **Technical** | 10011 | support سے رابطہ |

---

## Constants حوالہ

تمام RetCode constants `package/MetaRpcMT5/helpers/errors.py` میں ہیں:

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


## نامعلوم trade نتیجہ (transport failure)

trade call — `order_send`, `order_modify`, `order_close` — **transport** سطح پر fail ہو سکتی ہے (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` یا `INTERNAL`) **جبکہ request ٹرمینل تک پہنچ چکی ہو**۔ دوبارہ بھیجنے سے **duplicate** trade لگ سکتی ہے، اس لیے SDK خود retry **نہیں** کرتا — `TradeOutcomeUnknownError` اٹھاتا ہے۔ non-trade (read-only) calls پھر بھی شفاف retry/reconnect ہوتے ہیں۔

`TradeOutcomeUnknownError` ایک ساتھ `ApiError` (`error_code` `"TRADE_OUTCOME_UNKNOWN"`) اور `grpc.aio.AioRpcError` ہے جس کے `code()` / `details()` اصل transport status رکھتے ہیں، اس لیے `except ApiError` اور `except grpc.RpcError` دونوں پکڑتے ہیں۔ `operation` attribute fail ہونے والی call کا نام۔

**اندھا resend نہیں۔** order execute ہو بھی سکتی ہے نہ بھی۔ پہلے حقیقی state سے ملائیں (`order_history`, `opened_orders`) اور صرف جب trade نہیں گی tabhi دوبارہ بھیجیں۔

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport failed AFTER the request may have reached the terminal - do NOT resend.
    # Reconcile with order_history / opened_orders before any retry.
    print(f"Unknown outcome for {e.operation}: {e.code()} {e.details()}")
```
