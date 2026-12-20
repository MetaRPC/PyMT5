# MT5Service - مرور کلی API سطح میانی

---

## ⚠️ درک حیاتی

**MT5Service یک میان‌افزار معماری است** - بین MT5Account (gRPC protobuf) و MT5Sugar (منطق تجاری) قرار می‌گیرد.

### معماری سه‌لایه:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ منطق تجاری، الگوهای آماده، عملیات تک‌خطی                   │
└────────────────────┬─────────────────────────────────────┘
                     │  از متدهای Service استفاده می‌کند
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← شما اینجا هستید                  │
│ protobuf را به dataclass باز می‌کند                        │
│ (برخی متدها ارزش می‌افزایند، برخی عبوری‌اند)                 │
└────────────────────┬─────────────────────────────────────┘
                     │  متدهای Account را فرا می‌خواند
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ فراخوانی مستقیم gRPC، شیء Data protobuf بازمی‌گرداند        │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     ترمینال MT5
```

### بررسی واقعی ارزش

**همه متدهای MT5Service ارزش یکسانی نمی‌افزایند:**

- ✅ **ارزش بالا/بسیار بالا** - باز کردن پیچیده protobuf + تبدیل به dataclass

- ⚪ **ارزش متوسط/کم** - استخراج ساده فیلد protobuf

- ⚪ **بدون ارزش** - عبور مستقیم (`return await account.method()` یا `yield data`)

**نکته کلیدی:** MT5Service عمدتاً برای **نیازهای معماری MT5Sugar** وجود دارد. برای استفاده مستقیم، ارزش پردازشی واقعی هر متد را ارزیابی کنید.

---

## ناوبری سریع - مرور کلی بخش‌ها

### [1. اطلاعات حساب](./1.%20Account_Information.md)

**4 متد** - موجودی/Equity/مارجین/اهرم حساب

- ✅ 1 متد با ارزش بالا: `get_account_summary()` - 5 فراخوانی RPC را تجمیع می‌کند + تبدیل datetime

- ⚪ 3 متد بدون ارزش: رپرهای عبوری ساده برای سازگاری معماری

### [2. اطلاعات نماد](./2.%20Symbol_Information.md)

**13 متد** - ویژگی‌های نماد، نرخ‌ها، شرایط معاملاتی

- ✅ 9 متد ارزش دارند - MT5Account داده protobuf بازمی‌گرداند که نیاز به باز کردن دارد (بسیار بالا تا کم)
- ⚪ 4 متد بدون ارزش - عبور مستقیم برای سازگاری معماری

### [3. موقعیت‌ها و سفارش‌ها](./3.%20Positions_Orders.md)

**5 متد** - موقعیت‌های باز، سفارش‌های معلق، تاریخچه

- ✅ 1 متد با ارزش متوسط: `get_opened_tickets()` - protobuf repeated → لیست‌های پایتون را تبدیل می‌کند

- ⚪ 1 متد با ارزش کم: باز کردن ساده

- ⚪ 3 متد بدون ارزش: عبور مستقیم

### [4. عمق بازار](./4.%20Market_Depth.md)

**3 متد** - نرخ‌های سطح II، دفتر سفارش (DOM)

- ✅ 1 متد با ارزش بالا: `get_market_depth()` - protobuf repeated → List[BookInfo] را تبدیل می‌کند

- ⚪ 2 متد با ارزش متوسط: باز کردن ساده bool

### [5. عملیات معاملاتی](./5.%20Trading_Operations.md)

**6 متد** - اجرای سفارش، محاسبات مارجین

- ✅ 1 متد با ارزش بسیار بالا: `check_order()` - ساختار عمیقاً تودرتوی protobuf را استخراج می‌کند

- ✅ 2 متد با ارزش بالا: `place_order()`، `modify_order()` - 10 فیلد → dataclass را مسطح می‌کنند

- ⚪ 3 متد با ارزش کم: استخراج ساده تک‌فیلدی

### [6. متدهای استریم](./6.%20Streaming_Methods.md)

**5 مولد ناهمگام (async generator)** - تیک‌ها، معاملات، سودهای بلادرنگ

- ✅ 1 متد با ارزش بالا: `stream_ticks()` - تبدیل datetime + ساخت dataclass

- ⚪ 4 متد بدون ارزش: عبور مستقیم (`yield data`)

---

## همه 36 متد - گروه‌بندی‌شده بر اساس ارزش

### ✅ متدهایی که ارزش استفاده مستقیم دارند

**ارزش بسیار بالا** (1 متد):

- `check_order()` - `mql_trade_check_result` عمیقاً تودرتو را → OrderCheckResult استخراج می‌کند

**ارزش بالا** (7 متد):

- `get_account_summary()` - 5 فراخوانی RPC را تجمیع می‌کند + تبدیل datetime
- `get_symbol_params_many()` - 17 فیلد را تجمیع می‌کند + لیست protobuf را باز می‌کند
- `get_symbol_tick()` - Unix timestamp → datetime + باز کردن 8 فیلد
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - 10 فیلد protobuf را → dataclass OrderResult مسطح می‌کند
- `modify_order()` - 10 فیلد protobuf را → dataclass OrderResult مسطح می‌کند
- `get_market_depth()` - protobuf repeated را → dataclass List[BookInfo] تبدیل می‌کند
- `stream_ticks()` - protobuf Timestamp را → datetime + dataclass SymbolTick تبدیل می‌کند

**ارزش متوسط** (3 متد):

- `get_symbol_margin_rate()` - protobuf را باز می‌کند + dataclass می‌سازد
- `get_opened_tickets()` - protobuf repeated را → لیست‌های پایتون تبدیل می‌کند
- `subscribe_market_depth()` - `data.opened_successfully` را از protobuf باز می‌کند
- `unsubscribe_market_depth()` - `data.closed_successfully` را از protobuf باز می‌کند

### ⚪ متدهایی با ارزش حداقلی/بدون ارزش

**ارزش کم** (8 متد) - استخراج ساده تک‌فیلدی:

- `get_symbols_total()` - `data.total` را باز می‌کند
- `get_symbol_double()` - `data.value` را باز می‌کند
- `get_symbol_integer()` - `data.value` را باز می‌کند
- `get_symbol_string()` - `data.value` را باز می‌کند
- `get_positions_total()` - `data.total_positions` را باز می‌کند
- `close_order()` - `data.returned_code` را باز می‌کند
- `calculate_margin()` - `data.margin` را باز می‌کند
- `calculate_profit()` - `data.profit` را باز می‌کند

**بدون ارزش** (18 متد) - عبور مستقیم:

- `get_account_double()` - فقط `account.account_info_double()` را فرا می‌خواند
- `get_account_integer()` - فقط `account.account_info_integer()` را فرا می‌خواند
- `get_account_string()` - فقط `account.account_info_string()` را فرا می‌خواند
- `symbol_exist()` - فقط `account.symbol_exist()` را فرا می‌خواند
- `get_symbol_name()` - فقط `account.symbol_name()` را فرا می‌خواند
- `symbol_select()` - فقط `account.symbol_select()` را فرا می‌خواند
- `is_symbol_synchronized()` - فقط `account.symbol_is_synchronized()` را فرا می‌خواند
- `get_opened_orders()` - فقط `account.opened_orders()` را فرا می‌خواند
- `get_order_history()` - فقط `account.order_history()` را فرا می‌خواند
- `get_positions_history()` - فقط `account.positions_history()` را فرا می‌خواند
- `stream_trade_updates()` - فقط `yield data`
- `stream_position_profits()` - فقط `yield data`
- `stream_opened_tickets()` - فقط `yield data`
- `stream_transactions()` - فقط `yield data`

---

## چه زمانی MT5Service در برابر MT5Account

### از MT5Service استفاده کنید وقتی:

- ✅ متد ارزش قابل‌توجهی می‌افزاید (بالا/بسیار بالا از لیست بالا)
- ✅ به API تمیزتری از protobuf نیاز دارید (تبدیل datetime، dataclassها)
- ✅ با MT5Sugar کار می‌کنید (نیاز معماری)

### مستقیماً از MT5Account استفاده کنید وقتی:

- متد بدون/کم ارزش است (عبور مستقیم یا باز کردن ساده)
- به کنترل کامل روی ساختارهای protobuf نیاز دارید
- کارایی حیاتی است (از لایه اضافی اجتناب کنید)
- متد در MT5Service موجود نیست

**دسترسی به MT5Account از MT5Service:**

```python
account = service.get_account()
# حالا متدهای سطح پایین را مستقیماً فرا بخوانید
```

---

## الگوی استفاده

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # کلاینت gRPC سطح پایین
from pymt5.mt5_service import MT5Service  # رپر سطح میانی
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. ساخت MT5Account (کلاینت gRPC سطح پایین)
    account = MT5Account(
        user=12345678,  # شماره لاگین MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # پیش‌فرض "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID اختیاری برای نمونه ترمینال
    )

    # 2. اتصال به سرور MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # نام سرور/کلاستر کارگزار MT5
        base_chart_symbol="EURUSD",  # نماد برای مقداردهی اولیه چارت
        timeout_seconds=120
    )

    # 3. پیچیدن در MT5Service (سطح میانی)
    service = MT5Service(account)

    # 4. استفاده از متدهای با ارزش بالا
    summary = await service.get_account_summary()
    print(f"موجودی: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. برای متدهای بدون ارزش، فراخوانی مستقیم Account را در نظر بگیرید
    # به‌جای: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # فراخوانی مستقیم: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. بستن اتصال هنگام اتمام
    await account.disconnect()

asyncio.run(main())
```

---

## فهرست کامل متدها

### 1. اطلاعات حساب (4 متد)

**مرور کلی:** [Account_Information.md](./1.%20Account_Information.md)

| متد | ارزش | چه کاری می‌کند |
|--------|-------|--------------|
| `get_account_summary()` | ✅ بالا | 5 فراخوانی RPC را تجمیع می‌کند + تبدیل datetime |
| `get_account_double()` | ⚪ بدون | عبوری: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ بدون | عبوری: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ بدون | عبوری: `return await account.account_info_string()` |

---

### 2. اطلاعات نماد (13 متد)

**مرور کلی:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| متد | ارزش | چه کاری می‌کند |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ بسیار بالا | 17 فیلد را تجمیع می‌کند + لیست protobuf را باز می‌کند |
| `get_symbol_tick()` | ✅ بالا | Unix timestamp → datetime + باز کردن 8 فیلد |
| `get_symbol_session_quote()` | ✅ بالا | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ بالا | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ متوسط | protobuf را باز می‌کند + dataclass می‌سازد |
| `get_symbols_total()` | ⚪ کم | `data.total` را از protobuf باز می‌کند |
| `get_symbol_double()` | ⚪ کم | `data.value` را از protobuf باز می‌کند |
| `get_symbol_integer()` | ⚪ کم | `data.value` را از protobuf باز می‌کند |
| `get_symbol_string()` | ⚪ کم | `data.value` را از protobuf باز می‌کند |
| `symbol_exist()` | ⚪ بدون | عبوری: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ بدون | عبوری: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ بدون | عبوری: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ بدون | عبوری: `return await account.symbol_is_synchronized()` |

---

### 3. موقعیت‌ها و سفارش‌ها (5 متد)

**مرور کلی:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| متد | ارزش | چه کاری می‌کند |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ متوسط | protobuf repeated را → لیست‌های پایتون تبدیل می‌کند |
| `get_positions_total()` | ⚪ کم | `data.total_positions` را از protobuf باز می‌کند |
| `get_opened_orders()` | ⚪ بدون | عبوری: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ بدون | عبوری: `return await account.order_history()` |
| `get_positions_history()` | ⚪ بدون | عبوری: `return await account.positions_history()` |

---

### 4. عمق بازار (3 متد)

**مرور کلی:** [Market_Depth.md](./4.%20Market_Depth.md)

| متد | ارزش | چه کاری می‌کند |
|--------|-------|--------------|
| `get_market_depth()` | ✅ بالا | protobuf repeated را → dataclass List[BookInfo] تبدیل می‌کند |
| `subscribe_market_depth()` | ⚪ متوسط | `data.opened_successfully` را از protobuf باز می‌کند |
| `unsubscribe_market_depth()` | ⚪ متوسط | `data.closed_successfully` را از protobuf باز می‌کند |

---

### 5. عملیات معاملاتی (6 متد)

**مرور کلی:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| متد | ارزش | چه کاری می‌کند |
|--------|-------|--------------|
| `check_order()` | ✅ بسیار بالا | `mql_trade_check_result` عمیقاً تودرتو را → OrderCheckResult استخراج می‌کند (8 فیلد) |
| `place_order()` | ✅ بالا | 10 فیلد protobuf را → dataclass OrderResult مسطح می‌کند |
| `modify_order()` | ✅ بالا | 10 فیلد protobuf را → dataclass OrderResult مسطح می‌کند |
| `close_order()` | ⚪ کم | `data.returned_code` را از protobuf → int باز می‌کند |
| `calculate_margin()` | ⚪ کم | `data.margin` را از protobuf → float باز می‌کند |
| `calculate_profit()` | ⚪ کم | `data.profit` را از protobuf → float باز می‌کند |

---

### 6. متدهای استریم (5 مولد ناهمگام)

**مرور کلی:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| متد | ارزش | چه کاری می‌کند |
|--------|-------|--------------|
| `stream_ticks()` | ✅ بالا | protobuf Timestamp را → datetime تبدیل می‌کند + dataclass SymbolTick می‌سازد (8 فیلد) |
| `stream_trade_updates()` | ⚪ بدون | عبوری: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ بدون | عبوری: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ بدون | عبوری: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ بدون | عبوری: `async for data in account.on_trade_transaction(): yield data` |

---

## بهترین شیوه‌ها

### 1. از متدهای با ارزش بالا استفاده کنید

```python
# خوب - از متدهایی استفاده کنید که ارزش واقعی می‌افزایند
summary = await service.get_account_summary()  # 5 فراخوانی RPC را تجمیع می‌کند
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 17 فیلد را تجمیع می‌کند
result = await service.check_order(request)  # protobuf عمیقاً تودرتو را استخراج می‌کند

# در نظر بگیرید - برای متدهای بدون ارزش، مستقیماً Account را فرا بخوانید
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# به‌جای: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. عملیات معاملاتی را اعتبارسنجی کنید

```python
# همیشه پیش از place_order() از check_order() استفاده کنید - ارزش بسیار بالایی دارد!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"موفق! سفارش: {result.order}")
```

### 3. خطاها را مدیریت کنید

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"خطا: {e}")
```

### 4. برای استریم‌ها از رویدادهای لغو استفاده کنید

```python
import asyncio

cancel_event = asyncio.Event()

# از stream_ticks() با ارزش بالا استفاده کنید
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time از قبل datetime است!
    if should_stop:
        cancel_event.set()
```

---


**بر اساس ارزش پردازشی واقعی عاقلانه انتخاب کنید، نه فقط سطح API!**
