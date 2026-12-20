# MT5 Return Code-கள் (RetCodes) — Python குறிப்பு

## 🛡️ RetCode என்றால் என்ன?

வர்த்தகக் கோரிக்கையைச் செயல்படுத்தியதும் MT5 terminal **RetCode** (Return Code) என்ற நிலைக் குறியீட்டை அனுப்பும். கோரிக்கை வெற்றியடைந்ததா, தோல்வியடைந்திருந்தால் அதற்கான காரணம் என்ன என்பதை அந்தக் குறியீடு தெரிவிக்கும்.

RetCode-கள் **வர்த்தகச் செயல்முறைகளில் மட்டுமே** கிடைக்கும். இவற்றின் கோரிக்கைகள் தரகரிடம் செல்கின்றன. மார்ஜின் போதாமை, தவறான விலை, சந்தை மூடியிருப்பது போன்ற காரணங்களால் தரகர் கோரிக்கையை நிராகரிக்கலாம்.

### சுருக்கமான எடுத்துக்காட்டு: RetCode-ஐச் சரியாகக் கையாளுதல்

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Order அனுப்புதல்
result = await service.place_order(request)

# ✅ returned_code-ஐ எப்போதும் வெளிப்படையாகச் சரிபார்க்கவும்
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ வர்த்தகம் வெற்றி! Order #{result.order}")
else:
    print(f"✗ வர்த்தகம் தோல்வியடைந்தது: {get_retcode_message(result.returned_code)}")
    # எடுத்துக்காட்டு: "பணம் போதவில்லை" (10019) அல்லது "Market மூடப்பட்டுள்ளது" (10018)
```

**முக்கியம்:** Exception வரவில்லை என்றால் API call வெற்றிகரமாக முடிந்துள்ளது. ஆனால் **வர்த்தகம் வெற்றியடைந்ததா என்பதை அறிய RetCode-ஐச் சரிபார்க்க வேண்டும்.**

---

## RetCode-களின் மூலம்

RetCode-கள் MetaQuotes-இன் அதிகாரப்பூர்வ ஆவணத்தில் வரையறுக்கப்பட்ட **நிலையான MQL5 code-கள்**:

**MQL5 ஆவணங்கள்**: [வர்த்தக முடிவு குறியீடுகள் (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

இந்த code-கள்:

- **எல்லா மொழிகளிலும் ஒரே மாதிரியானவை** (C#, Python, Java, Node.js, Go, PHP).
- **MT5 terminal-இலும் ஒரே மாதிரியானவை** — trading server-இலிருந்து நேரடியாகத் திருப்பப்படும்.
- **protobuf-இல் வரையறுக்கப்பட்டவை** — trading result structure-களில் `returned_code` என்ற `uint32` field ஆகக் கிடைக்கும்.
- **Python constant-களாகவும் கிடைக்கும்** — `package/MetaRpcMT5/helpers/errors.py`-இல் வரையறுக்கப்பட்டுள்ளன.

---

## 📥 API-இல் RetCode எங்கு வருகிறது?

Position அல்லது order-ஐ மாற்றும் **எல்லா trading operation-களிலும்** RetCode திரும்பும்:

### 1. OrderSend (order திறத்தல்)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API-ஐப் பயன்படுத்துதல்
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order திறக்கப்பட்டது: #{ticket}")
except ApiError as e:
    # இது RetCode கொண்ட trading error-ஆ எனச் சரிபார்க்கவும்
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"விளக்கம்: {e.mql_error_trade_description()}")

# Service API-ஐப் பயன்படுத்துதல் (நடுநிலை)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order திறக்கப்பட்டது! Ticket: {result.order}")
else:
    print(f"[X] Order தோல்வியடைந்தது: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP மாற்றுதல்)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API-ஐப் பயன்படுத்துதல்
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP வெற்றிகரமாக மாற்றப்பட்டது")
except ApiError as e:
    print(f"[X] மாற்றம் தோல்வியடைந்தது: {e.mql_error_trade_description()}")

# Service API-ஐப் பயன்படுத்துதல்
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP வெற்றிகரமாக மாற்றப்பட்டது")
else:
    print(f"[X] மாற்றம் தோல்வியடைந்தது: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (position-களை மூடுதல்)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API-ஐப் பயன்படுத்துதல்
try:
    await sugar.close_position(ticket)
    print("[OK] Position மூடப்பட்டது")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position ஏற்கெனவே மூடப்பட்டுள்ளது")
    else:
        print(f"[X] மூட முடியவில்லை: {e}")

# Service API-ஐப் பயன்படுத்துதல்
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position மூடப்பட்டது")
```

---

## 👁️ வர்த்தகச் செயல்முறைகளில் ஏன் RetCode வருகிறது?

**தகவல் பெறும் method-கள்** (விலை, symbol, balance பெறுதல்) **RetCode-ஐத் திருப்பாது**. காரணங்கள்:

- அவை broker வழியாகச் செல்லாது.
- இவற்றில் broker நிராகரிக்க வேண்டிய வர்த்தகக் கோரிக்கை இல்லை. தரவு இருந்தால் கிடைக்கும், இல்லையெனில் gRPC error வரும்.
- அவை terminal-இல் உள்ளூர் தரவுடன் வேலை செய்கின்றன.

**Trading method-கள்** RetCode-ஐத் திருப்புவதற்கான காரணங்கள்:

- Request, trading server வழியாக broker-க்கு அனுப்பப்படுகிறது.
- Broker, margin, symbol விதிகள், trading நேரம், வரம்புகள் ஆகியவற்றைச் சரிபார்க்கிறது.
- பல்வேறு காரணங்களுக்காக broker request-ஐ நிராகரிக்கலாம்.
- ஒவ்வொரு காரணத்திற்கும் தனித்தனி code உள்ளது.

---

## RetCode-களின் முழுப் பட்டியல்

### வெற்றி code-கள்

| Code | Python Constant | விளக்கம் | எப்போது வரும் |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Request வெற்றிகரமாக முடிந்தது** | Market order திறக்கப்பட்டது அல்லது மூடப்பட்டது |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **பகுதியளவு நிறைவேற்றம்** | Volume-இன் ஒரு பகுதி மட்டுமே நிறைவேற்றப்பட்டது |
| **10008** | `TRADE_RETCODE_PLACED` | **Pending order இடப்பட்டது** | Limit/Stop order இடப்பட்டது |

### Requote code-கள் (மீண்டும் முயற்சிக்கலாம்)

| Code | Python Constant | விளக்கம் | செய்ய வேண்டியது |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | விலை மாறிவிட்டது; request-ஐ மீண்டும் அனுப்புங்கள் |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **விலை மாறிவிட்டது** | Requote போன்றது; மீண்டும் முயற்சிக்கவும் |

**உதவி function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # புதுப்பிக்கப்பட்ட விலையுடன் மீண்டும் முயற்சிக்கவும்
    pass
```

### ⚠️ Request சரிபார்ப்புப் பிழைகள்

| Code | Python Constant | விளக்கம் | பொதுவான காரணம் |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **தவறான கோரிக்கை** | கோரிக்கையின் அளவுருக்கள் செல்லாது |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **தவறான volume** | Volume < MinVolume அல்லது > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **தவறான விலை** | Symbol விதிகளுக்குப் பொருந்தாத விலை |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **தவறான stop மதிப்புகள்** | SL/TP விலைக்கு மிக அருகில் உள்ளது (StopLevel-ஐச் சரிபார்க்கவும்) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **தவறான காலாவதி நேரம்** | Expiration நேரம் தவறாக உள்ளது |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **தவறான order filling வகை** | இந்த fill வகை அனுமதிக்கப்படவில்லை |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **தவறான order வகை** | இந்த symbol-க்கு இந்த order வகை அனுமதிக்கப்படவில்லை |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **தவறான close volume** | Close volume, position volume-ஐ விட அதிகம் |

### 🚫 Trading கட்டுப்பாடுகள்

| Code | Python Constant | விளக்கம் | காரணம் |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading முடக்கப்பட்டுள்ளது** | இந்த symbol-இல் trading அனுமதிக்கப்படவில்லை |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Market மூடப்பட்டுள்ளது** | Trading நேரத்திற்கு வெளியே உள்ளது |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Server autotrading-ஐ முடக்கியுள்ளது** | Server-இல் auto-trading முடக்கப்பட்டுள்ளது |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Client autotrading-ஐ முடக்கியுள்ளது** | Terminal-இல் auto-trading முடக்கப்பட்டுள்ளது |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Real account-களுக்கு மட்டும்** | Demo-வில் இந்தச் செயலைச் செய்ய முடியாது |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Long position-கள் மட்டுமே அனுமதி** | Short position-கள் தடைசெய்யப்பட்டுள்ளன |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Short position-கள் மட்டுமே அனுமதி** | Long position-கள் தடைசெய்யப்பட்டுள்ளன |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Position-ஐ மட்டும் மூடலாம்** | புதிய position திறக்க அனுமதியில்லை |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **FIFO விதிப்படி மட்டுமே position-ஐ மூடலாம்** | FIFO விதி அமலில் உள்ளது |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **எதிர்திசை position-கள் அனுமதியில்லை** | Hedging முடக்கப்பட்டுள்ளது |

### 💰 வள வரம்புகள்

| Code | Python Constant | விளக்கம் | தீர்வு |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **போதிய நிதி இல்லை** | Free margin-ஐச் சரிபார்க்கவும் |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Pending order வரம்பை எட்டிவிட்டது** | சில pending order-களை மூடவும் |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volume வரம்பை எட்டிவிட்டது** | Position volume-ஐக் குறைக்கவும் |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Position வரம்பை எட்டிவிட்டது** | சில position-களை மூடவும் |

### 🔄 தொழில்நுட்பச் சிக்கல்கள் (மீண்டும் முயற்சிக்கலாம்)

| Code | Python Constant | விளக்கம் | மீண்டும் முயற்சிக்கலாமா? |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **செயலாக்கப் பிழை** | இல்லை |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Request நேரம் முடிந்தது** | ஆம் |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Quote கிடைக்கவில்லை** | ஆம் |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **அதிக request-கள் அனுப்பப்பட்டன** | ஆம் (சிறிது காத்திருந்து) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Request செயலாக்கத்திற்காக lock செய்யப்பட்டுள்ளது** | ஆம் |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order அல்லது position தற்காலிகமாக முடக்கப்பட்டுள்ளது** | ஆம் |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **இணைப்பு இல்லை** | ஆம் |

**உதவி function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # exponential backoff உடன் மீண்டும் முயற்சிப்பது பாதுகாப்பானது
    await asyncio.sleep(2)
    # operation-ஐ மீண்டும் முயற்சிக்கவும்...
```

### நிலை மேலாண்மை

| Code | Python Constant | விளக்கம் | பொருள் |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Order நிலை மாறிவிட்டது** | Order ஏற்கெனவே மாற்றப்பட்டது அல்லது மூடப்பட்டது |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **மாற்றம் இல்லை** | புதிய parameter-கள் தற்போதையவற்றுடன் ஒன்றே |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position மூடப்பட்டது** | அந்த position இல்லை |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Close order ஏற்கெனவே உள்ளது** | Position volume-ஐ விட அதிகமாக மூட முடியாது |

### ❌ நிராகரிப்பு code-கள்

| Code | Python Constant | விளக்கம் | காரணம் |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Request நிராகரிக்கப்பட்டது** | Broker நிராகரித்தது |
| **10007** | `TRADE_RETCODE_CANCEL` | **Request ரத்து செய்யப்பட்டது** | Trader ரத்து செய்தார் |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Pending order செயல்படுத்தல் நிராகரிக்கப்பட்டது** | செயல்படுத்தல் நிராகரிக்கப்பட்டு ரத்து செய்யப்பட்டது |

---

## மையப்படுத்தப்பட்ட error handler (`package/MetaRpcMT5/helpers/errors.py`)

RetCode-களை ஒரே முறையில் கையாள PyMT5 ஒரு பொதுவான பிழைக் கையாளல் தொகுதியை வழங்குகிறது.

`package/MetaRpcMT5/helpers/errors.py`-இல் உள்ள உதவிச் செயல்பாடுகள் முடிவுக் குறியீடுகளைச் சரிபார்த்து, அவற்றுக்குரிய பிழைச் செய்திகளை வழங்குகின்றன:

### இதில் என்னென்ன உள்ளன?

இந்த module-இல் உள்ளவை:

- **RetCode constant-கள் அனைத்தும்** (எ.கா., `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`).

- Return code-களைச் சரிபார்க்கும் **helper function-கள்** (`is_retcode_success`, `is_retcode_requote` போன்றவை).

- எல்லா RetCode-களுக்கும் எளிதில் புரியும் **error message-கள்**.

- பொதுவான சூழல்களுக்கான **முன்கூட்டியே தயாரிக்கப்பட்ட error handling logic**.

### இதைப் பயன்படுத்துவதன் நன்மைகள்

✅ **Magic number-கள் வேண்டாம்** — `10009`, `10019` என்பதற்குப் பதிலாகப் பெயரிடப்பட்ட constant-களைப் பயன்படுத்துங்கள்.

✅ **Error விளக்கம் தானாகக் கிடைக்கும்** — எந்த RetCode-க்கும் புரியும் வகையிலான message கிடைக்கும்.

✅ **வகைப்படுத்தல் எளிது** — requote, மீண்டும் முயற்சிக்கக்கூடிய error போன்றவற்றை உடனே கண்டறியலாம்.

✅ **ஒரே மாதிரியான error handling** — திட்டம் முழுவதும் ஒரே logic-ஐப் பயன்படுத்தலாம்.

### RetCode-ஐ எப்போது வெளிப்படையாகச் சரிபார்க்க வேண்டும்?

**மிக முக்கியம்:** ஒவ்வொரு trading operation-க்குப் பிறகும் `returned_code`-ஐ **கட்டாயம் வெளிப்படையாகச் சரிபார்க்க வேண்டும்**:

```python
# ❌ தவறு — exception-ஐ மட்டும் கையாள்வது போதாது!
try:
    result = await service.place_order(request)
    print(f"Order இடப்பட்டது: {result.order}")  # ← இது வெற்றி என்று அர்த்தமல்ல!
except ApiError as e:
    print(f"பிழை: {e}")

# ✅ சரி — returned_code-ஐ எப்போதும் சரிபார்க்கவும்
try:
    result = await service.place_order(request)

    # RetCode-ஐக் கட்டாயம் வெளிப்படையாகச் சரிபார்க்கவும்
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order இடப்பட்டது: {result.order}")
    else:
        print(f"✗ Order தோல்வியடைந்தது: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API பிழை: {e}")
```

**ஏன் சரிபார்க்க வேண்டும்?**

- Exception வரவில்லை என்றால் **API call வெற்றிகரமாக முடிந்தது** (இணைப்பு சரி; terminal பதிலளித்தது).

- அதனால் **வர்த்தகம் வெற்றி பெற்றது** என்று **அர்த்தமில்லை**. Broker அதை நிராகரித்திருக்கலாம்.

- **உண்மையான வர்த்தக முடிவை** அறிய `returned_code`-ஐச் சரிபார்க்க வேண்டும்.

---

## Python உதவிச் செயல்பாடுகள்

RetCode-களுடன் வேலை செய்ய `package/MetaRpcMT5/helpers/errors.py` module பல helper function-களை வழங்குகிறது:

### is_retcode_success()

RetCode வர்த்தகம் வெற்றிகரமாக நிறைவேறியதைக் குறிக்கிறதா என்பதை இந்த function சரிபார்க்கிறது.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# பயன்பாடு
if is_retcode_success(result.returned_code):
    print("வர்த்தகம் வெற்றிகரமாக முடிந்தது!")

# retcode == 10009 (TRADE_RETCODE_DONE) என்றால் மட்டுமே True-ஐத் திருப்பும்
```

### is_retcode_requote()

RetCode விலை மாற்றத்தைக் (requote) குறிக்கிறதா எனச் சரிபார்க்கிறது. அப்படியெனில் உடனே மீண்டும் முயற்சிக்கலாம்.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# பயன்பாடு
if is_retcode_requote(result.returned_code):
    print("விலை மாறிவிட்டது; மீண்டும் முயற்சிக்கிறது...")
    # புதுப்பிக்கப்பட்ட விலையுடன் மீண்டும் முயற்சிக்கவும்

# 10004 அல்லது 10020 என்றால் True-ஐத் திருப்பும்
```

### is_retcode_retryable()

RetCode தற்காலிகப் பிழையைக் குறிக்கிறதா எனச் சரிபார்க்கிறது. அப்படியெனில் சிறிது காத்திருந்து மீண்டும் முயற்சிக்கலாம்.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# பயன்பாடு
if is_retcode_retryable(result.returned_code):
    # இவை தற்காலிகப் பிழைகள்; சிறிது காத்திருந்து மீண்டும் முயற்சிக்கவும்
    await asyncio.sleep(2)
    # operation-ஐ மீண்டும் முயற்சிக்கவும்

# Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes ஆகியவற்றுக்கு True-ஐத் திருப்பும்
```

### get_retcode_message()

கொடுக்கப்பட்ட RetCode-க்கான விளக்கத்தைத் திருப்பும்.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# பயன்பாடு
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"பிழை: {get_retcode_message(result.returned_code)}")

# எந்த RetCode-க்கும் எளிதில் புரியும் விளக்கத்தைத் திருப்பும்
```

### check_retcode()

வழிகாட்டுதலுடன் வடிவமைக்கப்பட்ட message-ஐ அச்சிட்டு, செயல்பாடு வெற்றியடைந்தால் `True`-ஐத் திருப்பும்.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# பயன்பாடு
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"ஆர்டர் ticket எண்: {result.order}")

# பொதுவான பிழைகளுக்கான வழிகாட்டுதலுடன் வடிவமைக்கப்பட்ட message-ஐ அச்சிடும்
```

---

## பயன்பாட்டு எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: RetCode-ஐச் சரிபார்த்து order இடுதல்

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
    # MT5Account instance-ஐ உருவாக்குதல்
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 server-உடன் இணைதல்
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Service மற்றும் Sugar-ஐ உருவாக்குதல்
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Market BUY order இடுதல்
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # RetCode-ஐச் சரிபார்க்கவும்
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order opened successfully!")
            print(f"   Ticket எண்: #{result.order}")
            print(f"   வர்த்தக அளவு: {result.volume:.2f} lots")
            print(f"   விலை: {result.price:.5f}")
        else:
            print(f"[X] Order failed!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Description: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### எடுத்துக்காட்டு 2: பொதுவான பிழைகளைக் கையாளுதல் (if/elif statement)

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
    print(f"[OK] Order #{ticket} திறக்கப்பட்டது")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] பணம் போதவில்லை!")
        print("   தீர்வு: volume-ஐக் குறைக்கவும் அல்லது margin சேர்க்கவும்")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Market மூடப்பட்டுள்ளது")
        print("   தீர்வு: trading நேரத்தில் முயற்சிக்கவும்")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP market விலைக்கு மிக அருகில் உள்ளது")
        print("   தீர்வு: இடைவெளியை அதிகரிக்கவும் (StopLevel-ஐச் சரிபார்க்கவும்)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] தவறான volume")
        # Symbol வரம்புகளைப் பெறுதல்
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   குறைந்தபட்சம்: {symbol_info.volume_min:.2f}, "
              f"அதிகபட்சம்: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] விலை மாறிவிட்டது; மீண்டும் முயற்சிக்கிறது...")
        await asyncio.sleep(0.1)
        # Order-ஐ மீண்டும் அனுப்புதல்

    else:
        print(f"[X] பிழை: {e.mql_error_trade_description()}")
```

### எடுத்துக்காட்டு 3: தற்காலிகப் பிழைகளுக்கு மீண்டும் முயற்சித்தல்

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
    """பிழை ஏற்பட்டால் order-ஐத் தானாக மீண்டும் அனுப்புகிறது."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # வெற்றி
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote — உடனே மீண்டும் முயற்சிக்கவும்
            if is_retcode_requote(retcode):
                print(f"முயற்சி {attempt}-இல் Requote வந்தது; மீண்டும் முயற்சிக்கிறது...")
                await asyncio.sleep(0.1)
                continue

            # மீண்டும் முயற்சிக்கக்கூடிய பிழை — exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"முயற்சி {attempt}-இல் தற்காலிகப் பிழை; "
                      f"{wait_time} வினாடிகள் காத்திருக்கிறது...")
                await asyncio.sleep(wait_time)
                continue

            # நிரந்தரப் பிழை — மீண்டும் முயற்சிப்பதை நிறுத்தவும்
            raise RuntimeError(
                f"நிரந்தரப் பிழை: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # பிற பிழை (network போன்றவை)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# பயன்பாடு
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order இடப்பட்டது: #{ticket}")
except Exception as e:
    print(f"Order இட முடியவில்லை: {e}")
```

### எடுத்துக்காட்டு 4: check_retcode() பயன்படுத்துதல்

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode வடிவமைக்கப்பட்ட message-ஐ அச்சிட்டு, வெற்றி என்றால் True-ஐத் திருப்பும்
if check_retcode(result.returned_code, "Order placement"):
    print(f"ஆர்டர் ticket எண்: {result.order}")

# வெற்றியடைந்தால் கிடைக்கும் வெளியீடு:
#   [வெற்றி] ஆர்டர் இடப்பட்டது (RetCode: 10009)

# தோல்வியடைந்தால் கிடைக்கும் வெளியீடு (எ.கா., சந்தை மூடியிருந்தால்):
#   [தோல்வி] ஆர்டரை இட முடியவில்லை (RetCode: 10018)
#      Market is closed
#      சந்தை மூடியுள்ளது. வர்த்தக நேரத்தைச் சரிபாருங்கள்.
```

### எடுத்துக்காட்டு 5: சரிபார்த்து SL/TP-ஐ மாற்றுதல்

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
    print("[OK] SL/TP வெற்றிகரமாகப் புதுப்பிக்கப்பட்டது")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] புதிய SL/TP தற்போதைய மதிப்பே; மாற்றம் செய்யப்படவில்லை")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] SL/TP மூலமாகவோ கைமுறையாகவோ position ஏற்கெனவே மூடப்பட்டது")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] SL/TP இடைவெளி தவறாக உள்ளது")
        # Symbol-இன் stop level-ஐப் பெறுதல்
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   குறைந்தபட்ச இடைவெளி: {symbol_info.spread} points")

    else:
        print(f"[X] மாற்றம் தோல்வியடைந்தது: {get_retcode_message(retcode)}")
```

---

## சிறந்த நடைமுறைகள்

### செய்ய வேண்டியவை:

1. ஒவ்வொரு trading operation-க்குப் பிறகும் **returned_code-ஐச் சரிபார்க்கவும்**.
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # வெற்றி
       pass
   ```

2. Code-ஐ எளிமையாக வைத்திருக்க **helper function-களைப் பயன்படுத்துங்கள்**.
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. Requote code-கள் (10004, 10020) வந்தால் **மீண்டும் முயற்சிக்கவும்**.
   ```python
   if is_retcode_requote(retcode):
       # புதுப்பிக்கப்பட்ட விலையுடன் மீண்டும் முயற்சிக்கவும்
       pass
   ```

4. 10019 பிழையைத் தவிர்க்க **வர்த்தகத்திற்கு முன் margin-ஐச் சரிபார்க்கவும்**.
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Margin போதவில்லை!")
   ```

### ❌ செய்யக்கூடாதவை:

1. **returned_code-ஐப் புறக்கணிக்காதீர்கள்** — exception-ஐ மட்டும் கையாள்வது போதாது.
   ```python
   # ❌ தவறு — ஆபத்தானது! வெற்றிபோல் தெரிந்தாலும் வர்த்தகம் தோல்வியடைந்திருக்கலாம்.
   try:
       result = await service.place_order(request)
       print(f"ஆர்டர்: {result.order}")  # ← வேண்டாம்! வர்த்தகம் தோல்வியடைந்தால் இது 0 ஆக இருக்கலாம்.
       # RetCode-ஐச் சரிபார்க்காவிட்டால் தோல்வி தெரியாமல் போகலாம்.
   except ApiError:
       pass

   # ✅ சரி — returned_code-ஐ எப்போதும் சரிபார்க்கவும்
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # இப்போது வர்த்தகம் வெற்றி பெற்றதை உறுதியாக அறியலாம்
           print(f"ஆர்டர்: {result.order}")
       else:
           # வர்த்தகம் தோல்வியடைந்தது — பிழையைக் கையாளவும்
           print(f"தோல்வி: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API அல்லது இணைப்புப் பிழையைக் கையாளவும்
       print(f"API பிழை: {e}")
   ```

2. **Magic number-களைப் பயன்படுத்தாதீர்கள்** — constant-களைப் பயன்படுத்துங்கள்.
   ```python
   # தவறு:
   if retcode == 10009: ...

   # சரி:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. நிரந்தரப் பிழைகளுக்கு (margin போதாமை, market மூடப்பட்டிருத்தல்) **மீண்டும் முயற்சிக்காதீர்கள்**.
   ```python
   # is_retcode_retryable() மூலம் சரிபார்க்கவும்
   if is_retcode_retryable(retcode):
       # மீண்டும் முயற்சிக்கலாம்
       pass
   ```

4. **Exception வரவில்லை என்பதற்காக வெற்றி எனக் கருதாதீர்கள்.**
   ```python
   # Exception மற்றும் RetCode இரண்டையும் சரிபார்க்க வேண்டும்
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # பிழையைக் கையாளவும்
       pass
   ```

---

## ℹ️ விரைவு குறிப்பு அட்டவணை

| வகை | RetCode-கள் | செய்ய வேண்டியது |
|----------|----------|--------|
| **வெற்றி** | 10008, 10009, 10010 | வழக்கம்போல் தொடருங்கள் |
| **Requote** | 10004, 10020 | உடனே மீண்டும் முயற்சிக்கவும் |
| **தற்காலிகம்** | 10012, 10021, 10024, 10028, 10029, 10031 | சிறிது காத்திருந்து மீண்டும் முயற்சிக்கவும் |
| **சரிபார்ப்பு** | 10013-10016, 10022, 10030, 10035, 10038 | அளவுருக்களைச் சரிசெய்யுங்கள் |
| **கட்டுப்பாடுகள்** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Trading நிலைமைகளைச் சரிபார்க்கவும் |
| **வரம்புகள்** | 10019, 10033, 10034, 10040 | Volume அல்லது position எண்ணிக்கையைக் குறைக்கவும் |
| **நிலை** | 10023, 10025, 10036, 10039 | தற்போதைய நிலையைச் சரிபார்க்கவும் |
| **நிராகரிப்பு** | 10006, 10007, 10041 | Request-ஐச் சரிபார்க்கவும் |
| **தொழில்நுட்பம்** | 10011 | Support-ஐத் தொடர்புகொள்ளவும் |

---

## Constant-களுக்கான குறிப்பு

RetCode constant-கள் அனைத்தும் `package/MetaRpcMT5/helpers/errors.py`-இல் வரையறுக்கப்பட்டுள்ளன:

```python
# வெற்றி code-கள்
TRADE_RETCODE_SUCCESS = 0           # பொதுவான வெற்றி; அரிதாகப் பயன்படுத்தப்படும் — DONE-ஐ விரும்பிப் பயன்படுத்தவும்
TRADE_RETCODE_DONE = 10009          # Request வெற்றிகரமாக முடிந்தது
TRADE_RETCODE_DONE_PARTIAL = 10010  # Request-இன் ஒரு பகுதி மட்டுமே முடிந்தது
TRADE_RETCODE_PLACED = 10008        # Order இடப்பட்டது (pending order செயல்படுத்தப்பட்டது)

# Requote code-கள்
TRADE_RETCODE_REQUOTE = 10004       # விலை மாறியது; மீண்டும் முயற்சிக்க வேண்டும்
TRADE_RETCODE_PRICE_CHANGED = 10020 # விலை மாறியது (requote போன்றது)

# Request நிராகரிப்பு code-கள்
TRADE_RETCODE_REJECT = 10006        # Server request-ஐ நிராகரித்தது
TRADE_RETCODE_CANCEL = 10007        # Trader request-ஐ ரத்து செய்தார்
TRADE_RETCODE_INVALID_REQUEST = 10013       # தவறான request
TRADE_RETCODE_INVALID_VOLUME = 10014        # Request-இல் தவறான volume
TRADE_RETCODE_INVALID_PRICE = 10015         # Request-இல் தவறான விலை
TRADE_RETCODE_INVALID_STOPS = 10016         # தவறான stop (SL/TP விலைக்கு மிக அருகில் உள்ளது)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Order-இன் காலாவதி தேதி தவறு
TRADE_RETCODE_INVALID_FILL = 10030          # தவறான order filling வகை
TRADE_RETCODE_INVALID_ORDER = 10035         # தவறான அல்லது தடைசெய்யப்பட்ட order வகை
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # தவறான close volume

# பழைய பதிப்புகளுடன் இணக்கத்திற்கான alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Trading கட்டுப்பாட்டுக் code-கள்
TRADE_RETCODE_TRADE_DISABLED = 10017    # Trading முடக்கப்பட்டுள்ளது
TRADE_RETCODE_MARKET_CLOSED = 10018     # Market மூடப்பட்டுள்ளது
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Server autotrading-ஐ முடக்கியுள்ளது
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Client terminal autotrading-ஐ முடக்கியுள்ளது
TRADE_RETCODE_ONLY_REAL = 10032         # Live account-களில் மட்டுமே இந்தச் செயலைச் செய்யலாம்
TRADE_RETCODE_LONG_ONLY = 10042         # Long position-கள் மட்டுமே அனுமதி
TRADE_RETCODE_SHORT_ONLY = 10043        # Short position-கள் மட்டுமே அனுமதி
TRADE_RETCODE_CLOSE_ONLY = 10044        # Position-ஐ மூடும் செயல்பாடுகள் மட்டுமே அனுமதி
TRADE_RETCODE_FIFO_CLOSE = 10045        # FIFO விதிப்படி மட்டுமே position-ஐ மூடலாம்
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # எதிர்திசை position-கள் தடைசெய்யப்பட்டுள்ளன (hedging முடக்கப்பட்டுள்ளது)

# வள வரம்புக் code-கள்
TRADE_RETCODE_NO_MONEY = 10019          # பணம் போதவில்லை (margin பற்றாக்குறை)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Pending order-களின் எண்ணிக்கை வரம்பை எட்டியது
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Order மற்றும் position-களின் volume வரம்பை எட்டியது
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # திறந்த position-களின் எண்ணிக்கை வரம்பை எட்டியது

# தொழில்நுட்பச் சிக்கல் code-கள்
TRADE_RETCODE_ERROR = 10011             # Request செயலாக்கப் பிழை
TRADE_RETCODE_TIMEOUT = 10012           # நேரம் முடிந்ததால் request ரத்து செய்யப்பட்டது
TRADE_RETCODE_NO_QUOTES = 10021         # Request-ஐச் செயல்படுத்த quote இல்லை
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # மிகக் குறுகிய நேரத்தில் அதிக request-கள்
TRADE_RETCODE_LOCKED = 10028            # செயலாக்கத்திற்காக request lock செய்யப்பட்டுள்ளது
TRADE_RETCODE_FROZEN = 10029            # Order அல்லது position தற்காலிகமாக முடக்கப்பட்டுள்ளது
TRADE_RETCODE_NO_CONNECTION = 10031     # Trading server-உடன் இணைப்பு இல்லை

# பழைய பதிப்புகளுடன் இணக்கத்திற்கான alias-கள்
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# நிலை மேலாண்மைக் code-கள்
TRADE_RETCODE_ORDER_CHANGED = 10023     # Request செயல்படும்போது order நிலை மாறியது
TRADE_RETCODE_NO_CHANGES = 10025        # Request-இல் மாற்றம் இல்லை
TRADE_RETCODE_POSITION_CLOSED = 10036   # கொடுக்கப்பட்ட ID-யுள்ள position ஏற்கெனவே மூடப்பட்டது
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # இந்த position-க்கு close order ஏற்கெனவே உள்ளது
TRADE_RETCODE_REJECT_CANCEL = 10041     # Pending order செயல்படுத்தல் நிராகரிக்கப்பட்டு ரத்து செய்யப்பட்டது
```


## வர்த்தக முடிவு தெரியாத நிலை (transport failure)

`order_send`, `order_modify`, `order_close` போன்ற trading call-கள் **request terminal-ஐ ஏற்கெனவே சென்றடைந்திருக்கக்கூடிய நிலையில்**, **transport** மட்டத்தில் தோல்வியடையலாம் (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` அல்லது `INTERNAL`). அதே request-ஐ மீண்டும் அனுப்பினால் **ஒரே வர்த்தகம் இருமுறை** நடைபெறக்கூடும். எனவே SDK தானாக retry செய்யாது; அதற்குப் பதிலாக `TradeOutcomeUnknownError` எழுப்பும். வர்த்தகம் செய்யாத read-only call-களுக்கு retry/reconnect வழக்கம்போல் தானாக நடைபெறும்.

`TradeOutcomeUnknownError` என்பது `ApiError`-உம் (`error_code` மதிப்பு `"TRADE_OUTCOME_UNKNOWN"`) `grpc.aio.AioRpcError`-உம் ஆகும். அதன் `code()` / `details()`-இல் முதலில் ஏற்பட்ட transport நிலை இருக்கும்; எனவே `except ApiError`, `except grpc.RpcError` இரண்டிலும் இதைக் கையாளலாம். தோல்வியடைந்த call-இன் பெயர் `operation` attribute-இல் இருக்கும்.

ஆர்டர் ஏற்கெனவே நிறைவேறியிருக்கலாம். முதலில் `order_history`, `opened_orders` மூலம் அதன் நிலையைச் சரிபாருங்கள். வர்த்தகம் நடைபெறவில்லை என்று உறுதி செய்த பிறகே அதே கோரிக்கையை மீண்டும் அனுப்புங்கள்.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Request terminal-ஐ அடைந்திருக்கக்கூடிய பிறகு transport தோல்வியடைந்தது — மீண்டும் அனுப்ப வேண்டாம்.
    # Retry செய்வதற்கு முன் order_history / opened_orders-ஐச் சரிபார்க்கவும்.
    print(f"{e.operation} செயல்பாட்டின் முடிவு தெரியவில்லை: {e.code()} {e.details()}")
```
