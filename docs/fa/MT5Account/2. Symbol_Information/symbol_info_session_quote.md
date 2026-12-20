# دریافت زمان‌های نشست نرخ نماد

> **درخواست:** بازیابی زمان‌های شروع و پایان نشست نرخ برای نماد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_session_quote(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoSessionQuote` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی زمان‌های شروع و پایان نشست نرخ برای یک نماد در یک روز خاص از هفته.
* **چرا به آن نیاز دارید.** بدانید چه زمانی می‌توانید نرخ‌های قیمت نمادها را دریافت کنید، درک ساعات بازار.
* **چه زمانی استفاده کنید.** برای بررسی در دسترس بودن نرخ نماد، برنامه‌ریزی زمان‌بندی‌های معامله خودکار، اعتبارسنجی زمان‌های باز بودن بازار.

---

## 🎯 هدف

از آن برای کوئری زمان‌بندی‌های نشست نرخ استفاده کنید:

* دریافت ساعات نشست نرخ نماد برای هر روز
* بررسی اینکه چه زمانی به‌روزرسانی‌های قیمت در دسترس‌اند
* اعتبارسنجی زمان‌های باز/بسته شدن بازار
* برنامه‌ریزی زمان‌بندی‌های پایش نرخ
* درک وقفه‌های نشست
* هماهنگی با نشست‌های معاملاتی

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_session_quote - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## امضای متد

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**پیام درخواست:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 ورودی

| پارامتر       | نوع                      | توضیحات                  |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (الزامی)          | نام نماد                  |
| `day_of_week`   | `DayOfWeek` (enum)        | روز هفته (SUNDAY، MONDAY، و غیره) |
| `session_index` | `int` (الزامی)          | اندیس نشست (معمولاً 0 برای نشست اصلی) |
| `deadline`    | `datetime` (اختیاری)     | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC) |
| `cancellation_event` | `asyncio.Event` (اختیاری) | رویداد برای لغو عملیات |

---

## ⬆️ خروجی

| فیلد   | نوع        | نوع پایتون | توضیحات           |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | زمان شروع نشست (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | زمان پایان نشست (google.protobuf.Timestamp)   |

**مقدار بازگشتی:** این متد شیء `SymbolInfoSessionQuoteData` را با فیلدهای Timestamp از نوع `from` و `to` برمی‌گرداند.

---

## 🧱 enum های مرتبط (از proto)

> **نکته:** در کد پایتون، از ثابت‌ها مستقیماً از ماژول market_info استفاده کنید.

### `DayOfWeek`

تعریف‌شده در `mt5-term-api-market-info.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `SUNDAY` | 0 | یکشنبه |
| `MONDAY` | 1 | دوشنبه |
| `TUESDAY` | 2 | سه‌شنبه |
| `WEDNESDAY` | 3 | چهارشنبه |
| `THURSDAY` | 4 | پنجشنبه |
| `FRIDAY` | 5 | جمعه |
| `SATURDAY` | 6 | شنبه |

**استفاده در پایتون:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نشست نرخ دوشنبه
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"از: {getattr(session, 'from').seconds}s، تا: {session.to.seconds}s")
```

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **قالب Timestamp:** فیلدهای `from` و `to` اشیاء `google.protobuf.Timestamp` با attribute های `seconds` و `nanos` هستند.
* **تفسیر زمان:** زمان‌ها نشان‌دهنده ثانیه از نیمه‌شب (00:00) برای روز مشخص‌شده هستند.
* **اندیس نشست:** بیشتر نمادها یک نشست اصلی (اندیس 0) دارند. برخی ممکن است چند نشست داشته باشند (وقفه‌های ناهار، و غیره).
* **چند نشست:** اگر نمادی چند نشست نرخ در روز داشته باشد، از مقادیر مختلف session_index (0، 1، 2...) استفاده کنید.
* **منطقه زمانی:** زمان‌ها در منطقه زمانی سرور کارگزار هستند، نه UTC.
* **بدون نشست:** اگر نشستی وجود نداشته باشد، متد ممکن است خطا یا timestamp های صفر برگرداند.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت نشست نرخ دوشنبه

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نشست نرخ دوشنبه
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"نشست نرخ دوشنبه:")
print(f"  از: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  تا: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) دریافت تمام نشست‌های نرخ هفتگی

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "یکشنبه",
    market_info_pb2.MONDAY: "دوشنبه",
    market_info_pb2.TUESDAY: "سه‌شنبه",
    market_info_pb2.WEDNESDAY: "چهارشنبه",
    market_info_pb2.THURSDAY: "پنجشنبه",
    market_info_pb2.FRIDAY: "جمعه",
    market_info_pb2.SATURDAY: "شنبه"
}

print("نشست‌های نرخ EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} بدون نشست")
```

### 3) تبدیل timestamp به زمان خوانا

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """تبدیل Timestamp پروتوباف به datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# دریافت نشست
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# تبدیل به اشیاء time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"نشست نرخ: {from_time} - {to_time}")
# خروجی: Quote session: 00:00:00 - 23:59:59
```

### 4) بررسی اینکه نماد در روز خاص نشست نرخ دارد

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """بررسی اینکه نماد در روز مشخص‌شده نشست نرخ دارد"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # بررسی اینکه نشست زمان‌های معتبر دارد (نه صفر)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# استفاده
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD در شنبه نرخ دارد")
else:
    print("EURUSD در شنبه نرخ ندارد")
```

### 5) دریافت نشست با timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"نشست با موفقیت دریافت شد")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

### 6) بررسی چند نشست (وقفه‌های ناهار)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """دریافت تمام نشست‌های نرخ برای یک نماد در یک روز خاص"""
    sessions = []
    session_index = 0

    while session_index < 10:  # حداکثر 10 نشست
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # بررسی معتبر بودن نشست
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# استفاده
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"تعداد {len(sessions)} نشست نرخ یافت شد:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  نشست {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 همچنین ببینید

* [symbol_info_session_trade](./symbol_info_session_trade.md) - دریافت زمان‌های نشست معامله
* [symbol_info_integer](./symbol_info_integer.md) - دریافت دیگر ویژگی‌های integer نماد
* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی‌های double نماد
