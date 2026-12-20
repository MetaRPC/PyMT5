# مرجع کدهای بازگشتی MT5 (RetCodes) - پایتون

## 🛡️ RetCode چیست؟

**RetCode** (کد بازگشتی) یک کد وضعیت است که ترمینال MT5 پس از اجرای یک عملیات معاملاتی برمی‌گرداند. این کد موفقیت یا دلیل شکست را نشان می‌دهد.

RetCodeها **فقط در متدهای معاملاتی ظاهر می‌شوند** زیرا تنها عملیات معاملاتی از طریق کارگزار عبور می‌کنند و می‌توانند به دلایل مختلف رد شوند (مارجین ناکافی، قیمت نامعتبر، بسته بودن بازار و غیره).

### مثال سریع: مدیریت درست RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# ثبت سفارش
result = await service.place_order(request)

# ✅ همیشه returned_code را صریحاً بررسی کنید
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ معامله موفق بود! سفارش #{result.order}")
else:
    print(f"✗ معامله ناموفق بود: {get_retcode_message(result.returned_code)}")
    # مثال: "Insufficient funds" (10019) یا "Market closed" (10018)
```

**نکته کلیدی:** نبود exception = API کار کرد، اما **RetCode را بررسی کنید** تا بدانید آیا **معامله موفق شد**.

---

## منبع RetCode

RetCodeها **کدهای استاندارد MQL5** هستند که در مستندات رسمی MetaQuotes تعریف شده‌اند:

**مستندات MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

این کدها:

- **در همه زبان‌ها یکپارچه هستند** (C#، Python، Java، Node.js، Go، PHP)
- **با ترمینال MT5 یکپارچه هستند** - مستقیماً از سرور معاملاتی بازگردانده می‌شوند
- **در protobuf تعریف شده‌اند** - به‌صورت field با نوع `uint32` به نام `returned_code` در ساختارهای نتیجه معاملاتی بازگردانده می‌شوند
- **به‌صورت ثابت‌های پایتون در دسترس هستند** - در `package/MetaRpcMT5/helpers/errors.py` تعریف شده‌اند

---

## 📥 RetCode کجای API استفاده می‌شود؟

RetCode در **همه عملیات معاملاتی** که موقعیت‌ها یا سفارش‌ها را تغییر می‌دهند، بازگردانده می‌شود:

### 1. OrderSend (باز کردن سفارش‌ها)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# استفاده از Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] سفارش باز شد: #{ticket}")
except ApiError as e:
    # بررسی کنید آیا یک خطای معاملاتی با RetCode است
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"توضیح: {e.mql_error_trade_description()}")

# استفاده از Service API (سطح‌میانی)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] سفارش باز شد! Ticket: {result.order}")
else:
    print(f"[X] سفارش ناموفق بود: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (تغییر SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# استفاده از Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP با موفقیت تغییر کرد")
except ApiError as e:
    print(f"[X] تغییر ناموفق بود: {e.mql_error_trade_description()}")

# استفاده از Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP با موفقیت تغییر کرد")
else:
    print(f"[X] تغییر ناموفق بود: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (بستن موقعیت‌ها)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# استفاده از Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] موقعیت بسته شد")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] موقعیت قبلاً بسته شده است")
    else:
        print(f"[X] بستن ناموفق بود: {e}")

# استفاده از Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] موقعیت بسته شد")
```

---

## 👁️ چرا RetCode فقط در متدهای معاملاتی؟

**متدهای اطلاعاتی** (دریافت قیمت‌ها، نمادها، موجودی) **RetCode بازنمی‌گردانند** زیرا:

- از طریق کارگزار عبور نمی‌کنند
- نمی‌توانند «رد» شوند - یا داده وجود دارد یا یک خطای gRPC هست
- با داده‌های محلی ترمینال کار می‌کنند

**متدهای معاملاتی** RetCode بازمی‌گردانند زیرا:

- درخواست از طریق سرور معاملاتی به کارگزار فرستاده می‌شود
- کارگزار اعتبارسنجی می‌کند: مارجین، قواعد نماد، ساعات معاملاتی، محدودیت‌ها
- کارگزار می‌تواند درخواست را به ده‌ها دلیل رد کند
- هر دلیل کد منحصربه‌فرد خودش را دارد

---

## فهرست کامل RetCode

### کدهای موفقیت

| کد | ثابت پایتون | توضیح | چه زمانی بازگردانده می‌شود |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **درخواست با موفقیت تکمیل شد** | سفارش بازاری باز/بسته شد |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **اجرای جزئی** | فقط بخشی از حجم اجرا شد |
| **10008** | `TRADE_RETCODE_PLACED` | **سفارش معلق ثبت شد** | سفارش Limit/Stop ثبت شد |

### کدهای Requote (تلاش دوباره توصیه می‌شود)

| کد | ثابت پایتون | توضیح | اقدام |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | قیمت تغییر کرد، درخواست را دوباره بفرستید |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **قیمت تغییر کرد** | مشابه requote، دوباره تلاش کنید |

**تابع کمک‌کننده:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # تلاش دوباره با قیمت به‌روزشده
    pass
```

### ⚠️ خطاهای اعتبارسنجی درخواست

| کد | ثابت پایتون | توضیح | علت رایج |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **درخواست نامعتبر** | پارامترهای نادرست |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **حجم نامعتبر** | حجم < MinVolume یا > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **قیمت نامعتبر** | قیمت با قواعد نماد تطبیق ندارد |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **استاپ‌های نامعتبر** | SL/TP به قیمت خیلی نزدیک است (StopLevel را بررسی کنید) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **انقضای نامعتبر** | زمان انقضا نادرست است |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **نوع filling سفارش نامعتبر** | نوع fill مجاز نیست |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **نوع سفارش نامعتبر** | نوع سفارش برای نماد ممنوع است |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **حجم بستن نامعتبر** | حجم بستن از حجم موقعیت بیشتر است |

### 🚫 محدودیت‌های معاملاتی

| کد | ثابت پایتون | توضیح | دلیل |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **معامله‌گری غیرفعال** | معامله‌گری برای نماد غیرفعال است |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **بازار بسته است** | خارج از ساعات معاملاتی |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **معامله خودکار توسط سرور غیرفعال شد** | سرور معامله خودکار را غیرفعال کرد |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **معامله خودکار توسط کلاینت غیرفعال شد** | ترمینال معامله خودکار را غیرفعال کرد |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **فقط حساب‌های واقعی** | اقدام روی دمو در دسترس نیست |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **فقط موقعیت‌های long مجاز است** | موقعیت‌های short ممنوع است |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **فقط موقعیت‌های short مجاز است** | موقعیت‌های long ممنوع است |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **فقط بستن موقعیت مجاز است** | باز کردن موقعیت‌های جدید ممنوع است |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **بستن موقعیت فقط بر اساس قاعده FIFO** | قاعده FIFO اعمال می‌شود |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **موقعیت‌های مخالف ممنوع است** | hedging غیرفعال است |

### 💰 محدودیت‌های منابع

| کد | ثابت پایتون | توضیح | راه‌حل |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **وجوه ناکافی** | مارجین آزاد را بررسی کنید |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **محدودیت سفارش‌های معلق** | برخی سفارش‌های معلق را ببندید |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **محدودیت حجم** | حجم موقعیت را کاهش دهید |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **محدودیت موقعیت‌ها** | برخی موقعیت‌ها را ببندید |

### 🔄 مسائل فنی (قابل تلاش دوباره)

| کد | ثابت پایتون | توضیح | قابل تلاش دوباره |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **خطای پردازش** | خیر |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **تایم‌اوت درخواست** | بله |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **بدون نرخ** | بله |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **محدودسازی نرخ** | بله (با تأخیر) |
| **10028** | `TRADE_RETCODE_LOCKED` | **درخواست برای پردازش قفل شد** | بله |
| **10029** | `TRADE_RETCODE_FROZEN` | **سفارش یا موقعیت منجمد شد** | بله |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **بدون اتصال** | بله |

**تابع کمک‌کننده:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # تلاش دوباره با عقب‌نشینی نمایی ایمن است
    await asyncio.sleep(2)
    # تلاش دوباره عملیات...
```

### مدیریت وضعیت

| کد | ثابت پایتون | توضیح | معنا |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **وضعیت سفارش تغییر کرد** | سفارش قبلاً تغییر/بسته شده است |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **بدون تغییر** | پارامترهای جدید = پارامترهای جاری |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **موقعیت بسته شد** | موقعیت وجود ندارد |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **سفارش بستن وجود دارد** | نمی‌توان بیش از حجم موقعیت را بست |

### ❌ کدهای رد

| کد | ثابت پایتون | توضیح | دلیل |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **درخواست رد شد** | کارگزار رد کرد |
| **10007** | `TRADE_RETCODE_CANCEL` | **درخواست لغو شد** | توسط معامله‌گر لغو شد |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **فعال‌سازی سفارش معلق رد شد** | فعال‌سازی رد و لغو شد |

---

## هندلر متمرکز خطا (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 یک ماژول متمرکز مدیریت خطا ارائه می‌دهد** که کار با RetCodeها را ساده می‌کند.

به‌جای بررسی دستی کدهای بازگشتی و نوشتن پیام‌های خطای خودتان، می‌توانید از توابع کمک‌کننده داخلی `package/MetaRpcMT5/helpers/errors.py` استفاده کنید:

### درون آن چیست

این ماژول شامل موارد زیر است:

- **همه ثابت‌های RetCode** (مثلاً `TRADE_RETCODE_DONE`، `TRADE_RETCODE_NO_MONEY`)

- **توابع کمک‌کننده** برای بررسی کدهای بازگشتی (`is_retcode_success`، `is_retcode_requote` و غیره)

- **پیام‌های خطای خوانا برای انسان** برای همه RetCodeها

- **منطق از پیش‌ساخته مدیریت خطا** برای سناریوهای رایج

### چرا از آن استفاده کنیم؟

✅ **بدون اعداد جادویی** - به‌جای `10009`، `10019` از ثابت‌های نام‌دار استفاده کنید

✅ **توضیحات خودکار خطا** - برای هر RetCode پیام خوانا برای انسان بگیرید

✅ **دسته‌بندی هوشمند** - به‌راحتی requoteها، خطاهای قابل تلاش دوباره و غیره را شناسایی کنید

✅ **مدیریت خطای یکدست** - از منطق یکسان در سراسر کل پروژه خود استفاده کنید

### چه زمانی RetCode را صریحاً بررسی کنیم

**حیاتی:** شما **باید صریحاً** `returned_code` را پس از هر عملیات معاملاتی **بررسی کنید**:

```python
# ❌ اشتباه - فقط گرفتن exceptionها کافی نیست!
try:
    result = await service.place_order(request)
    print(f"سفارش ثبت شد: {result.order}")  # ← این به معنی موفقیت نیست!
except ApiError as e:
    print(f"خطا: {e}")

# ✅ درست - همیشه returned_code را بررسی کنید
try:
    result = await service.place_order(request)

    # باید RetCode را صریحاً بررسی کنید
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ سفارش ثبت شد: {result.order}")
    else:
        print(f"✗ سفارش ناموفق بود: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"خطای API: {e}")
```

**چرا؟** زیرا:

- نبود exception یعنی **فراخوانی API موفق شد** (اتصال خوب است، ترمینال پاسخ داد)

- اما این به معنی **موفقیت معامله نیست** (کارگزار ممکن است آن را رد کرده باشد)

- باید `returned_code` را بررسی کنید تا **نتیجه واقعی معامله** را بدانید

---

## توابع کمک‌کننده پایتون

ماژول `package/MetaRpcMT5/helpers/errors.py` توابع کمک‌کننده‌ای برای کار با RetCodeها ارائه می‌دهد:

### is_retcode_success()

بررسی می‌کند آیا RetCode نشان‌دهنده اجرای موفق معامله است.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# استفاده
if is_retcode_success(result.returned_code):
    print("معامله موفق بود!")

# فقط برای retcode == 10009 (TRADE_RETCODE_DONE) مقدار True برمی‌گرداند
```

### is_retcode_requote()

بررسی می‌کند آیا RetCode نشان‌دهنده تغییر قیمت (requote) است - امن برای تلاش دوباره فوری.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# استفاده
if is_retcode_requote(result.returned_code):
    print("قیمت تغییر کرد، در حال تلاش دوباره...")
    # تلاش دوباره با قیمت به‌روزشده

# برای 10004 یا 10020 مقدار True برمی‌گرداند
```

### is_retcode_retryable()

بررسی می‌کند آیا RetCode نشان‌دهنده یک خطای موقت است - امن برای تلاش دوباره با تأخیر.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# استفاده
if is_retcode_retryable(result.returned_code):
    # این خطاها موقت هستند، با تأخیر دوباره تلاش کنید
    await asyncio.sleep(2)
    # تلاش دوباره عملیات

# برای این موارد مقدار True برمی‌گرداند: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

یک توضیح خوانا برای انسان برای هر RetCode برمی‌گرداند.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# استفاده
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"خطا: {get_retcode_message(result.returned_code)}")

# برای هر RetCode توضیح خوانا برای انسان برمی‌گرداند
```

### check_retcode()

پیام قالب‌بندی‌شده با راهنمایی چاپ می‌کند و در صورت موفقیت `True` برمی‌گرداند.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# استفاده
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket سفارش: {result.order}")

# پیام قالب‌بندی‌شده و راهنمایی‌های مفید برای خطاهای رایج چاپ می‌کند
```

---

## نمونه‌های استفاده

### مثال ۱: ثبت پایه سفارش با بررسی RetCode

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
    # ساخت نمونه MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # اتصال به سرور MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # ساخت service و sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # ثبت سفارش بازاری خرید
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # سفارش بازاری
        )

        result = await service.place_order(request)

        # بررسی RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] سفارش با موفقیت باز شد!")
            print(f"   Ticket: #{result.order}")
            print(f"   حجم: {result.volume:.2f} lots")
            print(f"   قیمت: {result.price:.5f}")
        else:
            print(f"[X] سفارش ناموفق بود!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   توضیح: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### مثال ۲: مدیریت خطاهای رایج (دستور if/elif)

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
    print(f"[OK] سفارش #{ticket} باز شد")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] وجوه ناکافی!")
        print("   راه‌حل: حجم را کاهش دهید یا مارجین اضافه کنید")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] بازار بسته است")
        print("   راه‌حل: در ساعات معاملاتی تلاش کنید")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP به قیمت بازار خیلی نزدیک است")
        print("   راه‌حل: فاصله را افزایش دهید (StopLevel را بررسی کنید)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] حجم نامعتبر")
        # دریافت محدودیت‌های نماد
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] قیمت تغییر کرد، در حال تلاش دوباره...")
        await asyncio.sleep(0.1)
        # تلاش دوباره سفارش

    else:
        print(f"[X] خطا: {e.mql_error_trade_description()}")
```

### مثال ۳: منطق تلاش دوباره برای خطاهای موقت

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
    """ثبت سفارش با منطق خودکار تلاش دوباره."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # موفقیت
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - تلاش دوباره فوری
            if is_retcode_requote(retcode):
                print(f"Requote در تلاش {attempt}، در حال تلاش دوباره...")
                await asyncio.sleep(0.1)
                continue

            # خطای قابل تلاش دوباره - عقب‌نشینی نمایی
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"خطای موقت در تلاش {attempt}، "
                      f"انتظار {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # خطای دائمی - تلاش دوباره را متوقف کنید
            raise RuntimeError(
                f"خطای دائمی: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # خطای دیگر (شبکه و غیره)
            raise

    raise RuntimeError(f"پس از {max_retries} تلاش ناموفق بود")

# استفاده
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"سفارش ثبت شد: #{ticket}")
except Exception as e:
    print(f"ثبت سفارش ناموفق بود: {e}")
```

### مثال ۴: استفاده از check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode پیام قالب‌بندی‌شده چاپ می‌کند و در صورت موفقیت True برمی‌گرداند
if check_retcode(result.returned_code, "Order placement"):
    print(f"Ticket سفارش: {result.order}")

# خروجی در صورت موفقیت:
#   [OK] Order placement successful (RetCode: 10009)

# خروجی در صورت شکست (مثلاً بسته بودن بازار):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      راهنمایی: بازار بسته است - ساعات معاملاتی را بررسی کنید
```

### مثال ۵: تغییر SL/TP با اعتبارسنجی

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
    print("[OK] SL/TP با موفقیت به‌روزرسانی شد")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP جدید مانند جاری - هیچ اقدامی انجام نشد")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] موقعیت قبلاً توسط SL/TP یا به‌صورت دستی بسته شده است")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] فاصله SL/TP نامعتبر")
        # دریافت سطح استاپ نماد
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   حداقل فاصله: {symbol_info.spread} points")

    else:
        print(f"[X] تغییر ناموفق بود: {get_retcode_message(retcode)}")
```

---

## بهترین شیوه‌ها

### انجام دهید:

1. **همیشه returned_code را بررسی کنید** پس از عملیات معاملاتی
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # موفقیت
       pass
   ```

2. **از توابع کمک‌کننده استفاده کنید** برای کد تمیزتر
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **requoteها را دوباره تلاش کنید** (10004، 10020)
   ```python
   if is_retcode_requote(retcode):
       # تلاش دوباره با قیمت به‌روزشده
       pass
   ```

4. **مارجین را پیش از معامله بررسی کنید** تا از 10019 اجتناب کنید
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("مارجین ناکافی!")
   ```

### ❌ انجام ندهید:

1. **returned_code را نادیده نگیرید** - گرفتن تنها exceptionها کافی نیست!
   ```python
   # ❌ اشتباه - خطرناک! این شبیه موفقیت است اما معامله ممکن است ناموفق بوده باشد!
   try:
       result = await service.place_order(request)
       print(f"سفارش: {result.order}")  # ← نه! اگر معامله ناموفق بوده این ممکن است 0 باشد
       # نبود بررسی RetCode = شکست‌های خاموش!
   except ApiError:
       pass

   # ✅ درست - همیشه returned_code را بررسی کنید
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # حالا می‌دانیم معامله موفق شد
           print(f"سفارش: {result.order}")
       else:
           # معامله ناموفق بود - خطا را مدیریت کنید
           print(f"ناموفق: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # مدیریت خطای API/اتصال
       print(f"خطای API: {e}")
   ```

2. **از اعداد جادویی استفاده نکنید** - از ثابت‌ها استفاده کنید
   ```python
   # اشتباه:
   if retcode == 10009: ...

   # درست:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **خطاهای دائمی را دوباره تلاش نکنید** (مارجین ناکافی، بسته بودن بازار)
   ```python
   # از is_retcode_retryable() برای بررسی استفاده کنید
   if is_retcode_retryable(retcode):
       # تلاش دوباره امن است
       pass
   ```

4. **فرض نکنید نبود exception = موفقیت**
   ```python
   # باید هم exception و هم RetCode را بررسی کنید
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"معامله ناموفق بود: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # مدیریت خطا
       pass
   ```

---

## ℹ️ جدول مرجع سریع

| دسته | RetCodes | اقدام |
|----------|----------|--------|
| **موفقیت** | 10008, 10009, 10010 | به‌طور عادی ادامه دهید |
| **Requote** | 10004, 10020 | فوراً دوباره تلاش کنید |
| **موقت** | 10012, 10021, 10024, 10028, 10029, 10031 | با تأخیر دوباره تلاش کنید |
| **اعتبارسنجی** | 10013-10016, 10022, 10030, 10035, 10038 | پارامترها را اصلاح کنید |
| **محدودیت‌ها** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | شرایط معاملاتی را بررسی کنید |
| **حدها** | 10019, 10033, 10034, 10040 | حجم/موقعیت‌ها را کاهش دهید |
| **وضعیت** | 10023, 10025, 10036, 10039 | وضعیت جاری را بررسی کنید |
| **رد** | 10006, 10007, 10041 | درخواست را بررسی کنید |
| **فنی** | 10011 | با پشتیبانی تماس بگیرید |

---

## مرجع ثابت‌ها

همه ثابت‌های RetCode در `package/MetaRpcMT5/helpers/errors.py` تعریف شده‌اند:

```python
# کدهای موفقیت
TRADE_RETCODE_SUCCESS = 0           # Success (generic, rarely used - prefer DONE)
TRADE_RETCODE_DONE = 10009          # Request completed successfully
TRADE_RETCODE_DONE_PARTIAL = 10010  # Only part of the request was completed
TRADE_RETCODE_PLACED = 10008        # Order placed (pending order activated)

# کدهای requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (price changed, need to retry)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prices changed (same as requote)

# کدهای رد درخواست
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

# نام مستعار سازگاری با نسخه‌های قبل
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# کدهای محدودیت معاملاتی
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

# کدهای محدودیت منابع
TRADE_RETCODE_NO_MONEY = 10019          # Not enough money (insufficient margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Number of pending orders reached the limit
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volume of orders and positions reached the limit
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Number of open positions reached the limit

# کدهای مشکل فنی
TRADE_RETCODE_ERROR = 10011             # Request processing error
TRADE_RETCODE_TIMEOUT = 10012           # Request canceled by timeout
TRADE_RETCODE_NO_QUOTES = 10021         # No quotes to process the request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Too frequent requests
TRADE_RETCODE_LOCKED = 10028            # Request locked for processing
TRADE_RETCODE_FROZEN = 10029            # Order or position frozen
TRADE_RETCODE_NO_CONNECTION = 10031     # No connection with the trade server

# نام‌های مستعار سازگاری با نسخه‌های قبل
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# کدهای مدیریت وضعیت
TRADE_RETCODE_ORDER_CHANGED = 10023     # Order state changed during request
TRADE_RETCODE_NO_CHANGES = 10025        # No changes in request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position with specified ID already closed
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # A close order already exists for position
TRADE_RETCODE_REJECT_CANCEL = 10041     # Pending order activation rejected and canceled
```


## نتیجه نامعلوم معامله (شکست transport)

یک فراخوانی معامله — `order_send`، `order_modify`، `order_close` — می‌تواند در سطح **transport** شکست بخورد (gRPC `UNAVAILABLE`، `DEADLINE_EXCEEDED`، `UNKNOWN` یا `INTERNAL`) **پس از آن‌که درخواست ممکن است از قبل به ترمینال رسیده باشد**. فرستادن دوباره آن می‌تواند یک معامله **تکراری** ثبت کند، پس SDK آن را به‌طور خودکار دوباره تلاش **نمی‌کند** — به‌جای آن `TradeOutcomeUnknownError` برمی‌انگیزد. فراخوانی‌های غیرمعاملاتی (فقط‌خواندنی) همچنان به‌صورت شفاف دوباره تلاش/متصل می‌شوند.

`TradeOutcomeUnknownError` هم‌زمان یک `ApiError` است (که `error_code` آن `"TRADE_OUTCOME_UNKNOWN"` است) و یک `grpc.aio.AioRpcError` است که `code()` / `details()` آن وضعیت transport اصلی را حمل می‌کند، پس هم `except ApiError` و هم `except grpc.RpcError` آن را می‌گیرند. ویژگی `operation` آن نام فراخوانی ناموفق را می‌گوید.

**کورکورانه دوباره نفرستید.** سفارش ممکن است اجرا شده یا نشده باشد. ابتدا با وضعیت واقعی تطبیق دهید (`order_history`، `opened_orders`) و فقط در صورتی دوباره بفرستید که تأیید کنید معامله انجام نشده است.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Transport شکست خورد پس از آن‌که درخواست ممکن است به ترمینال رسیده باشد - دوباره نفرستید.
    # پیش از هر تلاش دوباره با order_history / opened_orders تطبیق دهید.
    print(f"نتیجه نامعلوم برای {e.operation}: {e.code()} {e.details()}")
```
