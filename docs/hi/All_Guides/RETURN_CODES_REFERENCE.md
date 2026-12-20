# MT5 रिटर्न कोड (RetCode) संदर्भ - Python

## 🛡️ RetCode क्या है?

**RetCode** (Return कोड) वह स्थिति कोड है जिसे MT5 terminal किसी ट्रेडिंग ऑपरेशन के बाद लौटाता है। यह कोड बताता है कि ऑपरेशन सफल हुआ या विफलता का कारण क्या था।

RetCode केवल **trading methods** में मिलते हैं, क्योंकि ट्रेडिंग ऑपरेशन ही broker तक पहुँचते हैं और कई कारणों से अस्वीकार हो सकते हैं—जैसे अपर्याप्त margin, अमान्य कीमत या बंद market।

### छोटा उदाहरण: RetCode को सही तरीके से संभालना

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# ऑर्डर दें
result = await service.place_order(request)

# ✅ returned_code हमेशा स्पष्ट रूप से जाँचें
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade सफल रहा! Order #{result.order}")
else:
    print(f"✗ Trade विफल रहा: {get_retcode_message(result.returned_code)}")
    # उदाहरण: "पर्याप्त funds नहीं हैं" (10019) or "market बंद है" (10018)
```

**मुख्य बात:** Exception न आने का अर्थ है कि API call सफल रही; लेकिन **trade सफल हुआ या नहीं**, यह जानने के लिए **RetCode जाँचें**।

---

## RetCode का स्रोत

RetCode, MetaQuotes के आधिकारिक documentation में परिभाषित **standard MQL5 codes** हैं:

**MQL5 Documentation**: [Trade Result कोडs (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

इन codes की विशेषताएँ:

- **सभी programming languages में एक समान** (C#, Python, Java, नहींde.js, Go, PHP)
- **MT5 terminal के अनुरूप** — trading server इन्हें सीधे लौटाता है
- **protobuf में परिभाषित** — trading result structures में `uint32` field `returned_code` के रूप में लौटते हैं
- **Python constants के रूप में उपलब्ध** — `package/MetaRpcMT5/helpers/errors.py` में परिभाषित

---

## 📥 API में RetCode कहाँ मिलता है?

RetCode उन **सभी trading operations** से लौटता है जो positions या orders में बदलाव करते हैं:

### 1. OrderSend (ऑर्डर खोलना)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API का उपयोग
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order खुला: #{ticket}")
except ApiError as e:
    # जाँचें कि यह RetCode वाली trade error है या नहीं
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"विवरण: {e.mql_error_trade_description()}")

# Service API का उपयोग (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order खुल गया! Ticket: {result.order}")
else:
    print(f"[X] Order विफल हुआ: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP में बदलाव)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API का उपयोग
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP सफलतापूर्वक बदल दिया गया")
except ApiError as e:
    print(f"[X] बदलाव विफल हुआ: {e.mql_error_trade_description()}")

# Service API का उपयोग
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP सफलतापूर्वक बदल दिया गया")
else:
    print(f"[X] बदलाव विफल हुआ: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (positions बंद करना)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API का उपयोग
try:
    await sugar.close_position(ticket)
    print("[OK] position बंद है")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position पहले ही बंद है")
    else:
        print(f"[X] बंद करना विफल रहा: {e}")

# Service API का उपयोग
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] position बंद है")
```

---

## 👁️ RetCode केवल trading methods में ही क्यों?

**Informational methods** (कीमत, symbols या balance प्राप्त करना) RetCode **नहीं लौटाते**, क्योंकि:

- ये broker तक नहीं पहुँचते
- इन्हें “अस्वीकार” नहीं किया जा सकता—या तो data उपलब्ध होता है या gRPC error आता है
- ये terminal के local data के साथ काम करते हैं

**Trading methods** RetCode लौटाते हैं, क्योंकि:

- Request, trading server के ज़रिए broker को भेजी जाती है
- Broker margin, symbol rules, trading hours और limits की जाँच करता है
- Broker कई कारणों से request अस्वीकार कर सकता है
- हर कारण का अपना अलग code होता है

---

## RetCode की पूरी सूची

### सफलता के codes

| कोड | Python constant | विवरण | कब लौटता है |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **request सफलतापूर्वक पूरी हुई** | market order खुला/बंद हुआ |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **आंशिक रूप से execute हुआ** | केवल volume का एक हिस्सा execute हुआ |
| **10008** | `TRADE_RETCODE_PLACED` | **pending order लगाया गया** | Limit/Stop order लगाया गया |

### Requote codes (retry करना उचित है)

| कोड | Python constant | विवरण | कार्रवाई |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | कीमत बदली; request retry करें |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **कीमत बदल गई** | requote जैसी स्थिति; retry करें |

**Вспомогательная функция:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # नई कीमत के साथ retry करें
    pass
```

### ⚠️ Request की जाँच से जुड़ी errors

| कोड | Python constant | विवरण | आम कारण |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **अमान्य request** | गलत parameters |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **अमान्य volume** | volume, MinVolume से कम या MaxVolume से अधिक है |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **अमान्य कीमत** | कीमत symbol के नियमों के अनुरूप नहीं है |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **अमान्य stops** | SL/TP कीमत के बहुत पास हैं (StopLevel जाँचें) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **अमान्य expiration** | expiration का समय गलत है |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **order filling type अमान्य है** | यह filling type मान्य नहीं है |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **order type अमान्य है** | इस symbol पर यह order type प्रतिबंधित है |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **बंद करने के लिए volume अमान्य है** | बंद करने का volume position के volume से अधिक है |

### 🚫 Trading पर प्रतिबंध

| कोड | Python constant | विवरण | कारण |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **trading बंद है** | इस symbol पर trading बंद है |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **market बंद है** | trading hours के बाहर |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **server ने autotrading बंद की है** | server ने auto-trading बंद की है |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **client ने autotrading बंद की है** | terminal ने auto-trading बंद की है |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **केवल real accounts के लिए** | यह कार्रवाई demo account पर उपलब्ध नहीं है |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **केवल long positions की अनुमति है** | short positions प्रतिबंधित हैं |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **केवल short positions की अनुमति है** | long positions प्रतिबंधित हैं |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **केवल position बंद की जा सकती है** | नई positions खोलना प्रतिबंधित है |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **position केवल FIFO नियम के अनुसार बंद हो सकती है** | FIFO नियम लागू है |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **विपरीत positions प्रतिबंधित हैं** | hedging बंद है |

### 💰 Resource limits

| कोड | Python constant | विवरण | समाधान |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **पर्याप्त funds नहीं हैं** | free margin जाँचें |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **pending orders की सीमा** | कुछ pending orders बंद करें |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **volume की सीमा** | position का volume कम करें |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **positions की सीमा** | कुछ positions बंद करें |

### 🔄 तकनीकी समस्याएँ (retry की जा सकती हैं)

| कोड | Python constant | विवरण | retry किया जा सकता है |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **processing error** | नहीं |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **request का समय समाप्त हुआ** | हाँ |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **quotes उपलब्ध नहीं हैं** | हाँ |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **requests की दर पर सीमा** | हाँ (कुछ देर बाद) |
| **10028** | `TRADE_RETCODE_LOCKED` | **request processing के लिए lock है** | हाँ |
| **10029** | `TRADE_RETCODE_FROZEN` | **order या position freeze है** | हाँ |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **connection नहीं है** | हाँ |

**Вспомогательная функция:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # exponential backoff के साथ retry करना सुरक्षित है
    await asyncio.sleep(2)
    # operation को retry करें...
```

### स्थिति management

| कोड | Python constant | विवरण | अर्थ |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **order की स्थिति बदल गई** | order पहले ही बदला या बंद किया जा चुका है |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **कोई बदलाव नहीं** | नए parameters मौजूदा parameters जैसे ही हैं |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **position बंद है** | position मौजूद नहीं है |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **बंद करने का order पहले से मौजूद है** | position के कुल volume से अधिक बंद नहीं किया जा सकता |

### ❌ अस्वीकृति के codes

| कोड | Python constant | विवरण | कारण |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **request अस्वीकार हुई** | broker ने अस्वीकार किया |
| **10007** | `TRADE_RETCODE_CANCEL` | **request रद्द हुई** | trader ने रद्द की |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **pending order सक्रिय करने की request अस्वीकार हुई** | activation अस्वीकार हुई और रद्द कर दी गई |

---

## एकीकृत Error Handler (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 एक centralized error-handling module देता है**, जिससे RetCode के साथ काम करना आसान होता है।

Return codes को हाथ से जाँचने और error messages खुद लिखने के बजाय, `package/MetaRpcMT5/helpers/errors.py` के built-in helper functions इस्तेमाल करें:

### इसमें क्या है

इस module में शामिल हैं:

- **सभी RetCode constants** (जैसे `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- Return codes जाँचने के लिए **helper functions** (`is_retcode_success`, `is_retcode_requote` आदि)

- सभी RetCode के लिए **आसानी से समझ आने वाले error messages**

- आम स्थितियों के लिए पहले से तैयार **error-handling logic**

### इसका उपयोग क्यों करें?

✅ **Magic numbers से बचें** — `10009`, `10019` के बजाय नाम वाले constants इस्तेमाल करें

✅ **Error का अपने-आप विवरण** — किसी भी RetCode के लिए आसानी से समझ आने वाला message पाएँ

✅ **बेहतर वर्गीकरण** — requote और retry की जा सकने वाली errors को आसानी से पहचानें

✅ **एकसमान error handling** — पूरे project में एक ही logic इस्तेमाल करें

### RetCode को स्पष्ट रूप से कब जाँचें

**ज़रूरी:** हर trading operation के बाद `returned_code` को **स्पष्ट रूप से जाँचें**:

```python
# ❌ गलत — केवल exceptions पकड़ना काफ़ी नहीं है!
try:
    result = await service.place_order(request)
    print(f"Order दिया गया: {result.order}")  # ← इसका मतलब सफलता नहीं है!
except ApiError as e:
    print(f"त्रुटि: {e}")

# ✅ सही — returned_code हमेशा जाँचें
try:
    result = await service.place_order(request)

    # RetCode को स्पष्ट रूप से जाँचना ज़रूरी है
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order दिया गया: {result.order}")
    else:
        print(f"✗ Order विफल हुआ: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API त्रुटि: {e}")
```

**ऐसा क्यों?** क्योंकि:

- Exception न आने का अर्थ है कि **API call सफल रही** (connection ठीक था और terminal ने जवाब दिया)

- लेकिन इसका अर्थ यह **नहीं** कि **trade भी सफल हुआ** (broker ने उसे अस्वीकार किया हो सकता है)

- **असल trade result** जानने के लिए `returned_code` जाँचना ज़रूरी है

---

## Python के Helper Functions

`package/MetaRpcMT5/helpers/errors.py` module RetCode के साथ काम करने के लिए helper functions देता है:

### is_retcode_success()

जाँचता है कि RetCode सफल trade execution दिखाता है या नहीं।

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# इस्तेमाल
if is_retcode_success(result.returned_code):
    print("Trade सफल रहा!")

# केवल retcode == 10009 (TRADE_RETCODE_DONE) होने पर True लौटाता है
```

### is_retcode_requote()

जाँचता है कि RetCode कीमत में बदलाव (requote) बताता है या नहीं; ऐसी स्थिति में तुरंत retry करना सुरक्षित है।

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# इस्तेमाल
if is_retcode_requote(result.returned_code):
    print("कीमत बदल गई, retrying...")
    # नई कीमत के साथ retry करें

# 10004 या 10020 के लिए True लौटाता है
```

### is_retcode_retryable()

जाँचता है कि RetCode अस्थायी error बताता है या नहीं; ऐसी स्थिति में कुछ देर बाद retry करना सुरक्षित है।

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# इस्तेमाल
if is_retcode_retryable(result.returned_code):
    # ये errors अस्थायी हैं; कुछ देर बाद retry करें
    await asyncio.sleep(2)
    # operation को retry करें

# इनके लिए True लौटाता है: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

किसी भी RetCode का आसानी से समझ आने वाला विवरण लौटाता है।

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# इस्तेमाल
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"त्रुटि: {get_retcode_message(result.returned_code)}")

# किसी भी RetCode का समझने योग्य विवरण लौटाता है
```

### check_retcode()

साफ़-सुथरा message और उपयोगी सुझाव print करता है; सफलता पर `True` लौटाता है।

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# इस्तेमाल
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"ऑर्डर ticket: {result.order}")

# आम errors के लिए व्यवस्थित message और उपयोगी सुझाव print करता है
```

---

## इस्तेमाल के उदाहरण

### उदाहरण 1: RetCode जाँचकर सामान्य ऑर्डर देना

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
    # MT5Account instance बनाएँ
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 server से connect करें
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # service और sugar बनाएँ
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # buy market order दें
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # RetCode जाँचें
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order सफलतापूर्वक खुल गया!")
            print(f"   Ticket: #{result.order}")
            print(f"   मात्रा: {result.volume:.2f} lots")
            print(f"   कीमत: {result.price:.5f}")
        else:
            print(f"[X] Order विफल हुआ!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   विवरण: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### उदाहरण 2: आम errors संभालना (if/elif statement)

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
    print(f"[OK] Order #{ticket} खुल गया")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] पर्याप्त funds नहीं हैं!")
        print("   समाधान: volume घटाएँ या margin बढ़ाएँ")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] market बंद है")
        print("   समाधान: trading hours में प्रयास करें")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP market price के बहुत पास हैं")
        print("   समाधान: दूरी बढ़ाएँ (StopLevel जाँचें)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] अमान्य volume")
        # symbol की limits प्राप्त करें
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   न्यूनतम: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] कीमत बदल गई, retrying...")
        await asyncio.sleep(0.1)
        # order को retry करें

    else:
        print(f"[X] त्रुटि: {e.mql_error_trade_description()}")
```

### उदाहरण 3: अस्थायी errors के लिए retry logic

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
    """automatic retry logic के साथ order भेजें।"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # सफलता
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — तुरंत retry करें
            if is_retcode_requote(retcode):
                print(f"इस प्रयास पर Requote {attempt}, retrying...")
                await asyncio.sleep(0.1)
                continue

            # retry किया जा सकता है error - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"अस्थायी error on attempt {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # स्थायी error — retry करना बंद करें
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # दूसरी error (network आदि)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# इस्तेमाल
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order दिया गया: #{ticket}")
except Exception as e:
    print(f"Order देना विफल रहा: {e}")
```

### उदाहरण 4: check_retcode() का इस्तेमाल

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode व्यवस्थित message print करता है और सफलता पर True लौटाता है
if check_retcode(result.returned_code, "Order placement"):
    print(f"ऑर्डर ticket: {result.order}")

# सफलता पर output:
#   [OK] Order placement successful (RetCode: 10009)

# विफलता पर output (जैसे market बंद हो):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### उदाहरण 5: जाँच के साथ SL/TP बदलना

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
    print("[OK] SL/TP सफलतापूर्वक अपडेट किया गया")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] नया SL/TP मौजूदा मान जैसा है; कोई कार्रवाई नहीं की गई")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position पहले ही बंद है by SL/TP or manually")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] SL/TP की दूरी अमान्य है")
        # symbol का stop level प्राप्त करें
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   न्यूनतम दूरी: {symbol_info.spread} points")

    else:
        print(f"[X] बदलाव विफल हुआ: {get_retcode_message(retcode)}")
```

---

## अच्छे तरीके

### ये करें:

1. हर trading operation के बाद **returned_code ज़रूर जाँचें**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # सफलता
       pass
   ```

2. साफ़ code के लिए **helper functions इस्तेमाल करें**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Requote पर retry करें** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # नई कीमत के साथ retry करें
       pass
   ```

4. code 10019 से बचने के लिए **trade करने से पहले margin जाँचें**
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("पर्याप्त margin नहीं है!")
   ```

### ❌ ये न करें:

1. **returned_code को अनदेखा न करें** — केवल exceptions पकड़ना काफ़ी नहीं है!
   ```python
   # ❌ गलत और खतरनाक — यह सफलता जैसा दिखता है, जबकि trade विफल हो सकता है!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← नहीं! trade विफल होने पर यह 0 हो सकता है
       # RetCode की जाँच न करने पर विफलता का पता नहीं चलेगा!
   except Apiत्रुटि:
       pass

   # ✅ सही — returned_code हमेशा जाँचें
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # अब हमें पता है कि trade सफल हुआ
           print(f"Order: {result.order}")
       else:
           # Trade विफल हुआ — error संभालें
           print(f"विफलता: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API/connection error संभालें
       print(f"API त्रुटि: {e}")
   ```

2. **Magic numbers इस्तेमाल न करें** — constants का उपयोग करें
   ```python
   # गलत:
   if retcode == 10009: ...

   # सही:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **स्थायी errors पर retry न करें** (जैसे अपर्याप्त margin या बंद market)
   ```python
   # जाँचने के लिए is_retcode_retryable() इस्तेमाल करें
   if is_retcode_retryable(retcode):
       # retry करना सुरक्षित है
       pass
   ```

4. **यह न मानें कि exception न आना ही सफलता है**
   ```python
   # exception और RetCode दोनों जाँचना ज़रूरी है
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade विफल रहा: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # error संभालें
       pass
   ```

---

## ℹ️ झटपट संदर्भ तालिका

| श्रेणी | RetCode | कार्रवाई |
|----------|----------|--------|
| **सफलता** | 10008, 10009, 10010 | सामान्य रूप से जारी रखें |
| **Requote** | 10004, 10020 | तुरंत retry करें |
| **अस्थायी** | 10012, 10021, 10024, 10028, 10029, 10031 | कुछ देर बाद retry करें |
| **जाँच** | 10013-10016, 10022, 10030, 10035, 10038 | parameters ठीक करें |
| **प्रतिबंध** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | trading conditions जाँचें |
| **सीमाएँ** | 10019, 10033, 10034, 10040 | volume या positions कम करें |
| **स्थिति** | 10023, 10025, 10036, 10039 | मौजूदा स्थिति जाँचें |
| **अस्वीकृति** | 10006, 10007, 10041 | request जाँचें |
| **तकनीकी समस्या** | 10011 | support से संपर्क करें |

---

## Constants का संदर्भ

सभी RetCode constants `package/MetaRpcMT5/helpers/errors.py` में परिभाषित हैं:

```python
# सफलता codes
TRADE_RETCODE_SUCCESS = 0           # सफलता (generic, rarely used - prefer DONE)
TRADE_RETCODE_DONE = 10009          # request सफलतापूर्वक पूरी हुई
TRADE_RETCODE_DONE_PARTIAL = 10010  # Only part of the request was completed
TRADE_RETCODE_PLACED = 10008        # Order placed (pending order activated)

# Requote codes
TRADE_RETCODE_REQUOTE = 10004       # Requote (price changed, need to retry)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prices changed (same as requote)

# Request अस्वीकृति से जुड़े codes
TRADE_RETCODE_REJECT = 10006        # request अस्वीकार हुई by server
TRADE_RETCODE_CANCEL = 10007        # trader ने request रद्द की
TRADE_RETCODE_INVALID_REQUEST = 10013       # अमान्य request
TRADE_RETCODE_INVALID_VOLUME = 10014        # request में volume अमान्य है
TRADE_RETCODE_INVALID_PRICE = 10015         # request में कीमत अमान्य है
TRADE_RETCODE_INVALID_STOPS = 10016         # अमान्य stops (SL/TP too close to price)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # order की समाप्ति तिथि अमान्य है
TRADE_RETCODE_INVALID_FILL = 10030          # order filling type अमान्य है
TRADE_RETCODE_INVALID_ORDER = 10035         # order का प्रकार गलत है या प्रतिबंधित है
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # बंद करने के लिए volume अमान्य है

# पुराने versions के साथ compatibility बनाए रखने वाला alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# trading प्रतिबंधों के codes
TRADE_RETCODE_TRADE_DISABLED = 10017    # trading बंद है
TRADE_RETCODE_MARKET_CLOSED = 10018     # Market बंद है
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # server ने autotrading बंद कर दी है
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # client ने terminal में autotrading बंद कर दी है
TRADE_RETCODE_ONLY_REAL = 10032         # यह operation केवल live accounts पर किया जा सकता है
TRADE_RETCODE_LONG_ONLY = 10042         # केवल long positions की अनुमति है
TRADE_RETCODE_SHORT_ONLY = 10043        # केवल short positions की अनुमति है
TRADE_RETCODE_CLOSE_ONLY = 10044        # केवल position बंद करने वाले operations की अनुमति है
TRADE_RETCODE_FIFO_CLOSE = 10045        # position केवल FIFO नियम के अनुसार बंद हो सकती है
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # विपरीत positions प्रतिबंधित हैं (hedging disabled)

# resource limits के codes
TRADE_RETCODE_NO_MONEY = 10019          # पर्याप्त धन नहीं है (margin कम है)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # pending orders की अधिकतम सीमा पूरी हो गई है
TRADE_RETCODE_LIMIT_VOLUME = 10034      # orders और positions की कुल volume अधिकतम सीमा तक पहुँच गई है
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # खुली positions की अधिकतम संख्या पूरी हो गई है

# तकनीकी समस्या issue codes
TRADE_RETCODE_ERROR = 10011             # request को process करने में त्रुटि हुई
TRADE_RETCODE_TIMEOUT = 10012           # समय सीमा समाप्त होने के कारण request रद्द हुई
TRADE_RETCODE_NO_QUOTES = 10021         # request process करने के लिए quotes उपलब्ध नहीं हैं
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # requests बहुत कम अंतराल पर भेजी जा रही हैं
TRADE_RETCODE_LOCKED = 10028            # request process करने के लिए lock लगा है
TRADE_RETCODE_FROZEN = 10029            # order या position freeze है
TRADE_RETCODE_NO_CONNECTION = 10031     # trade server से connection नहीं है

# पुराने versions के साथ compatibility बनाए रखने वाले aliases
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# स्थिति management codes
TRADE_RETCODE_ORDER_CHANGED = 10023     # request के दौरान order की स्थिति बदल गई
TRADE_RETCODE_NO_CHANGES = 10025        # request में कोई बदलाव नहीं है
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position with specified ID already closed
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # A close order already exists for position
TRADE_RETCODE_REJECT_CANCEL = 10041     # pending order सक्रिय करने की request अस्वीकार हुई and canceled
```


## Trade का नतीजा अज्ञात हो (transport failure)

`order_send`, `order_modify` या `order_close` जैसी trade call में **transport** स्तर पर failure हो सकती है (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` या `INTERNAL`), जबकि request terminal तक पहुँच चुकी हो सकती है। उसे दोबारा भेजने पर **एक ही trade दो बार** लग सकता है। इसलिए SDK इसे अपने-आप retry नहीं करता, बल्कि `TradeOutcomeUnknownError` उठाता है। गैर-ट्रेडिंग (केवल पढ़ने वाली) calls पर retry और reconnect पहले की तरह अपने-आप होते हैं।

`TradeOutcomeUnknownError` एक साथ `ApiError` (इसका `error_code` है `"TRADE_OUTCOME_UNKNOWN"`) और `grpc.aio.AioRpcError` है। इसके `code()` और `details()` में मूल transport status मिलता है, इसलिए इसे `except ApiError` और `except grpc.RpcError` दोनों से पकड़ा जा सकता है। इसका `operation` attribute बताता है कि कौन-सी call विफल हुई।

**बिना जाँच के request दोबारा न भेजें।** हो सकता है order execute हो चुका हो। पहले वास्तविक स्थिति (`order_history`, `opened_orders`) की जाँच करें और तभी दोबारा भेजें जब पुष्टि हो जाए कि trade execute नहीं हुआ।

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Request terminal तक पहुँचने के बाद transport विफल हुआ हो सकता है — इसे दोबारा न भेजें।
    # दोबारा प्रयास करने से पहले order_history / opened_orders से स्थिति मिलाएँ।
    print(f"नतीजा अज्ञात है: {e.operation}: {e.code()} {e.details()}")
```
