# Sanggunian sa Return Code ng MT5 (RetCode) — Python

## 🛡️ Ano ang RetCode?

**RetCode** (Return Code) ay status code na ibinabalik ng MT5 terminal pagkatapos mag-trade. Ipinapahiwatig nito kung tagumpay ang operasyon o kung bakit nabigo.

Lumalabas ang RetCode **sa mga trading method lang**, dahil trade operation lang ang dumadaan sa broker at maaaring ma-reject (kulang ang margin, maling presyo, sarado ang market, atbp.).

### Mabilis na halimbawa: tamang pag-handle ng RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Mag-place ng order
result = await service.place_order(request)

# ✅ LAGING suriin nang direkta ang returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade successful! Order #{result.order}")
else:
    print(f"✗ Trade failed: {get_retcode_message(result.returned_code)}")
    # Hal.: "Insufficient funds" (10019) o "Market closed" (10018)
```

**Punto:** Walang exception = gumagana ang API, pero **suriin pa rin ang RetCode** para malaman kung **tuloy ang trade**.

---

## Pinagmulan ng RetCode

**Pamantayang MQL5 code** ang RetCode, gaya ng nasa opisyal na dokumentasyon ng MetaQuotes:

**Dokumentasyon ng MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Ang mga code na ito:

- **Pareho sa lahat ng wika** (C#, Python, Java, Node.js, Go, PHP)
- **Pareho sa MT5 terminal** — direkta mula sa trading server
- **Naka-define sa protobuf** — `uint32` na field na `returned_code` sa trading result structure
- **May Python constant** — sa `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Saan ginagamit ang RetCode sa API?

Ibinabalik ang RetCode sa **lahat ng trading operation** na nagbabago ng position o order:

### 1. OrderSend (pagbubukas ng order)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Gamit ang Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order opened: #{ticket}")
except ApiError as e:
    # Trade error ba ito na may RetCode?
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Description: {e.mql_error_trade_description()}")

# Gamit ang Service API (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order opened! Ticket: {result.order}")
else:
    print(f"[X] Order failed: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (pagbabago ng SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Gamit ang Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modified successfully")
except ApiError as e:
    print(f"[X] Modification failed: {e.mql_error_trade_description()}")

# Gamit ang Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modified successfully")
else:
    print(f"[X] Modification failed: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (pagsasara ng position)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Gamit ang Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Position closed")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed")
    else:
        print(f"[X] Close failed: {e}")

# Gamit ang Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position closed")
```

---

## 👁️ Bakit sa trading method lang may RetCode?

**Hindi nagbabalik ng RetCode** ang **informational method** (presyo, symbol, balance) dahil:

- Hindi dumadaan sa broker
- Hindi sila “ma-reject” — may data o may gRPC error
- Local terminal data ang pinagkukunan

**May RetCode** ang trading method dahil:

- Papunta sa broker ang request via trading server
- Tinitingnan ng broker: margin, symbol rule, oras ng trade, limit
- Maaaring tanggihan ang request sa maraming dahilan
- May sariling code ang bawat dahilan

---

## Kumpletong listahan ng RetCode

### Tagumpay

| Code | Python constant | Paglalarawan | Kailan ibinabalik |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Matagumpay na natapos ang request** | Market order na bukas/sarado |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Bahagyang execution** | Bahagi lang ng volume ang na-fill |
| **10008** | `TRADE_RETCODE_PLACED` | **Nailagay ang pending order** | Limit/Stop order na nailagay |

### Requote (inirerekomenda ang retry)

| Code | Python constant | Paglalarawan | Gawin |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Nagbago ang presyo — subukan ulit |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Nagbago ang presyo** | Katulad ng requote — subukan ulit |

**Helper function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Subukan ulit gamit ang bagong presyo
    pass
```

### ⚠️ Error sa pag-validate ng request

| Code | Python constant | Paglalarawan | Karaniwang dahilan |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Invalid request** | Maling parameter |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Invalid volume** | Volume < MinVolume o > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Invalid price** | Presyo hindi tumutugma sa symbol rule |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Invalid stops** | Masyadong malapit ang SL/TP (tingnan ang StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Invalid expiration** | Mali ang expiration time |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Invalid order filling type** | Bawal ang fill type |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Invalid order type** | Bawal ang order type sa symbol |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Invalid close volume** | Lumampas ang close volume sa position |

### 🚫 Restriction sa trading

| Code | Python constant | Paglalarawan | Dahilan |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Naka-disable ang trading** | Naka-off ang trade sa symbol |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Sarado ang market** | Labas ng trading hours |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Pinatay ng server ang autotrading** | Na-disable ng server ang auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Pinatay ng client ang autotrading** | Na-disable ng terminal ang auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Real account lang** | Hindi available sa demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Long position lang** | Bawal ang short |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Short position lang** | Bawal ang long |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Pagsasara lang ng position** | Bawal magbukas ng bago |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **FIFO rule sa pagsasara** | Ipapatupad ang FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Bawal ang opposite position** | Naka-off ang hedging |

### 💰 Limit sa resource

| Code | Python constant | Paglalarawan | Solusyon |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Kulang ang pondo** | Tingnan ang free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limit ng pending order** | Isara ang ilang pending |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limit ng volume** | Bawasan ang volume |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limit ng position** | Isara ang ilang position |

### 🔄 Teknikal na isyu (puwedeng i-retry)

| Code | Python constant | Paglalarawan | Puwedeng i-retry |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Processing error** | Hindi |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Request timeout** | Oo |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Walang quote** | Oo |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Rate limiting** | Oo (may delay) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Naka-lock ang request** | Oo |
| **10029** | `TRADE_RETCODE_FROZEN` | **Naka-freeze ang order/position** | Oo |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Walang koneksyon** | Oo |

**Helper function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Ligtas i-retry na may exponential backoff
    await asyncio.sleep(2)
    # Ulitin ang operasyon...
```

### Pamamahala ng state

| Code | Python constant | Paglalarawan | Kahulugan |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Nagbago ang state ng order** | Na-modify o nasara na ang order |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Walang pagbabago** | Pareho ang bagong parameter sa kasalukuyan |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Sarado na ang position** | Wala nang position |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **May close order na** | Hindi maaaring isara nang higit sa volume ng position |

### ❌ Rejection code

| Code | Python constant | Paglalarawan | Dahilan |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Na-reject ang request** | Tinanggihan ng broker |
| **10007** | `TRADE_RETCODE_CANCEL` | **Na-cancel ang request** | Kinansela ng trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Na-reject ang activation ng pending** | Na-reject at na-cancel ang activation |

---

## Sentral na error handler (`package/MetaRpcMT5/helpers/errors.py`)

May **sentral na error-handling module** ang PyMT5 na nagpapadali sa trabaho sa RetCode.

Sa halip na manual na tingnan ang return code at magsulat ng sariling mensahe, gamitin ang built-in helper sa `package/MetaRpcMT5/helpers/errors.py`:

### Ano ang laman

Kasama sa module:

- **Lahat ng RetCode constant** (hal., `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Helper function** para suriin ang return code (`is_retcode_success`, `is_retcode_requote`, atbp.)

- **Madaling basahing mensahe ng error** para sa bawat RetCode

- **Handang error-handling logic** para sa karaniwang scenario

### Bakit gamitin?

✅ **Walang magic number** — named constant imbis na `10009`, `10019`

✅ **Auto na paglalarawan ng error** — human-readable na mensahe para sa kahit anong RetCode

✅ **Matalinong pag-uuri** — madaling makilala ang requote, retryable error, atbp.

✅ **Pare-parehong error handling** — iisang logic sa buong project

### Kailan dapat suriin nang direkta ang RetCode

**KRITIKAL:** **Dapat mong suriin nang eksplisito** ang `returned_code` pagkatapos ng bawat trading operation:

```python
# ❌ MALI — exception lang ang huli, kulang na iyon!
try:
    result = await service.place_order(request)
    print(f"Order placed: {result.order}")  # ← Hindi ibig sabihin nito ay tagumpay!
except ApiError as e:
    print(f"Error: {e}")

# ✅ TAMA — laging suriin ang returned_code
try:
    result = await service.place_order(request)

    # Dapat suriin ang RetCode nang direkta
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order placed: {result.order}")
    else:
        print(f"✗ Order failed: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API Error: {e}")
```

**Bakit?** Dahil:

- Walang exception = **matagumpay ang API call** (OK ang koneksyon, sumagot ang terminal)

- Pero **hindi** ibig sabihin nun na **matagumpay ang trade** (maaaring tanggihan ng broker)

- Kailangan mong tingnan ang `returned_code` para sa **tunay na resulta ng trade**

---

## Mga Python helper function

Nagbibigay ang module na `package/MetaRpcMT5/helpers/errors.py` ng helper para sa RetCode:

### is_retcode_success()

Sinusuri kung nagpapahiwatig ang RetCode ng matagumpay na trade execution.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Gamit
if is_retcode_success(result.returned_code):
    print("Trade successful!")

# True lang kapag retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Sinusuri kung requote (nagbago ang presyo) — ligtas agad na i-retry.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Gamit
if is_retcode_requote(result.returned_code):
    print("Price changed, retrying...")
    # Subukan ulit gamit ang bagong presyo

# True para sa 10004 o 10020
```

### is_retcode_retryable()

Sinusuri kung pansamantalang error — ligtas i-retry may delay.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Gamit
if is_retcode_retryable(result.returned_code):
    # Pansamantala ang error na ito — retry may delay
    await asyncio.sleep(2)
    # Ulitin ang operasyon

# True para sa: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Human-readable na paglalarawan para sa kahit anong RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Gamit
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Human-readable na deskripsyon para sa kahit anong RetCode
```

### check_retcode()

Nagpi-print ng naka-format na mensahe na may hint at nagbabalik ng `True` kapag tagumpay.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Gamit
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Naka-format na mensahe at kapaki-pakinabang na hint para sa common error
```

---

## Mga halimbawa ng paggamit

### Halimbawa 1: Basic order placement na may RetCode check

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
    # Gumawa ng MT5Account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Kumonekta sa MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Gumawa ng service at sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Suriin ang RetCode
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

### Halimbawa 2: Karaniwang error (if/elif)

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
        # Kunin ang limit ng symbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Price changed, retrying...")
        await asyncio.sleep(0.1)
        # Ulitin ang order

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### Halimbawa 3: Retry logic para sa pansamantalang error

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
    """Mag-place ng order na may auto retry."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Tagumpay
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — agad na retry
            if is_retcode_requote(retcode):
                print(f"Requote on attempt {attempt}, retrying...")
                await asyncio.sleep(0.1)
                continue

            # Retryable error — exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Temporary error on attempt {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent error — tumigil sa retry
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Ibang error (network, atbp.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Gamit
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order placed: #{ticket}")
except Exception as e:
    print(f"Failed to place order: {e}")
```

### Halimbawa 4: Gamit ang check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# Nagpi-print ang naka-format na mensahe at True kapag tagumpay
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Output kapag tagumpay:
#   [OK] Order placement successful (RetCode: 10009)

# Output kapag nabigo (hal., sarado ang market):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Halimbawa 5: Pagbabago ng SL/TP na may validation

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
        # Kunin ang stop level ng symbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimum distance: {symbol_info.spread} points")

    else:
        print(f"[X] Modification failed: {get_retcode_message(retcode)}")
```

---

## Best practices

### GAWIN:

1. **Laging suriin ang returned_code** pagkatapos ng trading operation
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Tagumpay
       pass
   ```

2. **Gumamit ng helper function** para mas malinis ang code
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **I-retry ang requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Subukan ulit gamit ang bagong presyo
       pass
   ```

4. **Suriin ang margin bago mag-trade** para maiwasan ang 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Insufficient margin!")
   ```

### ❌ HUWAG:

1. **Huwag balewalain ang returned_code** — exception lang ang huli, kulang na iyon!
   ```python
   # ❌ MALI — Delikado! Mukhang tagumpay pero maaaring nabigo ang trade!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← HINDI! Puwedeng 0 kung nabigo ang trade
       # Walang RetCode check = tahimik na pagkabigo!
   except ApiError:
       pass

   # ✅ TAMA — Laging suriin ang returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Alam na nating tagumpay ang trade
           print(f"Order: {result.order}")
       else:
           # Nabigo ang trade — ayusin ang error
           print(f"Failed: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API / connection error
       print(f"API Error: {e}")
   ```

2. **Huwag gumamit ng magic number** — constant ang gamitin
   ```python
   # MALI:
   if retcode == 10009: ...

   # TAMA:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Huwag i-retry ang permanent error** (kulang ang margin, sarado ang market)
   ```python
   # Gamitin ang is_retcode_retryable() para suriin
   if is_retcode_retryable(retcode):
       # Ligtas i-retry
       pass
   ```

4. **Huwag isipin na walang exception = tagumpay**
   ```python
   # Kailangan suriin ang exception AT RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Ayusin ang error
       pass
   ```

---

## ℹ️ Mabilis na reference table

| Kategorya | RetCode | Gawin |
|----------|----------|--------|
| **Tagumpay** | 10008, 10009, 10010 | Magpatuloy nang normal |
| **Requote** | 10004, 10020 | Agad na retry |
| **Pansamantala** | 10012, 10021, 10024, 10028, 10029, 10031 | Retry may delay |
| **Validation** | 10013-10016, 10022, 10030, 10035, 10038 | Ayusin ang parameter |
| **Restriction** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Suriin ang kondisyon ng trade |
| **Limit** | 10019, 10033, 10034, 10040 | Bawasan ang volume/position |
| **State** | 10023, 10025, 10036, 10039 | Suriin ang kasalukuyang state |
| **Rejection** | 10006, 10007, 10041 | Suriin ang request |
| **Teknikal** | 10011 | Makipag-ugnayan sa support |

---

## Reference ng mga constant

Naka-define ang lahat ng RetCode constant sa `package/MetaRpcMT5/helpers/errors.py`:

```python
# Success codes
TRADE_RETCODE_SUCCESS = 0           # Success (generic, bihira — mas mainam ang DONE)
TRADE_RETCODE_DONE = 10009          # Request completed successfully
TRADE_RETCODE_DONE_PARTIAL = 10010  # Bahagi lang ng request ang natapos
TRADE_RETCODE_PLACED = 10008        # Order placed (na-activate ang pending)

# Requote codes
TRADE_RETCODE_REQUOTE = 10004       # Requote (nagbago ang presyo, kailangan i-retry)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Nagbago ang presyo (katulad ng requote)

# Request rejection codes
TRADE_RETCODE_REJECT = 10006        # Request rejected by server
TRADE_RETCODE_CANCEL = 10007        # Request canceled by trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Invalid request
TRADE_RETCODE_INVALID_VOLUME = 10014        # Invalid volume in the request
TRADE_RETCODE_INVALID_PRICE = 10015         # Invalid price in the request
TRADE_RETCODE_INVALID_STOPS = 10016         # Invalid stops (masyadong malapit ang SL/TP)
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


## Hindi tiyak na resulta ng trade (transport failure)

Maaaring mabigo ang trade call — `order_send`, `order_modify`, `order_close` — sa **transport** level (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` o `INTERNAL`) **matapos posibleng makarating na ang request sa terminal**. Kapag muling ipinadala, maaaring magkaroon ng **dobleng** trade, kaya **hindi** ito automatic na ire-retry ng SDK — magta-throw ito ng `TradeOutcomeUnknownError`. Transparent pa rin ang retry/reconnect sa non-trade (read-only) call.

Ang `TradeOutcomeUnknownError` ay `ApiError` (`error_code` na `"TRADE_OUTCOME_UNKNOWN"`) at `grpc.aio.AioRpcError` na ang `code()` / `details()` ay galing sa orihinal na transport status, kaya mahuhuli ito ng `except ApiError` o `except grpc.RpcError`. Ang attribute na `operation` ay pangalan ng nabigong tawag.

**Huwag mag-resend nang walang suri.** Maaaring na-execute na ang order o hindi pa. I-reconcile muna sa aktwal na state (`order_history`, `opened_orders`) at mag-resend lang kapag kumpirmadong hindi pumasok ang trade.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Nabigo ang transport MATPOS na posibleng makarating ang request sa terminal — HUWAG mag-resend.
    # I-reconcile muna sa order_history / opened_orders bago anumang retry.
    print(f"Unknown outcome for {e.operation}: {e.code()} {e.details()}")
```
