# MT5 return code (RetCode) ကိုးကားချက် - Python

## 🛡️ RetCode ဆိုတာ ဘာလဲ

**RetCode** (return code) က အရောင်းအဝယ် လုပ်ဆောင်ချက် တစ်ခု အကောင်အထည် ပေါ်ပြီးရင် MT5 terminal ပြန်ပေးတဲ့ အခြေအနေ ကုဒ် ပါ။ အောင်မြင်မှု ဒါမှမဟုတ် ကျရှုံးရတဲ့ အကြောင်း ကို ပြပါတယ်။

RetCode က **အရောင်းအဝယ် မက်သဒ် မှာပဲ ပေါ်ပါတယ်**။ အရောင်းအဝယ် လုပ်ဆောင်ချက် ပဲ broker ကို ဖြတ်ပြီး အကြောင်းအမျိုးမျိုး (margin မလုံလောက်၊ ဈေး မမှန်၊ ဈေးကွက် ပိတ် စသည်) ကြောင့် ပယ်ခံရနိုင်ပါတယ်။

### အမြန် ဥပမာ: RetCode ကို မှန်ကန်စွာ ကိုင်ခြင်း

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# order တင်
result = await service.place_order(request)

# ✅ returned_code ကို အမြဲ အတိအကျ စစ်
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ အရောင်းအဝယ် အောင်ပြီ! order #{result.order}")
else:
    print(f"✗ အရောင်းအဝယ် မအောင်ဘူး: {get_retcode_message(result.returned_code)}")
    # ဥပမာ: "Insufficient funds" (10019) သို့မဟုတ် "Market closed" (10018)
```

**အဓိက အချက်:** ခြွင်းချက် မရှိ = API အလုပ်လုပ်တယ်။ **အရောင်းအဝယ် အောင်မြင်သလား** သိဖို့ **RetCode စစ်ပါ**။

---

## RetCode ရင်းမြစ်

RetCode က တရားဝင် MetaQuotes စာရွက်စာတမ်း ထဲ သတ်မှတ်ထားတဲ့ **ပုံမှန် MQL5 ကုဒ်** ပါ။

**MQL5 စာရွက်စာတမ်း**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

ဒီ ကုဒ်တွေက:

- **ဘာသာစကား အားလုံးမှာ တူ** (C#၊ Python၊ Java၊ Node.js၊ Go၊ PHP)
- **MT5 terminal နဲ့ တူ** - အရောင်းအဝယ် server ကနေ တိုက်ရိုက် ပြန်လာ
- **protobuf ထဲ သတ်မှတ်** - အရောင်းအဝယ် ရလဒ် ဖွဲ့စည်းပုံ ထဲ `returned_code` ဆိုတဲ့ `uint32` field အဖြစ် ပြန်လာ
- **Python ကိန်းသေ အဖြစ် ရ** - `package/MetaRpcMT5/helpers/errors.py` ထဲ သတ်မှတ်

---

## 📥 API မှာ RetCode ဘယ်နေရာ သုံးသလဲ

position ဒါမှမဟုတ် order ကို ပြင်တဲ့ **အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး** မှာ RetCode ပြန်လာပါတယ်။

### 1. OrderSend (order ဖွင့်ခြင်း)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API သုံး
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] order ဖွင့်ပြီး: #{ticket}")
except ApiError as e:
    # RetCode ပါတဲ့ အရောင်းအဝယ် အမှား လား စစ်
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"ဖော်ပြချက်: {e.mql_error_trade_description()}")

# Service API သုံး (အလယ်အဆင့်)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] order ဖွင့်ပြီး! ticket: {result.order}")
else:
    print(f"[X] order မအောင်ဘူး: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP ပြင်ခြင်း)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API သုံး
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP ပြင်တာ အောင်တယ်")
except ApiError as e:
    print(f"[X] ပြင်တာ မအောင်ဘူး: {e.mql_error_trade_description()}")

# Service API သုံး
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP ပြင်တာ အောင်တယ်")
else:
    print(f"[X] ပြင်တာ မအောင်ဘူး: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (position ပိတ်ခြင်း)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API သုံး
try:
    await sugar.close_position(ticket)
    print("[OK] position ပိတ်ပြီး")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] position ပိတ်ပြီးသား")
    else:
        print(f"[X] ပိတ်တာ မအောင်ဘူး: {e}")

# Service API သုံး
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] position ပိတ်ပြီး")
```

---

## 👁️ RetCode က ဘာလို့ အရောင်းအဝယ် မက်သဒ် မှာပဲ ရှိသလဲ

**အချက်အလက် မက်သဒ်** (ဈေး၊ symbol၊ လက်ကျန် ယူခြင်း) က **RetCode မပြန်ပါ**။ အကြောင်းက:

- broker ကို မဖြတ်ပါ
- "ပယ်" လို့ မရပါ - ဒေတာ ရှိမယ်၊ ဒါမှမဟုတ် gRPC အမှား ရှိမယ်
- terminal ထဲက ဒေသတွင်း ဒေတာ နဲ့ အလုပ်လုပ်ပါတယ်

**အရောင်းအဝယ် မက်သဒ်** က RetCode ပြန်ပါတယ်။ အကြောင်းက:

- တောင်းဆိုမှု ကို အရောင်းအဝယ် server ကနေ broker ဆီ ပို့ပါတယ်
- broker က margin၊ symbol စည်းမျဉ်း၊ အရောင်းအဝယ် အချိန်၊ ကန့်သတ် ကို စစ်ပါတယ်
- broker က အကြောင်း ဒါဇင်ချီ နဲ့ ပယ်နိုင်ပါတယ်
- အကြောင်း တစ်ခုစီမှာ ကိုယ်ပိုင် ကုဒ် ရှိပါတယ်

---

## RetCode စာရင်း အစုံ

### အောင်မြင် ကုဒ်

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | ဘယ်အချိန် ပြန်လာသလဲ |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **တောင်းဆိုမှု အောင်မြင်စွာ ပြီး** | market order ဖွင့်/ပိတ် |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **တစ်စိတ်တစ်ပိုင်း အကောင်အထည်** | volume တစ်စိတ်တစ်ပိုင်း ပဲ ဖြည့် |
| **10008** | `TRADE_RETCODE_PLACED` | **pending order တင်ပြီး** | Limit/Stop order တင်ပြီး |

### Requote ကုဒ် (ပြန်ကြိုးစားဖို့ အကြံပြု)

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | လုပ်ဆောင်ချက် |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | ဈေး ပြောင်းသွား၊ တောင်းဆိုမှု ပြန်ကြိုးစားပါ |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **ဈေး ပြောင်း** | requote နဲ့ ဆင်၊ ပြန်ကြိုးစားပါ |

**helper function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # ဈေး အသစ် နဲ့ ပြန်ကြိုးစား
    pass
```

### ⚠️ တောင်းဆိုမှု စစ်ဆေး အမှား

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | အဖြစ်များတဲ့ အကြောင်းရင်း |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **တောင်းဆိုမှု မမှန်** | ပါရာမီတာ မမှန် |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **volume မမှန်** | volume < MinVolume သို့ > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **ဈေး မမှန်** | ဈေး က symbol စည်းမျဉ်း နဲ့ မကိုက် |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **stop မမှန်** | SL/TP က ဈေး နဲ့ အရမ်းနီး (StopLevel စစ်ပါ) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **သက်တမ်းကုန် မမှန်** | သက်တမ်းကုန် အချိန် မမှန် |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **order ဖြည့်အမျိုးအစား မမှန်** | ဖြည့်အမျိုးအစား ခွင့်မပြု |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **order အမျိုးအစား မမှန်** | symbol အတွက် order အမျိုးအစား တားထား |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **ပိတ် volume မမှန်** | ပိတ် volume က position volume ထက် ကျော် |

### 🚫 အရောင်းအဝယ် ကန့်သတ်

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | အကြောင်းရင်း |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **အရောင်းအဝယ် ပိတ်ထား** | symbol အတွက် အရောင်းအဝယ် ပိတ်ထား |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **ဈေးကွက် ပိတ်** | အရောင်းအဝယ် အချိန် ပြင်ပ |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **server က အလိုအလျောက် အရောင်းအဝယ် ပိတ်** | server က အလိုအလျောက် အရောင်းအဝယ် ပိတ်ထား |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **client က အလိုအလျောက် အရောင်းအဝယ် ပိတ်** | terminal က အလိုအလျောက် အရောင်းအဝယ် ပိတ်ထား |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **အကောင့် အစစ် ပဲ** | demo ပေါ်မှာ လုပ်လို့ မရ |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **long position ပဲ ခွင့်ပြု** | short position တားထား |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **short position ပဲ ခွင့်ပြု** | long position တားထား |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **position ပိတ်တာ ပဲ ခွင့်ပြု** | position အသစ် ဖွင့်တာ တားထား |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **FIFO စည်းမျဉ်း နဲ့ ပဲ ပိတ်ရ** | FIFO စည်းမျဉ်း ကျင့်သုံး |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **ဆန့်ကျင်ဘက် position တား** | hedging ပိတ်ထား |

### 💰 အရင်းအမြစ် ကန့်သတ်

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | ဖြေရှင်းနည်း |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **ငွေ မလုံလောက်** | free margin စစ်ပါ |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **pending order ကန့်သတ်** | pending order တချို့ ပိတ်ပါ |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **volume ကန့်သတ်** | position volume လျှော့ပါ |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **position ကန့်သတ်** | position တချို့ ပိတ်ပါ |

### 🔄 နည်းပညာ ပြဿနာ (ပြန်ကြိုးစားနိုင်)

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | ပြန်ကြိုးစားနိုင်သလား |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **လုပ်ဆောင်ချက် အမှား** | မရ |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **တောင်းဆိုမှု timeout** | ရ |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **ဈေး မရှိ** | ရ |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **နှုန်း ကန့်သတ်** | ရ (နှောင့်နှေးပြီး) |
| **10028** | `TRADE_RETCODE_LOCKED` | **တောင်းဆိုမှု လုပ်နေလို့ ပိတ်ထား** | ရ |
| **10029** | `TRADE_RETCODE_FROZEN` | **order သို့ position အေးခဲ** | ရ |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **ချိတ်ဆက်မှု မရှိ** | ရ |

**helper function:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # ကြာချိန် တိုးပြီး ပြန်ကြိုးစားလို့ အန္တရာယ်ကင်း
    await asyncio.sleep(2)
    # လုပ်ဆောင်ချက် ပြန်ကြိုးစား...
```

### အခြေအနေ စီမံခြင်း

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | အဓိပ္ပာယ် |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **order အခြေအနေ ပြောင်း** | order ကို ပြင်ပြီး/ပိတ်ပြီး ဖြစ်နေ |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **ပြောင်းလဲမှု မရှိ** | ပါရာမီတာ အသစ် = လက်ရှိ ပါရာမီတာ |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **position ပိတ်ပြီး** | position မရှိတော့ |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **ပိတ် order ရှိပြီး** | position volume ထက် ပိုပိတ်လို့ မရ |

### ❌ ပယ်ခံရ ကုဒ်

| ကုဒ် | Python ကိန်းသေ | ဖော်ပြချက် | အကြောင်းရင်း |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **တောင်းဆိုမှု ပယ်** | broker ပယ် |
| **10007** | `TRADE_RETCODE_CANCEL` | **တောင်းဆိုမှု ပယ်ဖျက်** | ကုန်သည် ပယ်ဖျက် |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **pending order အသက်သွင်း ပယ်** | အသက်သွင်း ပယ်ပြီး ပယ်ဖျက် |

---

## ဗဟို အမှား ကိုင်တွယ်သူ (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 က RetCode နဲ့ လုပ်ရတာ လွယ်အောင် ဗဟို အမှား ကိုင်တွယ် module** ပေးပါတယ်။

return code ကို လက်နဲ့ စစ်ပြီး ကိုယ့် အမှား စာ တစ်ခုချင်း ရေးမယ့် အစား `package/MetaRpcMT5/helpers/errors.py` ထဲက helper function ကို သုံးနိုင်ပါတယ်။

### အထဲမှာ ဘာပါသလဲ

module ထဲမှာ:

- **RetCode ကိန်းသေ အားလုံး** (ဥပမာ `TRADE_RETCODE_DONE`၊ `TRADE_RETCODE_NO_MONEY`)

- return code စစ်တဲ့ **helper function** (`is_retcode_success`၊ `is_retcode_requote` စသည်)

- RetCode အားလုံး အတွက် **လူဖတ်လို့ရတဲ့ အမှား စာ**

- အဖြစ်များတဲ့ အခြေအနေ အတွက် **အဆင်သင့် အမှား ကိုင်တွယ်နည်း**

### ဘာလို့ သုံးသင့်လဲ

✅ **မှော်ကိန်း မလို** - `10009`၊ `10019` အစား နာမည်ပေး ကိန်းသေ သုံးပါ

✅ **အမှား ဖော်ပြချက် အလိုအလျောက်** - RetCode ဘယ်ဟာမဆို လူဖတ်လို့ရတဲ့ စာ ရပါ

✅ **အုပ်စု ခွဲ ဉာဏ်ရှိ** - requote၊ ပြန်ကြိုးစားနိုင်တဲ့ အမှား စသည် ကို လွယ်လွယ် ခွဲပါ

✅ **အမှား ကိုင်တွယ်ပုံ တစ်သမတ်** - ပရောဂျက် တစ်ခုလုံးမှာ နည်း အတူတူ သုံးပါ

### RetCode ကို ဘယ်အချိန် တိတိကျကျ စစ်မလဲ

**အရေးကြီး:** အရောင်းအဝယ် လုပ်ဆောင်ချက် တိုင်း ပြီးရင် `returned_code` ကို **တိတိကျကျ စစ်ရပါမယ်**။

```python
# ❌ မှား - ခြွင်းချက် ပဲ ဖမ်းတာ မလုံလောက်!
try:
    result = await service.place_order(request)
    print(f"order တင်ပြီး: {result.order}")  # ← ဒါက အောင်တယ် လို့ မဆိုလို!
except ApiError as e:
    print(f"အမှား: {e}")

# ✅ မှန် - returned_code ကို အမြဲ စစ်
try:
    result = await service.place_order(request)

    # RetCode ကို အတိအကျ စစ်ရမယ်
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ order တင်ပြီး: {result.order}")
    else:
        print(f"✗ order မအောင်ဘူး: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API အမှား: {e}")
```

**ဘာလို့လဲ**

- ခြွင်းချက် မရှိ ဆိုတာ **API ခေါ်ဆိုမှု အောင်မြင်** (ချိတ်ဆက်မှု OK၊ terminal ဖြေ) လို့ အဓိပ္ပာယ်

- **အရောင်းအဝယ် အောင်မြင်** လို့ အဓိပ္ပာယ် **မရ** (broker ပယ်ထားနိုင်)

- **အရောင်းအဝယ် ရလဒ် အစစ်** သိဖို့ `returned_code` စစ်ရပါမယ်

---

## Python helper လုပ်ဆောင်ချက်

`package/MetaRpcMT5/helpers/errors.py` module က RetCode နဲ့ လုပ်ဖို့ helper function ပေးပါတယ်။

### is_retcode_success()

RetCode က အရောင်းအဝယ် အောင်မြင်မှု ပြသလား စစ်ပါတယ်။

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# သုံးပုံ
if is_retcode_success(result.returned_code):
    print("အရောင်းအဝယ် အောင်ပြီ!")

# retcode == 10009 (TRADE_RETCODE_DONE) ဆိုမှ True ပြန်
```

### is_retcode_requote()

RetCode က ဈေးပြောင်း (requote) လား စစ်ပါတယ် - ချက်ချင်း ပြန်ကြိုးစားလို့ ရပါတယ်။

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# သုံးပုံ
if is_retcode_requote(result.returned_code):
    print("ဈေး ပြောင်းသွားတယ်၊ ပြန်ကြိုးစားနေတယ်...")
    # ဈေး အသစ် နဲ့ ပြန်ကြိုးစား

# 10004 သို့မဟုတ် 10020 ဆိုရင် True ပြန်
```

### is_retcode_retryable()

RetCode က ယာယီ အမှား လား စစ်ပါတယ် - နှောင့်နှေးပြီး ပြန်ကြိုးစားလို့ ရပါတယ်။

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# သုံးပုံ
if is_retcode_retryable(result.returned_code):
    # ဒီ အမှား တွေ ယာယီ၊ နှောင့်နှေးပြီး ပြန်ကြိုးစား
    await asyncio.sleep(2)
    # လုပ်ဆောင်ချက် ပြန်ကြိုးစား

# Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes ဆိုရင် True ပြန်
```

### get_retcode_message()

RetCode ဘယ်ဟာမဆို အတွက် လူဖတ်လို့ရတဲ့ ဖော်ပြချက် ပြန်ပေးပါတယ်။

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# သုံးပုံ
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"အမှား: {get_retcode_message(result.returned_code)}")

# RetCode ဘယ်ဟာမဆို အတွက် ဖတ်လို့ရတဲ့ ဖော်ပြချက် ပြန်
```

### check_retcode()

အကြံ ပါတဲ့ စာ ပုံစံချပြီး ထုတ်ပါတယ်။ အောင်မြင်ရင် `True` ပြန်ပေးပါတယ်။

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# သုံးပုံ
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"order ticket: {result.order}")

# ပုံစံချထားတဲ့ စာ နဲ့ အဖြစ်များတဲ့ အမှား အတွက် အရိပ်အမြွက် ထုတ်
```

---

## အသုံး ဥပမာ

### ဥပမာ ၁: RetCode စစ်ပြီး အခြေခံ order တင်ခြင်း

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
    # MT5Account instance ဆောက်
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 server ချိတ်
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # service နဲ့ sugar ဆောက်
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # ဈေးကွက် BUY order တင်
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # ဈေးကွက် order
        )

        result = await service.place_order(request)

        # RetCode စစ်
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] order ဖွင့်တာ အောင်တယ်!")
            print(f"   ticket: #{result.order}")
            print(f"   volume: lot {result.volume:.2f}")
            print(f"   ဈေး: {result.price:.5f}")
        else:
            print(f"[X] order မအောင်ဘူး!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   ဖော်ပြချက်: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### ဥပမာ ၂: အဖြစ်များတဲ့ အမှား ကိုင်ခြင်း (if/elif)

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
    print(f"[OK] order #{ticket} ဖွင့်ပြီး")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] ငွေ မလုံဘူး!")
        print("   ဖြေရှင်းချက်: volume လျှော့၊ ဒါမှမဟုတ် margin ထပ်ထည့်")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] ဈေးကွက် ပိတ်နေတယ်")
        print("   ဖြေရှင်းချက်: အရောင်းအဝယ် အချိန် မှာ စမ်း")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP က ဈေး နဲ့ အရမ်းနီး")
        print("   ဖြေရှင်းချက်: အကွာအဝေး တိုး (StopLevel စစ်)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] volume မမှန်ဘူး")
        # symbol ကန့်သတ် ယူ
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   အနည်းဆုံး: {symbol_info.volume_min:.2f}, "
              f"အများဆုံး: {symbol_info.volume_max:.2f}, "
              f"အဆင့်: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] ဈေး ပြောင်းသွားတယ်၊ ပြန်ကြိုးစားနေတယ်...")
        await asyncio.sleep(0.1)
        # order ပြန်ကြိုးစား

    else:
        print(f"[X] အမှား: {e.mql_error_trade_description()}")
```

### ဥပမာ ၃: ယာယီ အမှား အတွက် ပြန်ကြိုးစားနည်း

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
    """order ကို အလိုအလျောက် ပြန်ကြိုးစားပြီး တင်တယ်။"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # အောင်
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - ချက်ချင်း ပြန်ကြိုးစား
            if is_retcode_requote(retcode):
                print(f"requote၊ ကြိုးစားချက် {attempt}၊ ပြန်ကြိုးစားနေတယ်...")
                await asyncio.sleep(0.1)
                continue

            # ပြန်ကြိုးစားလို့ရတဲ့ အမှား - ကြာချိန် တိုး
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"ယာယီ အမှား၊ ကြိုးစားချက် {attempt}၊ "
                      f"{wait_time} စက္ကန့် စောင့်နေတယ်...")
                await asyncio.sleep(wait_time)
                continue

            # အမြဲတမ်း အမှား - ပြန်မကြိုးစားတော့
            raise RuntimeError(
                f"အမြဲတမ်း အမှား: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # တခြား အမှား (ကွန်ရက် စသည်)
            raise

    raise RuntimeError(f"ကြိုးစားချက် {max_retries} ခု ပြီးလို့ မအောင်မြင်နိုင်")

# သုံးပုံ
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"order တင်ပြီး: #{ticket}")
except Exception as e:
    print(f"order တင်တာ မအောင်ဘူး: {e}")
```

### ဥပမာ ၄: check_retcode() သုံးခြင်း

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode က ပုံစံချထားတဲ့ စာ ထုတ်ပြီး အောင်ရင် True ပြန်
if check_retcode(result.returned_code, "Order placement"):
    print(f"order ticket: {result.order}")

# အောင်ရင် ထွက်တဲ့ စာ:
#   [OK] Order placement successful (RetCode: 10009)

# မအောင်ရင် ထွက်တဲ့ စာ (ဥပမာ ဈေးကွက် ပိတ်):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### ဥပမာ ၅: စစ်ပြီး SL/TP ပြင်ခြင်း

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
    print("[OK] SL/TP အပ်ဒိတ် အောင်တယ်")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP အသစ် က အခု နဲ့ အတူတူ၊ ဘာမှ မလုပ်ဘူး")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] position ကို SL/TP ဒါမှမဟုတ် လက်နဲ့ ပိတ်ပြီးသား")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] SL/TP အကွာအဝေး မမှန်ဘူး")
        # symbol stop အဆင့် ယူ
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   အနည်းဆုံး အကွာအဝေး: {symbol_info.spread} point")

    else:
        print(f"[X] ပြင်တာ မအောင်ဘူး: {get_retcode_message(retcode)}")
```

---

## ကောင်းမွန်တဲ့ အလေ့အကျင့်

### လုပ်ပါ:

1. **အရောင်းအဝယ် လုပ်ဆောင်ချက် ပြီးရင် returned_code အမြဲ စစ်ပါ**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # အောင်
       pass
   ```

2. **ကုဒ် သန့်အောင် helper function သုံးပါ**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **requote ကို ပြန်ကြိုးစားပါ** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # ဈေး အသစ် နဲ့ ပြန်ကြိုးစား
       pass
   ```

4. **10019 မဖြစ်အောင် အရောင်းအဝယ် မလုပ်ခင် margin စစ်ပါ**
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("margin မလုံဘူး!")
   ```

### ❌ မလုပ်ပါနဲ့:

1. **returned_code ကို လျစ်လျူမရှုပါနဲ့** - ခြွင်းချက် ပဲ ဖမ်းတာ မလုံလောက်ပါ
   ```python
   # ❌ မှား - အန္တရာယ်! အောင်သလို ပုံပေါ်ပေမယ့် အရောင်းအဝယ် မအောင်မြင်နိုင်!
   try:
       result = await service.place_order(request)
       print(f"order: {result.order}")  # ← မဟုတ်! အရောင်းအဝယ် မအောင်မြင်ရင် ဒါ 0 ဖြစ်နိုင်
       # RetCode မစစ်ရင် ကျရှုံးတာ တိတ်တိတ် ဖြစ်!
   except ApiError:
       pass

   # ✅ မှန် - returned_code ကို အမြဲ စစ်
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # အခု အရောင်းအဝယ် အောင်ကြောင်း သိပြီ
           print(f"order: {result.order}")
       else:
           # အရောင်းအဝယ် မအောင်မြင် - အမှား ကိုင်
           print(f"မအောင်ဘူး: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API/ချိတ်ဆက်မှု အမှား ကိုင်
       print(f"API အမှား: {e}")
   ```

2. **မှော်ကိန်း မသုံးပါနဲ့** - ကိန်းသေ သုံးပါ
   ```python
   # မှား:
   if retcode == 10009: ...

   # မှန်:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **အမြဲတမ်း အမှား ကို ပြန်မကြိုးစားပါနဲ့** (margin မလုံလောက်၊ ဈေးကွက် ပိတ်)
   ```python
   # စစ်ဖို့ is_retcode_retryable() သုံး
   if is_retcode_retryable(retcode):
       # ပြန်ကြိုးစားလို့ အန္တရာယ်ကင်း
       pass
   ```

4. **ခြွင်းချက် မရှိ = အောင်မြင် လို့ မယူဆပါနဲ့**
   ```python
   # ခြွင်းချက် ရော RetCode ရော စစ်ရမယ်
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"အရောင်းအဝယ် မအောင်မြင်နိုင်: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # အမှား ကိုင်
       pass
   ```

---

## ℹ️ အမြန် ကိုးကား ဇယား

| အုပ်စု | RetCode | လုပ်ဆောင်ချက် |
|----------|----------|--------|
| **အောင်မြင်** | 10008, 10009, 10010 | ပုံမှန် ဆက်ပါ |
| **Requote** | 10004, 10020 | ချက်ချင်း ပြန်ကြိုးစားပါ |
| **ယာယီ** | 10012, 10021, 10024, 10028, 10029, 10031 | နှောင့်နှေးပြီး ပြန်ကြိုးစားပါ |
| **စစ်ဆေးမှု** | 10013-10016, 10022, 10030, 10035, 10038 | ပါရာမီတာ ပြင်ပါ |
| **ကန့်သတ်** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | အရောင်းအဝယ် အခြေအနေ စစ်ပါ |
| **အကန့်** | 10019, 10033, 10034, 10040 | volume/position လျှော့ပါ |
| **အခြေအနေ** | 10023, 10025, 10036, 10039 | လက်ရှိ အခြေအနေ စစ်ပါ |
| **ပယ်ခံရ** | 10006, 10007, 10041 | တောင်းဆိုမှု စစ်ပါ |
| **နည်းပညာ** | 10011 | အထောက်အပံ့ ကို ဆက်သွယ်ပါ |

---

## ကိန်းသေ ကိုးကားချက်

RetCode ကိန်းသေ အားလုံး `package/MetaRpcMT5/helpers/errors.py` ထဲ သတ်မှတ်ထားပါတယ်။

```python
# အောင် ကုဒ်
TRADE_RETCODE_SUCCESS = 0           # အောင် (ယေဘုယျ၊ ရှားတယ်။ DONE ကို ပိုသုံး)
TRADE_RETCODE_DONE = 10009          # တောင်းဆိုမှု အောင်မြင်
TRADE_RETCODE_DONE_PARTIAL = 10010  # တောင်းဆိုမှု တစ်စိတ်တစ်ပိုင်း ပဲ ပြီး
TRADE_RETCODE_PLACED = 10008        # order တင်ပြီး (စောင့်နေတဲ့ order အလုပ်လုပ်)

# Requote ကုဒ်
TRADE_RETCODE_REQUOTE = 10004       # requote (ဈေး ပြောင်း၊ ပြန်ကြိုးစားရမယ်)
TRADE_RETCODE_PRICE_CHANGED = 10020 # ဈေး ပြောင်း (requote နဲ့ အတူ)

# တောင်းဆိုမှု ငြင်း ကုဒ်
TRADE_RETCODE_REJECT = 10006        # server က တောင်းဆိုမှု ငြင်း
TRADE_RETCODE_CANCEL = 10007        # trader က တောင်းဆိုမှု ပယ်
TRADE_RETCODE_INVALID_REQUEST = 10013       # တောင်းဆိုမှု မမှန်
TRADE_RETCODE_INVALID_VOLUME = 10014        # တောင်းဆိုမှု ထဲ volume မမှန်
TRADE_RETCODE_INVALID_PRICE = 10015         # တောင်းဆိုမှု ထဲ ဈေး မမှန်
TRADE_RETCODE_INVALID_STOPS = 10016         # SL/TP မမှန် (ဈေး နဲ့ နီးလွန်း)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # order သက်တမ်း ကုန်ရက် မမှန်
TRADE_RETCODE_INVALID_FILL = 10030          # order ဖြည့်ပုံ မမှန်
TRADE_RETCODE_INVALID_ORDER = 10035         # order အမျိုးအစား မမှန် သို့မဟုတ် တား
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # ပိတ် volume မမှန်

# နောက်ပြန် ကိုက်ညီ အမည်တူ
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# အရောင်းအဝယ် ကန့်သတ် ကုဒ်
TRADE_RETCODE_TRADE_DISABLED = 10017    # အရောင်းအဝယ် ပိတ်ထား
TRADE_RETCODE_MARKET_CLOSED = 10018     # ဈေးကွက် ပိတ်
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # server က autotrading ပိတ်
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # terminal က autotrading ပိတ်
TRADE_RETCODE_ONLY_REAL = 10032         # live အကောင့် မှာပဲ လုပ်လို့ရ
TRADE_RETCODE_LONG_ONLY = 10042         # long position ပဲ ရ
TRADE_RETCODE_SHORT_ONLY = 10043        # short position ပဲ ရ
TRADE_RETCODE_CLOSE_ONLY = 10044        # position ပိတ်တာ ပဲ ရ
TRADE_RETCODE_FIFO_CLOSE = 10045        # FIFO စည်းမျဉ်း အတိုင်း ပဲ ပိတ်လို့ရ
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # ပြောင်းပြန် position တား (hedge ပိတ်)

# အရင်းအမြစ် ကန့်သတ် ကုဒ်
TRADE_RETCODE_NO_MONEY = 10019          # ငွေ မလုံ (margin မလုံ)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # စောင့်နေတဲ့ order အရေအတွက် ကန့်သတ် ရောက်
TRADE_RETCODE_LIMIT_VOLUME = 10034      # order နဲ့ position volume ကန့်သတ် ရောက်
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # ဖွင့်ထားတဲ့ position အရေအတွက် ကန့်သတ် ရောက်

# နည်းပညာ ပြဿနာ ကုဒ်
TRADE_RETCODE_ERROR = 10011             # တောင်းဆိုမှု လုပ်နေရင်း အမှား
TRADE_RETCODE_TIMEOUT = 10012           # timeout ကြောင့် တောင်းဆိုမှု ပယ်
TRADE_RETCODE_NO_QUOTES = 10021         # တောင်းဆိုမှု လုပ်ဖို့ ဈေး မရှိ
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # တောင်းဆိုမှု ခဏခဏ လွန်း
TRADE_RETCODE_LOCKED = 10028            # တောင်းဆိုမှု လုပ်နေလို့ သော့ခတ်
TRADE_RETCODE_FROZEN = 10029            # order သို့မဟုတ် position အေးခဲ
TRADE_RETCODE_NO_CONNECTION = 10031     # အရောင်းအဝယ် server နဲ့ မချိတ်

# နောက်ပြန် ကိုက်ညီ အမည်တူ တွေ
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# အခြေအနေ စီမံ ကုဒ်
TRADE_RETCODE_ORDER_CHANGED = 10023     # တောင်းဆိုမှု အတွင်း order အခြေအနေ ပြောင်း
TRADE_RETCODE_NO_CHANGES = 10025        # တောင်းဆိုမှု မှာ ပြောင်းလဲမှု မရှိ
TRADE_RETCODE_POSITION_CLOSED = 10036   # ဒီ ID ရဲ့ position ပိတ်ပြီးသား
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # position အတွက် ပိတ် order ရှိပြီးသား
TRADE_RETCODE_REJECT_CANCEL = 10041     # စောင့်နေတဲ့ order အလုပ်လုပ်တာ ငြင်းပြီး ပယ်
```


## အရောင်းအဝယ် ရလဒ် မသိ (ပို့ဆောင်မှု ပျက်)

အရောင်းအဝယ် ခေါ်ဆိုမှု — `order_send`၊ `order_modify`၊ `order_close` — က **ပို့ဆောင်မှု** အဆင့်မှာ ပျက်နိုင်ပါတယ် (gRPC `UNAVAILABLE`၊ `DEADLINE_EXCEEDED`၊ `UNKNOWN` သို့ `INTERNAL`)။ **တောင်းဆိုမှု က terminal ဆီ ရောက်ပြီးသား ဖြစ်နိုင်ပါတယ်**။ ထပ်ပို့ရင် အရောင်းအဝယ် **ထပ်** ဖြစ်နိုင်လို့ SDK က အလိုအလျောက် **မပြန်ကြိုးစားပါ** — `TradeOutcomeUnknownError` ပစ်ပါတယ်။ အရောင်းအဝယ် မဟုတ်တဲ့ (ဖတ်ရုံ) ခေါ်ဆိုမှု ကတော့ ပွင့်လင်းစွာ ပြန်ကြိုးစား/ပြန်ချိတ် နေဆဲပါ။

`TradeOutcomeUnknownError` က `ApiError` လည်း ဖြစ် (`error_code` က `"TRADE_OUTCOME_UNKNOWN"`)၊ `code()` / `details()` မှာ မူရင်း ပို့ဆောင်မှု အခြေအနေ ပါတဲ့ `grpc.aio.AioRpcError` လည်း ဖြစ်ပါတယ်။ `except ApiError` နဲ့ `except grpc.RpcError` နှစ်ခုလုံး ဖမ်းပါတယ်။ `operation` ဂုဏ်သတ္တိ က ပျက်တဲ့ ခေါ်ဆိုမှု အမည် ပါ။

**မျက်စိမှိတ် ထပ်မပို့ပါနဲ့။** order က အကောင်အထည် ပေါ်ပြီးသား လည်း ဖြစ်နိုင်၊ မပေါ်သေးတာ လည်း ဖြစ်နိုင်။ အခြေအနေ အစစ် နဲ့ အရင် ညှိပါ (`order_history`၊ `opened_orders`)။ အရောင်းအဝယ် မရောက်ကြောင်း အတည်ပြုမှ ထပ်ပို့ပါ။

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # ပို့ဆောင်မှု မအောင်မြင်နိုင်၊ တောင်းဆိုမှု က terminal ဆီ ရောက်ပြီးသား ဖြစ်နိုင် - ပြန်မပို့နဲ့။
    # ပြန်မကြိုးစားခင် order_history / opened_orders နဲ့ တိုက်ကြည့်။
    print(f"{e.operation} ရဲ့ ရလဒ် မသိဘူး: {e.code()} {e.details()}")
```
