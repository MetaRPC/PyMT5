# MT5 রিটার্ন কোড (RetCodes) রেফারেন্স - Python

## 🛡️ RetCode কী?

**RetCode** (Return Code) হলো একটি স্ট্যাটাস কোড, যা কোনো ট্রেডিং অপারেশন সম্পাদনের পর MT5 টার্মিনাল ফেরত দেয়। এই কোড অপারেশনের সফলতা অথবা ব্যর্থতার কারণ নির্দেশ করে।

RetCode **শুধু ট্রেডিং মেথড থেকেই ফেরত আসে**, কারণ শুধু ট্রেডিং অপারেশনগুলো ব্রোকারের মাধ্যমে সম্পাদিত হয় এবং বিভিন্ন কারণে প্রত্যাখ্যাত হতে পারে (অপর্যাপ্ত মার্জিন, অবৈধ মূল্য, মার্কেট বন্ধ ইত্যাদি)।

### সংক্ষিপ্ত উদাহরণ: সঠিকভাবে RetCode পরিচালনা করা

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# অর্ডার প্লেস করুন
result = await service.place_order(request)

# ✅ সর্বদা returned_code সরাসরি পরীক্ষা করুন
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ ট্রেড সফল হয়েছে! অর্ডার #{result.order}")
else:
    print(f"✗ ট্রেড ব্যর্থ হয়েছে: {get_retcode_message(result.returned_code)}")
    # উদাহরণ: "অপর্যাপ্ত তহবিল" (10019) অথবা "মার্কেট বন্ধ" (10018)
```

**মূল বিষয়:** exception না ঘটলে বোঝায় **API কলটি সফলভাবে সম্পন্ন হয়েছে**; তবে **ট্রেড সফল হয়েছে কি না** জানতে **RetCode পরীক্ষা** করতে হবে।

---

## RetCode-এর উৎস

RetCodes হলো **স্ট্যান্ডার্ড MQL5 কোড**, যা MetaQuotes-এর অফিসিয়াল ডকুমেন্টেশনে সংজ্ঞায়িত রয়েছে:

**MQL5 ডকুমেন্টেশন**: [ট্রেডের ফলাফল কোড (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

এই কোডগুলো:

- **সব প্রোগ্রামিং ভাষায় অভিন্ন** (C#, Python, Java, Node.js, Go, PHP)
- **MT5 টার্মিনালের সঙ্গে অভিন্ন** — সরাসরি ট্রেডিং সার্ভার থেকে ফেরত দেওয়া হয়
- **protobuf-এ সংজ্ঞায়িত** — ট্রেডিং ফলাফলের স্ট্রাকচারে `uint32` টাইপের `returned_code` ফিল্ড হিসেবে ফেরত দেওয়া হয়
- **Python constant হিসেবে উপলব্ধ** — `package/MetaRpcMT5/helpers/errors.py`-এ সংজ্ঞায়িত

---

## 📥 API-এর কোথায় RetCode ব্যবহৃত হয়?

পজিশন অথবা অর্ডার পরিবর্তন করে এমন **সব ট্রেডিং অপারেশনে** RetCode ফেরত দেওয়া হয়:

### ১. OrderSend (অর্ডার খোলা)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Sugar API ব্যবহার করে
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] অর্ডার খোলা হয়েছে: #{ticket}")
except ApiError as e:
    # এটি RetCode-সহ একটি ট্রেডিং error কি না পরীক্ষা করুন
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"বিবরণ: {e.mql_error_trade_description()}")

# Service API ব্যবহার করে (মধ্যবর্তী স্তর)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] অর্ডার খোলা হয়েছে! টিকিট: {result.order}")
else:
    print(f"[X] অর্ডার ব্যর্থ হয়েছে: {get_retcode_message(result.returned_code)}")
```

### ২. OrderModify (SL/TP পরিবর্তন করা)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Sugar API ব্যবহার করে
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP সফলভাবে পরিবর্তন করা হয়েছে")
except ApiError as e:
    print(f"[X] পরিবর্তন ব্যর্থ হয়েছে: {e.mql_error_trade_description()}")

# Service API ব্যবহার করে
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP সফলভাবে পরিবর্তন করা হয়েছে")
else:
    print(f"[X] পরিবর্তন ব্যর্থ হয়েছে: {get_retcode_message(result.returned_code)}")
```

### ৩. PositionClose (পজিশন বন্ধ করা)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Sugar API ব্যবহার করে
try:
    await sugar.close_position(ticket)
    print("[OK] পজিশন বন্ধ করা হয়েছে")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] পজিশন ইতোমধ্যে বন্ধ হয়েছে")
    else:
        print(f"[X] পজিশন বন্ধ করা ব্যর্থ হয়েছে: {e}")

# Service API ব্যবহার করে
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] পজিশন বন্ধ করা হয়েছে")
```

---

## 👁️ কেন RetCode শুধু ট্রেডিং মেথডে ব্যবহৃত হয়?

**তথ্য সংগ্রহের মেথডগুলো** (মূল্য, সিম্বল, ব্যালেন্স সংগ্রহ করা) **RetCode ফেরত দেয় না**, কারণ:

- এগুলো ব্রোকারের মাধ্যমে সম্পাদিত হয় না
- এগুলোকে "প্রত্যাখ্যান" করা যায় না — হয় ডেটা রয়েছে, নয়তো একটি gRPC error ঘটে
- এগুলো টার্মিনালের স্থানীয় ডেটা নিয়ে কাজ করে

**ট্রেডিং মেথডগুলো** RetCode ফেরত দেয়, কারণ:

- request ট্রেডিং সার্ভারের মাধ্যমে ব্রোকারের কাছে পাঠানো হয়
- ব্রোকার মার্জিন, সিম্বলের নিয়ম, ট্রেডিং সময় এবং সীমা যাচাই করে
- ব্রোকার বিভিন্ন কারণে request প্রত্যাখ্যান করতে পারে
- প্রতিটি কারণের নিজস্ব একটি অনন্য কোড রয়েছে

---

## RetCode-এর সম্পূর্ণ তালিকা

### সফলতার কোড

| কোড       | Python constant           | বিবরণ                                 | কখন ফেরত দেওয়া হয়                   |
| --------- | ---------------------------- | ------------------------------------- | ------------------------------------- |
| **10009** | `TRADE_RETCODE_DONE`         | **request সফলভাবে সম্পন্ন হয়েছে** | মার্কেট অর্ডার খোলা/বন্ধ করা হয়েছে   |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **আংশিক সম্পাদন**                     | ভলিউমের শুধু একটি অংশ সম্পাদিত হয়েছে |
| **10008** | `TRADE_RETCODE_PLACED`       | **পেন্ডিং অর্ডার প্লেস করা হয়েছে**   | Limit/Stop অর্ডার প্লেস করা হয়েছে    |

### Requote কোড (পুনরায় চেষ্টা করার পরামর্শ দেওয়া হয়)

| কোড       | Python constant            | বিবরণ                      | করণীয়                                           |
| --------- | ----------------------------- | -------------------------- | ------------------------------------------------ |
| **10004** | `TRADE_RETCODE_REQUOTE`       | **Requote**                | মূল্য পরিবর্তিত হয়েছে, request পুনরায় পাঠান |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **মূল্য পরিবর্তিত হয়েছে** | Requote-এর অনুরূপ, পুনরায় চেষ্টা করুন           |

**সহায়ক ফাংশন:**

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # আপডেট করা মূল্য দিয়ে পুনরায় চেষ্টা করুন
    pass
```

### ⚠️ request যাচাইকরণ error

| কোড       | Python constant                   | বিবরণ                           | সাধারণ কারণ                                         |
| --------- | ------------------------------------ | ------------------------------- | --------------------------------------------------- |
| **10013** | `TRADE_RETCODE_INVALID_REQUEST`      | **অবৈধ request**             | ভুল প্যারামিটার                                     |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME`       | **অবৈধ ভলিউম**                  | ভলিউম < MinVolume অথবা > MaxVolume                  |
| **10015** | `TRADE_RETCODE_INVALID_PRICE`        | **অবৈধ মূল্য**                  | মূল্য সিম্বলের নিয়মের সঙ্গে সামঞ্জস্যপূর্ণ নয়     |
| **10016** | `TRADE_RETCODE_INVALID_STOPS`        | **অবৈধ স্টপ**                   | SL/TP মূল্যের খুব কাছাকাছি (StopLevel পরীক্ষা করুন) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION`   | **অবৈধ মেয়াদ শেষ হওয়ার সময়** | মেয়াদ শেষ হওয়ার সময় ভুল                          |
| **10030** | `TRADE_RETCODE_INVALID_FILL`         | **অবৈধ অর্ডার ফিলিং টাইপ**      | ফিলিং টাইপ অনুমোদিত নয়                             |
| **10035** | `TRADE_RETCODE_INVALID_ORDER`        | **অবৈধ অর্ডার টাইপ**            | সিম্বলটির জন্য অর্ডার টাইপ নিষিদ্ধ                  |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **অবৈধ ক্লোজিং ভলিউম**          | ক্লোজিং ভলিউম পজিশনের ভলিউম অতিক্রম করেছে           |

### 🚫 ট্রেডিং বিধিনিষেধ

| কোড       | Python constant                 | বিবরণ                                            | কারণ                                         |
| --------- | ---------------------------------- | ------------------------------------------------ | -------------------------------------------- |
| **10017** | `TRADE_RETCODE_TRADE_DISABLED`     | **ট্রেডিং নিষ্ক্রিয়**                           | সিম্বলটির জন্য ট্রেডিং নিষ্ক্রিয় করা হয়েছে |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED`      | **মার্কেট বন্ধ**                                 | ট্রেডিং সময়ের বাইরে                         |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **সার্ভার দ্বারা অটোট্রেডিং নিষ্ক্রিয়**         | সার্ভার অটোট্রেডিং নিষ্ক্রিয় করেছে          |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **ক্লায়েন্ট দ্বারা অটোট্রেডিং নিষ্ক্রিয়**      | টার্মিনাল অটোট্রেডিং নিষ্ক্রিয় করেছে        |
| **10032** | `TRADE_RETCODE_ONLY_REAL`          | **শুধু রিয়েল অ্যাকাউন্ট**                       | ডেমো অ্যাকাউন্টে অপারেশনটি উপলব্ধ নয়        |
| **10042** | `TRADE_RETCODE_LONG_ONLY`          | **শুধু লং পজিশন অনুমোদিত**                       | শর্ট পজিশন নিষিদ্ধ                           |
| **10043** | `TRADE_RETCODE_SHORT_ONLY`         | **শুধু শর্ট পজিশন অনুমোদিত**                     | লং পজিশন নিষিদ্ধ                             |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY`         | **শুধু পজিশন বন্ধ করা অনুমোদিত**                 | নতুন পজিশন খোলা নিষিদ্ধ                      |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE`         | **শুধু FIFO নিয়ম অনুযায়ী পজিশন বন্ধ করা যাবে** | FIFO নিয়ম কার্যকর রয়েছে                    |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED`   | **বিপরীতমুখী পজিশন নিষিদ্ধ**                     | হেজিং নিষ্ক্রিয়                             |

### 💰 Resource Limits

| কোড       | Python constant              | বিবরণ                     | সমাধান                        |
| --------- | ------------------------------- | ------------------------- | ----------------------------- |
| **10019** | `TRADE_RETCODE_NO_MONEY`        | **অপর্যাপ্ত তহবিল**       | ফ্রি মার্জিন পরীক্ষা করুন     |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS`    | **পেন্ডিং অর্ডারের সীমা** | কিছু পেন্ডিং অর্ডার বন্ধ করুন |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME`    | **ভলিউমের সীমা**          | পজিশনের ভলিউম কমান            |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **পজিশনের সীমা**          | কিছু পজিশন বন্ধ করুন          |

### 🔄 প্রযুক্তিগত সমস্যা (পুনরায় চেষ্টা করা যায়)

| কোড       | Python constant                | বিবরণ                                          | পুনরায় চেষ্টা করা যাবে |
| --------- | --------------------------------- | ---------------------------------------------- | ----------------------- |
| **10011** | `TRADE_RETCODE_ERROR`             | **প্রসেসিং error**                               | না                      |
| **10012** | `TRADE_RETCODE_TIMEOUT`           | **request টাইমআউট**                         | হ্যাঁ                   |
| **10021** | `TRADE_RETCODE_NO_QUOTES`         | **কোনো কোট নেই**                               | হ্যাঁ                   |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **request-এর হারের সীমাবদ্ধতা**              | হ্যাঁ (বিরতি দিয়ে)     |
| **10028** | `TRADE_RETCODE_LOCKED`            | **প্রসেসিংয়ের জন্য request লক করা হয়েছে** | হ্যাঁ                   |
| **10029** | `TRADE_RETCODE_FROZEN`            | **অর্ডার অথবা পজিশন ফ্রিজ করা হয়েছে**         | হ্যাঁ                   |
| **10031** | `TRADE_RETCODE_NO_CONNECTION`     | **কোনো সংযোগ নেই**                             | হ্যাঁ                   |

**সহায়ক ফাংশন:**

```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # এক্সপোনেনশিয়াল ব্যাকঅফ ব্যবহার করে নিরাপদে পুনরায় চেষ্টা করা যায়
    await asyncio.sleep(2)
    # অপারেশনটি পুনরায় চেষ্টা করুন...
```

### State Management

| কোড       | Python constant                | বিবরণ                                | অর্থ                                              |
| --------- | --------------------------------- | ------------------------------------ | ------------------------------------------------- |
| **10023** | `TRADE_RETCODE_ORDER_CHANGED`     | **অর্ডারের অবস্থা পরিবর্তিত হয়েছে** | অর্ডার ইতোমধ্যে পরিবর্তন/বন্ধ করা হয়েছে          |
| **10025** | `TRADE_RETCODE_NO_CHANGES`        | **কোনো পরিবর্তন নেই**                | নতুন প্যারামিটার = বর্তমান প্যারামিটার            |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED`   | **পজিশন বন্ধ হয়েছে**                | পজিশনটি বিদ্যমান নেই                              |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **ক্লোজিং অর্ডার বিদ্যমান রয়েছে**   | পজিশনের ভলিউমের চেয়ে বেশি ভলিউম বন্ধ করা যাবে না |

### ❌ প্রত্যাখ্যানের কোড

| কোড       | Python constant            | বিবরণ                                                 | কারণ                                         |
| --------- | ----------------------------- | ----------------------------------------------------- | -------------------------------------------- |
| **10006** | `TRADE_RETCODE_REJECT`        | **request প্রত্যাখ্যাত হয়েছে**                    | ব্রোকার প্রত্যাখ্যান করেছে                   |
| **10007** | `TRADE_RETCODE_CANCEL`        | **request বাতিল হয়েছে**                           | ট্রেডার বাতিল করেছেন                         |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **পেন্ডিং অর্ডারের অ্যাক্টিভেশন প্রত্যাখ্যাত হয়েছে** | অ্যাক্টিভেশন প্রত্যাখ্যান ও বাতিল করা হয়েছে |

---

## কেন্দ্রীয় error handler (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 একটি কেন্দ্রীয় error-handling মডিউল প্রদান করে**, যা RetCodes নিয়ে কাজ করা সহজ করে।

ম্যানুয়ালি রিটার্ন কোড পরীক্ষা করা এবং নিজস্ব error বার্তা লেখার পরিবর্তে, আপনি `package/MetaRpcMT5/helpers/errors.py`-এর বিল্ট-ইন সহায়ক ফাংশনগুলো ব্যবহার করতে পারেন:

### এতে কী রয়েছে?

মডিউলটিতে রয়েছে:

- **সব RetCode constant** (যেমন, `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)
- রিটার্ন কোড পরীক্ষা করার জন্য **সহায়ক ফাংশন** (`is_retcode_success`, `is_retcode_requote` ইত্যাদি)
- সব RetCode-এর জন্য **সহজবোধ্য error বার্তা**
- সাধারণ পরিস্থিতির জন্য **আগে থেকেই তৈরি করা error-handling লজিক**

### কেন এটি ব্যবহার করবেন?

✅ **কোনো ম্যাজিক নম্বর নেই** — `10009`, `10019`-এর পরিবর্তে নামযুক্ত constant ব্যবহার করুন।

✅ **স্বয়ংক্রিয় error বিবরণ** — যেকোনো RetCode-এর জন্য সহজবোধ্য বার্তা পান।

✅ **স্মার্ট শ্রেণিবিন্যাস** — সহজেই requote, পুনরায় চেষ্টা করা যায় এমন error ইত্যাদি শনাক্ত করুন।

✅ **সামঞ্জস্যপূর্ণ error-handling** — আপনার সম্পূর্ণ প্রজেক্টে একই লজিক ব্যবহার করুন।

### কখন সরাসরি RetCode পরীক্ষা করবেন

**অত্যন্ত গুরুত্বপূর্ণ:** প্রতিটি ট্রেডিং অপারেশনের পর আপনাকে অবশ্যই `returned_code` **সরাসরি পরীক্ষা করতে হবে**:

```python
# ❌ ভুল - শুধু exception ক্যাচ করা যথেষ্ট নয়!
try:
    result = await service.place_order(request)
    print(f"অর্ডার প্লেস করা হয়েছে: {result.order}")  # ← এর অর্থ সফলতা নয়!
except ApiError as e:
    print(f"error: {e}")

# ✅ সঠিক - সর্বদা returned_code পরীক্ষা করুন
try:
    result = await service.place_order(request)

    # অবশ্যই সরাসরি RetCode পরীক্ষা করতে হবে
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ অর্ডার প্লেস করা হয়েছে: {result.order}")
    else:
        print(f"✗ অর্ডার ব্যর্থ হয়েছে: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API error: {e}")
```

**কেন?** কারণ:

- কোনো exception না হওয়ার অর্থ **API কল সফল হয়েছে** (সংযোগ ঠিক রয়েছে, টার্মিনাল সাড়া দিয়েছে)।
- কিন্তু এর অর্থ **ট্রেড সফল হয়েছে এমন নয়** (ব্রোকার এটি প্রত্যাখ্যান করে থাকতে পারে)।
- **ট্রেডের প্রকৃত ফলাফল** জানতে আপনাকে `returned_code` পরীক্ষা করতে হবে।

---

## Python সহায়ক ফাংশন

`package/MetaRpcMT5/helpers/errors.py` মডিউলটি RetCodes নিয়ে কাজ করার জন্য সহায়ক ফাংশন প্রদান করে:

### is_retcode_success()

RetCode সফল ট্রেড সম্পাদন নির্দেশ করে কি না তা পরীক্ষা করে।

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# ব্যবহার
if is_retcode_success(result.returned_code):
    print("ট্রেড সফল হয়েছে!")

# শুধু retcode == 10009 (TRADE_RETCODE_DONE) হলে True ফেরত দেয়
```

### is_retcode_requote()

RetCode মূল্য পরিবর্তন (requote) নির্দেশ করে কি না তা পরীক্ষা করে — তাৎক্ষণিকভাবে পুনরায় চেষ্টা করা নিরাপদ।

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# ব্যবহার
if is_retcode_requote(result.returned_code):
    print("মূল্য পরিবর্তিত হয়েছে, পুনরায় চেষ্টা করা হচ্ছে...")
    # আপডেট করা মূল্য দিয়ে পুনরায় চেষ্টা করুন

# 10004 অথবা 10020-এর জন্য True ফেরত দেয়
```

### is_retcode_retryable()

RetCode একটি সাময়িক error নির্দেশ করে কি না তা পরীক্ষা করে — বিরতি দিয়ে পুনরায় চেষ্টা করা নিরাপদ।

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# ব্যবহার
if is_retcode_retryable(result.returned_code):
    # এই error-গুলো সাময়িক, বিরতি দিয়ে পুনরায় চেষ্টা করুন
    await asyncio.sleep(2)
    # অপারেশনটি পুনরায় চেষ্টা করুন

# Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes-এর জন্য True ফেরত দেয়
```

### get_retcode_message()

যেকোনো RetCode-এর জন্য একটি সহজবোধ্য বিবরণ ফেরত দেয়।

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# ব্যবহার
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"error: {get_retcode_message(result.returned_code)}")

# যেকোনো RetCode-এর জন্য সহজবোধ্য বিবরণ ফেরত দেয়
```

### check_retcode()

সহায়ক পরামর্শসহ ফরম্যাট করা বার্তা প্রিন্ট করে এবং সফল হলে `True` ফেরত দেয়।

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# ব্যবহার
result = await service.place_order(request)
if check_retcode(result.returned_code, "অর্ডার প্লেসমেন্ট"):
    print(f"অর্ডারের টিকিট: {result.order}")

# সাধারণ error-এর জন্য ফরম্যাট করা বার্তা এবং সহায়ক পরামর্শ প্রিন্ট করে
```

---

## ব্যবহারের উদাহরণ

### উদাহরণ ১: RetCode পরীক্ষা করে সাধারণ অর্ডার প্লেসমেন্ট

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
    # MT5Account ইনস্ট্যান্স তৈরি করুন
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # MT5 সার্ভারের সঙ্গে সংযোগ স্থাপন করুন
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # service এবং sugar তৈরি করুন
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Buy মার্কেট অর্ডার প্লেস করুন
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # মার্কেট অর্ডার
        )

        result = await service.place_order(request)

        # RetCode পরীক্ষা করুন
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] অর্ডার সফলভাবে খোলা হয়েছে!")
            print(f"   টিকিট: #{result.order}")
            print(f"   ভলিউম: {result.volume:.2f} লট")
            print(f"   মূল্য: {result.price:.5f}")
        else:
            print(f"[X] অর্ডার ব্যর্থ হয়েছে!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   বিবরণ: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### উদাহরণ ২: সাধারণ error পরিচালনা করা (if/elif statement)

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
    print(f"[OK] অর্ডার #{ticket} খোলা হয়েছে")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] অপর্যাপ্ত তহবিল!")
        print("   সমাধান: ভলিউম কমান অথবা মার্জিন বাড়ান")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] মার্কেট বন্ধ")
        print("   সমাধান: ট্রেডিং সময়ের মধ্যে চেষ্টা করুন")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP মার্কেট মূল্যের খুব কাছাকাছি")
        print("   সমাধান: দূরত্ব বাড়ান (StopLevel পরীক্ষা করুন)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] অবৈধ ভলিউম")
        # সিম্বলের সীমাগুলো সংগ্রহ করুন
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   সর্বনিম্ন: {symbol_info.volume_min:.2f}, "
              f"সর্বোচ্চ: {symbol_info.volume_max:.2f}, "
              f"স্টেপ: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] মূল্য পরিবর্তিত হয়েছে, পুনরায় চেষ্টা করা হচ্ছে...")
        await asyncio.sleep(0.1)
        # অর্ডারটি পুনরায় চেষ্টা করুন

    else:
        print(f"[X] error: {e.mql_error_trade_description()}")
```

### উদাহরণ ৩: সাময়িক error-এর জন্য পুনরায় চেষ্টা করার লজিক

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
    """স্বয়ংক্রিয়ভাবে পুনরায় চেষ্টা করার লজিকসহ অর্ডার প্লেস করুন।"""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # সফলতা
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - তাৎক্ষণিকভাবে পুনরায় চেষ্টা করুন
            if is_retcode_requote(retcode):
                print(f"{attempt} নম্বর প্রচেষ্টায় Requote, পুনরায় চেষ্টা করা হচ্ছে...")
                await asyncio.sleep(0.1)
                continue

            # পুনরায় চেষ্টা করা যায় এমন error - এক্সপোনেনশিয়াল ব্যাকঅফ
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1 সেকেন্ড, 2 সেকেন্ড, 3 সেকেন্ড
                print(f"{attempt} নম্বর প্রচেষ্টায় সাময়িক error, "
                      f"{wait_time} সেকেন্ড অপেক্ষা করা হচ্ছে...")
                await asyncio.sleep(wait_time)
                continue

            # স্থায়ী error - পুনরায় চেষ্টা করা বন্ধ করুন
            raise RuntimeError(
                f"স্থায়ী error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # অন্যান্য error (নেটওয়ার্ক ইত্যাদি)
            raise

    raise RuntimeError(f"{max_retries} বার চেষ্টা করার পরও ব্যর্থ হয়েছে")

# ব্যবহার
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"অর্ডার প্লেস করা হয়েছে: #{ticket}")
except Exception as e:
    print(f"অর্ডার প্লেস করা ব্যর্থ হয়েছে: {e}")
```

### উদাহরণ ৪: check_retcode() ব্যবহার করা

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode ফরম্যাট করা বার্তা প্রিন্ট করে এবং সফল হলে True ফেরত দেয়
if check_retcode(result.returned_code, "অর্ডার প্লেসমেন্ট"):
    print(f"অর্ডারের টিকিট: {result.order}")

# সফল হলে আউটপুট:
#   [OK] অর্ডার প্লেসমেন্ট সফল হয়েছে (RetCode: 10009)

# ব্যর্থ হলে আউটপুট (যেমন, মার্কেট বন্ধ):
#   [FAIL] অর্ডার প্লেসমেন্ট ব্যর্থ হয়েছে (RetCode: 10018)
#      মার্কেট বন্ধ রয়েছে
#      পরামর্শ: মার্কেট বন্ধ রয়েছে - ট্রেডিং সময় পরীক্ষা করুন
```

### উদাহরণ ৫: যাচাইকরণসহ SL/TP পরিবর্তন করা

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
    print("[OK] SL/TP সফলভাবে আপডেট করা হয়েছে")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] নতুন SL/TP বর্তমান মানের সমান - কোনো পরিবর্তন করা হয়নি")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] পজিশন ইতোমধ্যে SL/TP অথবা ম্যানুয়ালি বন্ধ করা হয়েছে")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] অবৈধ SL/TP দূরত্ব")
        # সিম্বলের স্টপ লেভেল সংগ্রহ করুন
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   সর্বনিম্ন দূরত্ব: {symbol_info.spread} পয়েন্ট")

    else:
        print(f"[X] পরিবর্তন ব্যর্থ হয়েছে: {get_retcode_message(retcode)}")
```

---

## সর্বোত্তম অনুশীলন

### যা করবেন:

1. ট্রেডিং অপারেশনের পর **সর্বদা returned_code পরীক্ষা করুন**
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # সফলতা
       pass
   ```
2. পরিচ্ছন্ন কোডের জন্য **সহায়ক ফাংশন ব্যবহার করুন**
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```
3. **Requote হলে পুনরায় চেষ্টা করুন** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # আপডেট করা মূল্য দিয়ে পুনরায় চেষ্টা করুন
       pass
   ```
4. 10019 error এড়াতে **ট্রেডিংয়ের আগে মার্জিন পরীক্ষা করুন**
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("অপর্যাপ্ত মার্জিন!")
   ```

### ❌ যা করবেন না:

1. **returned_code উপেক্ষা করবেন না** — শুধু exception ক্যাচ করা যথেষ্ট নয়!
   ```python
   # ❌ ভুল - বিপজ্জনক! এটি সফল মনে হলেও ট্রেড ব্যর্থ হয়ে থাকতে পারে!
   try:
       result = await service.place_order(request)
       print(f"অর্ডার: {result.order}")  # ← না! ট্রেড ব্যর্থ হলে এটি 0 হতে পারে
       # RetCode পরীক্ষা না করা = অশনাক্ত ব্যর্থতা!
   except ApiError:
       pass

   # ✅ সঠিক - সর্বদা returned_code পরীক্ষা করুন
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # এখন আমরা নিশ্চিত যে ট্রেড সফল হয়েছে
           print(f"অর্ডার: {result.order}")
       else:
           # ট্রেড ব্যর্থ হয়েছে - error পরিচালনা করুন
           print(f"ব্যর্থ হয়েছে: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API/সংযোগ error পরিচালনা করুন
       print(f"API error: {e}")
   ```
2. **ম্যাজিক নম্বর ব্যবহার করবেন না** — constant ব্যবহার করুন
   ```python
   # ভুল:
   if retcode == 10009: ...

   # সঠিক:
   if retcode == TRADE_RETCODE_DONE: ...
   ```
3. **স্থায়ী error-এর ক্ষেত্রে পুনরায় চেষ্টা করবেন না** (অপর্যাপ্ত মার্জিন, মার্কেট বন্ধ)
   ```python
   # পরীক্ষা করার জন্য is_retcode_retryable() ব্যবহার করুন
   if is_retcode_retryable(retcode):
       # নিরাপদে পুনরায় চেষ্টা করা যায়
       pass
   ```
4. **কোনো exception না হওয়া মানেই সফলতা ধরে নেবেন না**
   ```python
   # exception এবং RetCode উভয়ই পরীক্ষা করতে হবে
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"ট্রেড ব্যর্থ হয়েছে: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # error পরিচালনা করুন
       pass
   ```

---

## ℹ️ সংক্ষিপ্ত রেফারেন্স টেবিল

| ক্যাটাগরি              | RetCodes                                       | করণীয়                            |
| ---------------------- | ---------------------------------------------- | --------------------------------- |
| **সফলতা**              | 10008, 10009, 10010                            | স্বাভাবিকভাবে কাজ চালিয়ে যান     |
| **Requote**            | 10004, 10020                                   | তাৎক্ষণিকভাবে পুনরায় চেষ্টা করুন |
| **সাময়িক error**        | 10012, 10021, 10024, 10028, 10029, 10031       | বিরতি দিয়ে পুনরায় চেষ্টা করুন   |
| **যাচাইকরণ**           | 10013-10016, 10022, 10030, 10035, 10038        | প্যারামিটার সংশোধন করুন           |
| **বিধিনিষেধ**          | 10017, 10018, 10026, 10027, 10032, 10042-10046 | ট্রেডিং শর্তগুলো পরীক্ষা করুন     |
| **সীমা**               | 10019, 10033, 10034, 10040                     | ভলিউম/পজিশনের সংখ্যা কমান         |
| **অবস্থা**             | 10023, 10025, 10036, 10039                     | বর্তমান অবস্থা পরীক্ষা করুন       |
| **প্রত্যাখ্যান**       | 10006, 10007, 10041                            | request পরীক্ষা করুন           |
| **প্রযুক্তিগত সমস্যা** | 10011                                          | সাপোর্টের সঙ্গে যোগাযোগ করুন      |

---

## Constant Reference

সব RetCode constant `package/MetaRpcMT5/helpers/errors.py`-এ সংজ্ঞায়িত রয়েছে:

```python
# সফলতার কোড
TRADE_RETCODE_SUCCESS = 0           # সফলতা (সাধারণ, খুব কম ব্যবহৃত - DONE ব্যবহার করা বাঞ্ছনীয়)
TRADE_RETCODE_DONE = 10009          # request সফলভাবে সম্পন্ন হয়েছে
TRADE_RETCODE_DONE_PARTIAL = 10010  # request-এর শুধু একটি অংশ সম্পন্ন হয়েছে
TRADE_RETCODE_PLACED = 10008        # অর্ডার প্লেস করা হয়েছে (পেন্ডিং অর্ডার অ্যাক্টিভেট করা হয়েছে)

# Requote কোড
TRADE_RETCODE_REQUOTE = 10004       # Requote (মূল্য পরিবর্তিত হয়েছে, পুনরায় চেষ্টা করতে হবে)
TRADE_RETCODE_PRICE_CHANGED = 10020 # মূল্য পরিবর্তিত হয়েছে (requote-এর সমতুল্য)

# request প্রত্যাখ্যানের কোড
TRADE_RETCODE_REJECT = 10006        # সার্ভার দ্বারা request প্রত্যাখ্যাত হয়েছে
TRADE_RETCODE_CANCEL = 10007        # ট্রেডার দ্বারা request বাতিল হয়েছে
TRADE_RETCODE_INVALID_REQUEST = 10013       # অবৈধ request
TRADE_RETCODE_INVALID_VOLUME = 10014        # request-এ অবৈধ ভলিউম
TRADE_RETCODE_INVALID_PRICE = 10015         # request-এ অবৈধ মূল্য
TRADE_RETCODE_INVALID_STOPS = 10016         # অবৈধ স্টপ (SL/TP মূল্যের খুব কাছাকাছি)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # অর্ডারের মেয়াদ শেষ হওয়ার অবৈধ তারিখ
TRADE_RETCODE_INVALID_FILL = 10030          # অবৈধ অর্ডার ফিলিং টাইপ
TRADE_RETCODE_INVALID_ORDER = 10035         # ভুল অথবা নিষিদ্ধ অর্ডার টাইপ
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # অবৈধ ক্লোজিং ভলিউম

# পূর্ববর্তী সংস্করণের সঙ্গে সামঞ্জস্য বজায় রাখার জন্য alias
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# ট্রেডিং বিধিনিষেধের কোড
TRADE_RETCODE_TRADE_DISABLED = 10017    # ট্রেডিং নিষ্ক্রিয়
TRADE_RETCODE_MARKET_CLOSED = 10018     # মার্কেট বন্ধ
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # সার্ভার দ্বারা অটোট্রেডিং নিষ্ক্রিয়
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # ক্লায়েন্ট টার্মিনাল দ্বারা অটোট্রেডিং নিষ্ক্রিয়
TRADE_RETCODE_ONLY_REAL = 10032         # অপারেশনটি শুধু লাইভ অ্যাকাউন্টের জন্য অনুমোদিত
TRADE_RETCODE_LONG_ONLY = 10042         # শুধু লং পজিশন অনুমোদিত
TRADE_RETCODE_SHORT_ONLY = 10043        # শুধু শর্ট পজিশন অনুমোদিত
TRADE_RETCODE_CLOSE_ONLY = 10044        # শুধু পজিশন বন্ধ করার অপারেশন অনুমোদিত
TRADE_RETCODE_FIFO_CLOSE = 10045        # শুধু FIFO নিয়ম অনুযায়ী পজিশন বন্ধ করা যাবে
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # বিপরীতমুখী পজিশন নিষিদ্ধ (হেজিং নিষ্ক্রিয়)

# Resource Limits-সংক্রান্ত কোড
TRADE_RETCODE_NO_MONEY = 10019          # পর্যাপ্ত অর্থ নেই (অপর্যাপ্ত মার্জিন)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # পেন্ডিং অর্ডারের সংখ্যা সর্বোচ্চ সীমায় পৌঁছেছে
TRADE_RETCODE_LIMIT_VOLUME = 10034      # অর্ডার এবং পজিশনের ভলিউম সর্বোচ্চ সীমায় পৌঁছেছে
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # খোলা পজিশনের সংখ্যা সর্বোচ্চ সীমায় পৌঁছেছে

# প্রযুক্তিগত সমস্যার কোড
TRADE_RETCODE_ERROR = 10011             # request প্রসেসিং error
TRADE_RETCODE_TIMEOUT = 10012           # টাইমআউটের কারণে request বাতিল হয়েছে
TRADE_RETCODE_NO_QUOTES = 10021         # request প্রসেস করার জন্য কোনো কোট নেই
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # অত্যধিক ঘন ঘন request পাঠানো হচ্ছে
TRADE_RETCODE_LOCKED = 10028            # প্রসেসিংয়ের জন্য request লক করা হয়েছে
TRADE_RETCODE_FROZEN = 10029            # অর্ডার অথবা পজিশন ফ্রিজ করা হয়েছে
TRADE_RETCODE_NO_CONNECTION = 10031     # ট্রেডিং সার্ভারের সঙ্গে কোনো সংযোগ নেই

# পূর্ববর্তী সংস্করণের সঙ্গে সামঞ্জস্য বজায় রাখার জন্য alias
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# State Management কোড
TRADE_RETCODE_ORDER_CHANGED = 10023     # request চলাকালীন অর্ডারের অবস্থা পরিবর্তিত হয়েছে
TRADE_RETCODE_NO_CHANGES = 10025        # request-এ কোনো পরিবর্তন নেই
TRADE_RETCODE_POSITION_CLOSED = 10036   # নির্দিষ্ট ID-এর পজিশন ইতোমধ্যে বন্ধ হয়েছে
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # পজিশনের জন্য একটি ক্লোজিং অর্ডার ইতোমধ্যে বিদ্যমান রয়েছে
TRADE_RETCODE_REJECT_CANCEL = 10041     # পেন্ডিং অর্ডারের অ্যাক্টিভেশন প্রত্যাখ্যান ও বাতিল করা হয়েছে
```

## ট্রেডের অজানা ফলাফল (ট্রান্সপোর্ট স্তরের ব্যর্থতা)

একটি ট্রেডিং কল — `order_send`, `order_modify`, `order_close` — **request-টি ইতোমধ্যে টার্মিনালে পৌঁছে থাকতে পারে এমন অবস্থায়** **ট্রান্সপোর্ট** স্তরে ব্যর্থ হতে পারে (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` অথবা `INTERNAL`)। request-টি পুনরায় পাঠানোর ফলে একটি **ডুপ্লিকেট ট্রেড** তৈরি হতে পারে। তাই SDK স্বয়ংক্রিয়ভাবে এটি **পুনরায় চেষ্টা করে না** — পরিবর্তে `TradeOutcomeUnknownError` রেইজ করে। নন-ট্রেডিং (শুধু ডেটা পড়ার) কলগুলোর ক্ষেত্রে আগের মতোই স্বয়ংক্রিয়ভাবে পুনরায় চেষ্টা করা হয় অথবা সংযোগ পুনঃস্থাপন করা হয়।

`TradeOutcomeUnknownError` একই সঙ্গে একটি `ApiError` (এর `error_code` হলো `"TRADE_OUTCOME_UNKNOWN"`) এবং একটি `grpc.aio.AioRpcError`, যার `code()` / `details()` মূল ট্রান্সপোর্ট স্ট্যাটাস বহন করে। ফলে `except ApiError` এবং `except grpc.RpcError` উভয়ই এটি ক্যাচ করতে পারে। এর `operation` অ্যাট্রিবিউট ব্যর্থ হওয়া কলের নাম নির্দেশ করে।

**যাচাই না করে request পুনরায় পাঠাবেন না।** অর্ডারটি সম্পাদিত হয়ে থাকতে পারে, আবার নাও হতে পারে। প্রথমে প্রকৃত অবস্থার সঙ্গে মিলিয়ে যাচাই করুন (`order_history`, `opened_orders`) এবং ট্রেডটি সম্পাদিত হয়নি বলে নিশ্চিত হওয়ার পরেই request পুনরায় পাঠান।

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # request-টি টার্মিনালে পৌঁছে থাকতে পারে, এরপর ট্রান্সপোর্ট স্তরে ব্যর্থতা ঘটেছে - পুনরায় পাঠাবেন না।
    # পুনরায় চেষ্টা করার আগে order_history / opened_orders-এর সঙ্গে মিলিয়ে যাচাই করুন।
    print(f"{e.operation}-এর ফলাফল অজানা: {e.code()} {e.details()}")
```
