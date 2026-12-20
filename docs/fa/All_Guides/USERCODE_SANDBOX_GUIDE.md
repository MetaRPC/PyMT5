# راهنمای Sandbox کد کاربر

## این چیست؟

این **sandbox شما** برای نوشتن کد معاملاتی سفارشی MT5 در پایتون است. راه‌اندازی اتصال از قبل انجام شده - شما فقط باید منطق معاملاتی خود را اضافه کنید!

## 🏁 شروع سریع

1. **Case از قبل در main.py فعال است**
   - `examples/main.py` را باز کنید
   - Case "17" برای sandbox کد کاربر آماده استفاده است

2. **`examples/5_usercode/17_usercode.py` را باز کنید**
   - کد خود را بنویسید یا نمونه‌ها را از حالت کامنت خارج کنید

3. **اجرا:**
   ```bash
   cd examples
   python main.py usercode
   ```

همین! کد شما با اتصال کامل MT5 اجرا خواهد شد.

## نحوه استفاده

### گزینه ۱: نمونه‌ها را از حالت کامنت خارج کنید

این فایل شامل ۵ نمونه آماده استفاده است:

```python
# مثال ۱: دریافت موجودی حساب (Sugar - آسان‌ترین)
# balance = await sugar.get_balance()
# print(f"موجودی: {balance:.2f}")
```

فقط `#` را حذف کنید تا فعال شود!

### گزینه ۲: کد خودتان را بنویسید

منطق خود را بین نشانگرها اضافه کنید:

```python
# =================================================================
# کد شما اینجا
# =================================================================

# استراتژی معاملاتی شما اینجا...

# TODO: منطق معاملاتی خود را اینجا بنویسید
```

## دستورات در دسترس

کد خود را با این‌ها اجرا کنید:

```bash
# از پوشه examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## چه چیزی از قبل پیکربندی شده است

+ **Connection** - ترمینال MT5 از طریق gRPC متصل شده

+ **Configuration** - از `examples/0_common/settings.json` بارگذاری شده

+ **account** - کلاینت gRPC سطح‌پایین (MT5Account)

+ **service** - رپر سطح‌میانی (MT5Service)

+ **sugar** - Sugar API سطح‌بالا (MT5Sugar)

+ **async/await** - همه متدها ناهم‌زمان هستند

## 🧩 آیا می‌توانم سطوح API را ترکیب کنم؟

**بله!** می‌توانید هر سه سطح را در یک فایل استفاده کنید:

```python
# سطح‌پایین (protobuf مستقیم gRPC)
summary = await account.account_summary()
balance_pb = summary.account_balance

# سطح‌میانی (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# سطح‌بالا (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

هر سه متغیر هم‌زمان در دسترس هستند:

- `account` - برای کنترل کامل (protobuf gRPC)
- `service` - برای متدهای راحت (لایه Service)
- `sugar` - برای ساده‌ترین استفاده (Sugar API)

## مرجع سریع

### دریافت اطلاعات حساب

```python
# Sugar API (آسان‌ترین)
balance = await sugar.get_balance()
print(f"موجودی: {balance:.2f}")

# Service API (جزئیات بیشتر)
account_info = await service.get_account_summary()
print(f"موجودی: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (کنترل کامل)
summary = await account.account_summary()
print(f"موجودی: {summary.account_balance:.2f}")
```

### دریافت قیمت جاری

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### باز کردن سفارش بازاری

```python
# Sugar API (آسان‌ترین)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"سفارش باز شد: #{ticket}")
except Exception as e:
    print(f"سفارش ناموفق بود: {e}")

# با SL/TP بر حسب pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# محاسبه اندازه موقعیت بر اساس ریسک (۲٪ با SL پنجاه پیپی)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### ثبت سفارش معلق

```python
# Buy Limit با قیمت مطلق و SL/TP بر حسب pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop با قیمت مطلق
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit با قیمت مطلق و SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### دریافت موقعیت‌های باز

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"موقعیت‌های باز: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"سود: {pos.profit:.2f}")

# Service API با فیلترها
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### بستن موقعیت‌ها

```python
# بستن یک موقعیت مشخص
await sugar.close_position(ticket)

# بستن همه موقعیت‌ها برای یک نماد
await sugar.close_all_positions("EURUSD")

# بستن همه موقعیت‌ها (همه نمادها)
await sugar.close_all_positions()
```

### تغییر موقعیت

```python
# تغییر SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# تغییر فقط Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# تغییر فقط Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### محاسبه اندازه موقعیت

```python
# محاسبه اندازه موقعیت بر اساس ریسک
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"حجم برای ریسک ۲٪ با SL بیست پیپی: {volume:.2f} lot")

# سپس از حجم محاسبه‌شده استفاده کنید
ticket = await sugar.buy_market("EURUSD", volume)
```

## کدهای بازگشتی (RetCodes)

**همیشه پس از عملیات معاملاتی returned_code را بررسی کنید!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# ساخت request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # سفارش بازاری (قیمت توسط کارگزار پر می‌شود)
    # ... سایر fieldها
)

result = await service.place_order(request)

# بررسی RetCode
if result.returned_code == 10009:  # موفقیت برای سفارش‌های بازاری
    print(f"[OK] سفارش باز شد: #{result.order}")
elif result.returned_code == 10008:  # موفقیت برای سفارش‌های معلق
    print(f"[OK] سفارش معلق ثبت شد: #{result.order}")
else:
    print(f"[X] سفارش ناموفق بود: {result.comment} (code {result.returned_code})")
```

**RetCodeهای رایج:**

- `10009` - سفارش بازاری با موفقیت اجرا شد
- `10008` - سفارش معلق با موفقیت ثبت شد
- `10019` - پول ناکافی (مارجین ناکافی)
- `10016` - استاپ‌های نامعتبر (SL/TP به قیمت خیلی نزدیک)
- `10018` - بازار بسته است

فهرست کامل: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ مدیریت خطا

PyMT5 برای مدیریت خطا از exceptionهای پایتون استفاده می‌کند:

### 1. خطاهای اتصال/شبکه

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"خطای اتصال یا شبکه: {e}")
    return
```

### 2. خطاهای عملیات معاملاتی (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"معامله رد شد: {result.comment}")
```

**همیشه هر دو را بررسی کنید!**

### الگوی توصیه‌شده:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] موفقیت: سفارش #{result.order}")
    else:
        print(f"[X] ناموفق: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] خطا: {e}")
```

## 📝 مستندات

- [مرور کلی Master مربوط به MT5Account](../MT5Account/MT5Account.Master.Overview.md) - مرجع کامل API (۴۳ متد)
- [مرور کلی MT5Service](../MT5Service/MT5Service.Overview.md) - رپر سطح‌میانی (۳۷ متد)
- [مرور کلی Master مربوط به MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) - Sugar API سطح‌بالا (۶۲ متد + ۷ ویژگی)
- [مرجع کاربرد ENUMS](ENUMS_USAGE_REFERENCE.md) - همه ENUMها در یک جا

## 🔑 پیکربندی

پیکربندی توسط `load_settings()` از `examples/0_common/settings.json` خوانده می‌شود — این تنها پیکربندی‌ای است که نمونه‌ها استفاده می‌کنند (هیچ لایه `.env` وجود ندارد).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

الزامی: `user`، `password`، `grpc_server`، `mt_cluster`، `test_symbol`. `api_key` اختیاری است — به متغیر محیطی `MRPC_API_KEY` و سپس به `"TRIAL"` بازمی‌گردد.

برای لودر نگاه کنید به [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py).

## نکات

1. **ساده شروع کنید** - هر بار یک نمونه را از حالت کامنت خارج کنید

2. **از Sugar API استفاده کنید** - متدهایی مانند `buy_market_with_pips()` و 
`calculate_position_size()` از سطح‌پایین آسان‌تر هستند

3. **returned_code را بررسی کنید** - همیشه عملیات معاملاتی را اعتبارسنجی کنید (10009 = موفقیت)

4. **روی دمو آزمایش کنید** - مطمئن شوید ابتدا از حساب دمو استفاده می‌کنید!

5. **مستندات را بخوانید** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) همه کدهای خطا را توضیح می‌دهد

6. **از async/await استفاده کنید** - همه متدها ناهم‌زمان هستند

7. **Type hintها** - از تکمیل خودکار IDE برای تجربه توسعه بهتر استفاده کنید

8. **نمونه‌ها را بررسی کنید** - برای بیش از ۱۵ نمونه کارآمد به پوشه `examples/` نگاه کنید

## اشتباهات رایج

[X] **فراموش کردن استفاده از await**
```python
balance = sugar.get_balance()  # await را فراموش نکنید!
```

[+] **همیشه از await استفاده کنید**
```python
balance = await sugar.get_balance()
```

[X] **بررسی نکردن exceptionها**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # بدون try/except!
```

[+] **همیشه exceptionها را مدیریت کنید**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"سفارش باز شد: #{ticket}")
except Exception as e:
    print(f"خطا: {e}")
```

[X] **بررسی نکردن returned_code**
```python
result = await service.place_order(request)
# فرض بر موفقیت!
```

[+] **returned_code را برای عملیات معاملاتی بررسی کنید**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"معامله ناموفق بود: {result.comment}")
    return
```

## دریافت کمک

- **typeهای protobuf**: برای همه تعاریف protobuf به پوشه `package/MetaRpcMT5/` نگاه کنید
- **کدهای خطا**: نگاه کنید به [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **نمونه‌ها**: برای کد کارآمد به پوشه `examples/` نگاه کنید
- **مستندات API**: برای مرجع کامل به پوشه docs نگاه کنید

## مثال: استراتژی معاملاتی کامل

اینجا یک مثال کامل است که مدیریت درست خطا را نشان می‌دهد:

```python
async def run_user_code():
    """تابع sandbox شما - کد خود را اینجا بنویسید!"""

    try:
        # بارگذاری پیکربندی
        config = load_settings()
    except Exception as e:
        print(f"خطای پیکربندی: {e}")
        return

    try:
        # اتصال به MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"خطای اتصال: {e}")
        return

    # ساخت رپرهای service و sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # دریافت اطلاعات حساب
    try:
        balance = await sugar.get_balance()
        print(f"موجودی: {balance:.2f}")
    except Exception as e:
        print(f"خطای موجودی: {e}")
        return

    # محاسبه اندازه موقعیت بر اساس ریسک (۱٪ با SL پنجاه پیپی)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"خطای اندازه موقعیت: {e}")
        return

    # باز کردن موقعیت با حجم محاسبه‌شده
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] موقعیت باز شد: #{ticket} با {volume:.2f} lot")
    except Exception as e:
        print(f"خطای سفارش: {e}")
        return

    print("اجرای استراتژی تکمیل شد!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**معامله‌گری خوبی داشته باشید!**
