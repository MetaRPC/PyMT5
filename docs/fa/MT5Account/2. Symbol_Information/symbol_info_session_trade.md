# دریافت زمان‌های نشست معامله نماد

> **درخواست:** بازیابی زمان‌های شروع و پایان نشست معامله برای نماد.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.symbol_info_session_trade(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.MarketInfo`
* **تعریف Proto:** `SymbolInfoSessionTrade` (تعریف‌شده در `mt5-term-api-market-info.proto`)

### RPC

* **سرویس:** `mt5_term_api.MarketInfo`
* **متد:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **کلاینت سطح‌پایین (تولیدشده):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** بازیابی زمان‌های شروع و پایان نشست معامله برای یک نماد در یک روز خاص از هفته.
* **چرا به آن نیاز دارید.** بدانید چه زمانی می‌توانید برای نمادها معامله ثبت کنید، درک تفاوت ساعات معاملاتی با ساعات نرخ.
* **چه زمانی استفاده کنید.** برای بررسی اینکه چه زمانی معامله مجاز است، اعتبارسنجی زمان‌های ثبت سفارش، برنامه‌ریزی زمان‌بندی‌های معامله خودکار.

---

## 🎯 هدف

از آن برای کوئری زمان‌بندی‌های نشست معامله استفاده کنید:

* دریافت ساعات نشست معامله نماد برای هر روز
* بررسی اینکه چه زمانی ثبت سفارش مجاز است
* اعتبارسنجی ساعات معاملاتی در برابر ساعات نرخ
* برنامه‌ریزی زمان‌بندی‌های معامله خودکار
* درک وقفه‌های نشست
* هماهنگی با ساعات بازار

---

## 📚 آموزش

برای توضیح جزئی خط‌به‌خط همراه با مثال‌ها، ببینید:
**-> [symbol_info_session_trade - نحوه کار](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## امضای متد

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**پیام درخواست:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**پیام پاسخ:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**مقدار بازگشتی:** این متد شیء `SymbolInfoSessionTradeData` را با فیلدهای Timestamp از نوع `from` و `to` برمی‌گرداند.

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

# دریافت نشست معاملاتی دوشنبه
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"ساعات معاملاتی: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 نکات و توصیه‌ها

* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect`.
* **timeout پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا timeout سرور) منتظر می‌ماند.
* **قالب Timestamp:** فیلدهای `from` و `to` اشیاء `google.protobuf.Timestamp` با attribute های `seconds` و `nanos` هستند.
* **تفسیر زمان:** زمان‌ها نشان‌دهنده ثانیه از نیمه‌شب (00:00) برای روز مشخص‌شده هستند.
* **اندیس نشست:** بیشتر نمادها یک نشست اصلی (اندیس 0) دارند. برخی ممکن است چند نشست داشته باشند (وقفه‌های ناهار، و غیره).
* **چند نشست:** اگر نمادی چند نشست معامله در روز داشته باشد، از مقادیر مختلف session_index (0، 1، 2...) استفاده کنید.
* **منطقه زمانی:** زمان‌ها در منطقه زمانی سرور کارگزار هستند، نه UTC.
* **بدون نشست:** اگر نشستی وجود نداشته باشد، متد ممکن است خطا یا timestamp های صفر برگرداند.
* **نشست‌های معامله در برابر نرخ:** نشست‌های معامله (زمانی که سفارش‌ها قابل ثبت‌اند) ممکن است با نشست‌های نرخ (زمانی که قیمت‌ها به‌روز می‌شوند) متفاوت باشند. برای درک برنامه کامل بازار از هر دو متد استفاده کنید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت نشست معامله دوشنبه

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نشست معامله دوشنبه
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"نشست معامله دوشنبه:")
print(f"  از: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  تا: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) دریافت تمام نشست‌های معامله هفتگی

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

print("نشست‌های معامله EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) مقایسه نشست‌های معامله در برابر نرخ

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# دریافت نشست معامله
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# دریافت نشست نرخ
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"نشست‌های دوشنبه XAUUSD:")
print(f"  معامله: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  نرخ: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  نشست‌های معامله و نرخ متفاوت‌اند!")
```

### 4) بررسی اینکه آیا اکنون معامله مجاز است

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """بررسی اینکه آیا معامله در زمان فعلی مجاز است"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # دوشنبه=1 در datetime، دوشنبه=1 در enum
    if day_of_week == 7:  # یکشنبه
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # زمان فعلی به ثانیه از نیمه‌شب
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # بررسی اینکه در نشست معاملاتی است
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# استفاده
if await is_trading_allowed(account, "EURUSD"):
    print("معامله مجاز است")
else:
    print("معامله بسته است")
```

### 5) دریافت تمام نشست‌های یک روز (چند نشست)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """دریافت تمام نشست‌های معامله برای یک نماد در یک روز خاص"""
    sessions = []
    session_index = 0

    while session_index < 10:  # حداکثر 10 نشست
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"تعداد {len(sessions)} نشست معامله یافت شد:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  نشست {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) دریافت نشست با timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"نشست با موفقیت دریافت شد")
except Exception as e:
    print(f"timeout یا خطا: {e}")
```

---

## 📚 همچنین ببینید

* [symbol_info_session_quote](./symbol_info_session_quote.md) - دریافت زمان‌های نشست نرخ
* [symbol_info_integer](./symbol_info_integer.md) - دریافت دیگر ویژگی‌های integer نماد
* [symbol_info_double](./symbol_info_double.md) - دریافت ویژگی‌های double نماد
