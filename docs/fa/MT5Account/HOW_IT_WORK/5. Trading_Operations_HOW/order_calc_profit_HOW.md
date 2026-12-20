## order_calc_profit — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد سطح‌پایین `order_calc_profit()` برای **محاسبه سود یا زیان بالقوه پیش از اجرای معامله** استفاده کنید.

مهم: در این مثال **هیچ عملیات معاملاتی انجام نمی‌شود**. متد صرفاً برای محاسبه استفاده می‌شود — مانند یک ماشین‌حساب، نه یک اقدام.

وظیفه اصلی مثال:

> محاسبه نسبت ریسک/پاداش برای ارزیابی توجیه‌پذیری معامله پیش از باز کردن یک موقعیت.

---

## امضای متد

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

نکات کلیدی:

* این متد ناهمگام است
* معامله باز نمی‌کند
* وجوه را رزرو نمی‌کند
* وضعیت حساب را تغییر نمی‌دهد
* فقط مقدار سود/زیان محاسبه‌شده را برمی‌گرداند

---

## 🧩 مثال کد — محاسبه ریسک/پاداش

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # 50 pips SL
        take_profit = 1.10100  # 100 pips TP

        # محاسبه زیان بالقوه (برخورد به SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # محاسبه سود بالقوه (برخورد به TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[تحلیل ریسک/پاداش]")
        print(f"  ورود: {entry}")
        print(f"  SL: {stop_loss} (ریسک: ${risk:.2f})")
        print(f"  TP: {take_profit} (پاداش: ${reward:.2f})")
        print(f"  نسبت R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ اتصال و راه‌اندازی

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

در این مرحله:

* نمونه MT5Account با اطلاعات اتصال ایجاد می‌شود
* اتصال به ترمینال MetaTrader 5 از طریق gRPC برقرار می‌شود
* نماد نمودار پایه برای مقداردهی اولیه مشخص می‌شود

این رویه استاندارد اتصال است که پیش از هر عملیاتی لازم است.

---

### 2️⃣ تعریف پارامترهای معامله

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

در اینجا:

* قیمت ورود تعریف می‌شود (قیمت باز شدن برنامه‌ریزی‌شده)
* سطح stop loss با فاصله 50 pips زیر ورود تنظیم می‌شود
* سطح take profit با فاصله 100 pips بالای ورود تنظیم می‌شود

این‌ها **مقادیر فرضی** برای اهداف برنامه‌ریزی هستند. هنوز هیچ معامله‌ای باز نشده است.

---

### 3️⃣ محاسبه زیان بالقوه (ریسک)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

درک این نکته مهم است:

* معامله **باز نمی‌شود**
* محاسبه می‌کنیم اگر stop loss فعال شود چه اتفاقی می‌افتد
* `open_price=entry` و `close_price=stop_loss` بدترین سناریو را شبیه‌سازی می‌کنند
* `abs()` استفاده می‌شود زیرا زیان مقدار منفی برمی‌گرداند

این request یک عملیات *برنامه‌ریزی‌شده* را توصیف می‌کند، نه یک عملیات واقعی.

---

### 4️⃣ محاسبه سود بالقوه (پاداش)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

در این مرحله:

* سرور سود را در صورت فعال شدن take profit محاسبه می‌کند
* همان پارامترهای معامله (نماد، حجم، نوع سفارش)
* فقط `close_price` متفاوت است — اکنون سطح take profit است
* نتیجه مقدار مثبتی است که سود بالقوه را نشان می‌دهد

در این فرایند هیچ وضعیت حسابی تغییر نمی‌کند.

---

### 5️⃣ محاسبه نسبت ریسک/پاداش

```python
rr_ratio = reward / risk
```

در اینجا کد کاربر:

* پاداش بالقوه را بر ریسک بالقوه تقسیم می‌کند
* نسبت ریسک/پاداش را تولید می‌کند
* مثال: اگر پاداش=$100 و ریسک=$50 باشد، R:R = 2.0 (یا 1:2)

API در این مرحله مشارکت ندارد — این منطق تجاری خالص است.

---

### 6️⃣ نمایش نتایج

```python
print(f"[تحلیل ریسک/پاداش]")
print(f"  ورود: {entry}")
print(f"  SL: {stop_loss} (ریسک: ${risk:.2f})")
print(f"  TP: {take_profit} (پاداش: ${reward:.2f})")
print(f"  نسبت R:R: 1:{rr_ratio:.2f}")
```

مثال خروجی:

```
[تحلیل ریسک/پاداش]
  ورود: 1.1
  SL: 1.0995 (ریسک: $50.00)
  TP: 1.101 (پاداش: $100.00)
  نسبت R:R: 1:2.00
```

این به معامله‌گر نشان می‌دهد که به‌ازای هر $1 ریسک‌شده، می‌تواند $2 به‌دست آورد — یک نسبت ریسک/پاداش مطلوب 1:2.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`order_calc_profit()`**:

* محاسبه سود را در سمت سرور انجام می‌دهد
* ویژگی‌های نماد، اندازه lot و حرکت قیمت را در نظر می‌گیرد
* چیزی باز نمی‌کند
* بر حساب اثر نمی‌گذارد

**کد کاربر**:

* سطوح ورود، stop loss و take profit را تعریف می‌کند
* دو محاسبه انجام می‌دهد (ریسک و پاداش)
* نتیجه را تفسیر می‌کند
* تصمیم‌های معاملاتی را بر اساس نسبت R:R می‌گیرد

---

## خلاصه

این مثال یک الگوی حرفه‌ای معاملاتی را نشان می‌دهد:

> **برنامه‌ریزی معامله → محاسبه ریسک → محاسبه پاداش → ارزیابی نسبت → تصمیم‌گیری**

متد `order_calc_profit()` دقیقاً برای مرحله برنامه‌ریزی در نظر گرفته شده است و باید **پیش از باز کردن معامله** استفاده شود، نه پس از آن.

این امکان اتخاذ تصمیم‌های آگاهانه را بدون به‌خطر انداختن وضعیت حساب فراهم می‌کند.

**موارد استفاده معمول:**

* محاسبه نسبت ریسک/پاداش پیش از ورود به معامله
* تعیین اینکه آیا چیدمان معامله با قواعد معاملاتی شما مطابقت دارد (مثلاً حداقل 1:2 R:R)
* محاسبه ارزش pip برای اندازه‌های مختلف lot
* مقایسه سودآوری میان نمادهای مختلف
* برنامه‌ریزی راهبردهای خروج بر اساس سود/زیان مورد انتظار
