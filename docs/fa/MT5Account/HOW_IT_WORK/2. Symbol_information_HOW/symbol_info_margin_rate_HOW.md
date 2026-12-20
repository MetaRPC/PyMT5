## symbol_info_margin_rate — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان **الزامات مارجین برای یک نماد معاملاتی** را بسته به جهت معامله با استفاده از متد ناهمگام سطح‌پایین `symbol_info_margin_rate()` بازیابی کرد.

برخلاف پارامترهای نماد که به جهت وابسته نیستند (digits، spread، swap و غیره)، الزامات مارجین می‌توانند **برای BUY و SELL متفاوت باشند**.

این متد زمانی استفاده می‌شود که نیاز دارید بدانید:

* برای باز کردن یک موقعیت چه مقدار مارجین لازم است
* آیا شرایط برای خرید و فروش یکسان است
* نوع حساب یا ابزار چگونه بر محاسبات مارجین تأثیر می‌گذارد

---

## امضای متد

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و باید با `await` فراخوانی شود
* `symbol` — نام نماد معاملاتی (برای مثال `"XAUUSD"`)
* `order_type` جهت معامله را مشخص می‌کند (`BUY`، `SELL` و غیره)
* `deadline` و `cancellation_event` زمان اجرا را کنترل می‌کنند
* این متد یک شیء با ضرایب مارجین بازمی‌گرداند

---

## 🧩 نمونه کد — مقایسه مارجین برای BUY و SELL

```python
# دریافت نرخ‌های مارجین BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# دریافت نرخ‌های مارجین SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"نرخ‌های مارجین XAUUSD:")
print(f"  BUY  - اولیه: {buy_rates.initial_margin_rate}، نگهداری: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - اولیه: {sell_rates.initial_margin_rate}، نگهداری: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  نرخ‌های مارجین یکسان برای هر دو جهت (حساب hedge)")
else:
    print("  نرخ‌های مارجین متفاوت (نوع حساب را بررسی کنید)")
```

در این نمونه، متد دو بار برای همان نماد اما با جهت‌های معامله متفاوت فراخوانی می‌شود.

---

## 🟢 توضیح مفصل

---

### 1️⃣ درخواست پارامترهای مارجین برای BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

در این مرحله:

* یک فراخوانی ناهمگام اجرا می‌شود
* نام نماد و نوع سفارش BUY به ترمینال ارسال می‌شوند
* یک شیء با پارامترهای مارجین برای خرید بازگردانده می‌شود

شیء بازگشتی شامل ضرایبی است که ترمینال هنگام محاسبه مارجین برای یک موقعیت BUY استفاده می‌کند.

---

### 2️⃣ درخواست پارامترهای مارجین برای SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

متد دوباره فراخوانی می‌شود:

* همان نماد
* همان متد
* جهت معامله متفاوت

نتیجه یک شیء دوم با پارامترهای مارجین است — این بار برای یک موقعیت SELL.

هر فراخوانی:

* مستقل است
* با یک درخواست جداگانه اجرا می‌شود
* تنها داده‌های جهت مشخص‌شده را بازمی‌گرداند

---

### 3️⃣ کار با داده‌های بازیابی‌شده

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

هر دو شیء (`buy_rates` و `sell_rates`) شامل فیلدهای یکسانی هستند:

* `initial_margin_rate` — ضریب مارجین اولیه
* `maintenance_margin_rate` — ضریب مارجین نگهداری

این‌ها مقادیر عددی هستند که می‌توانند:

* مقایسه شوند
* لاگ شوند
* در محاسبات خودتان استفاده شوند

---

### 4️⃣ مقایسه الزامات مارجین

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

منطق برنامه آغاز می‌شود.

در این نمونه، **مارجین اولیه** برای BUY و SELL مقایسه می‌شود:

* اگر مقادیر برابر باشند — شرایط مارجین متقارن است
* اگر متفاوت باشند — الزامات به جهت معامله وابسته‌اند

این مقایسه بخشی از API نیست — یک تصمیم در کد کاربر است.

---

### 5️⃣ تفسیر نتایج

```python
print("نرخ‌های مارجین یکسان برای هر دو جهت (حساب hedge)")
```

وقتی مقادیر مطابقت دارند، معمولاً می‌توان نتیجه گرفت که:

* حساب در حالت hedge کار می‌کند
* الزامات مارجین برای BUY و SELL یکسان است

---

```python
print("نرخ‌های مارجین متفاوت (نوع حساب را بررسی کنید)")
```

اگر مقادیر متفاوت باشند:

* مارجین به جهت موقعیت وابسته است
* این ممکن است به نوع حساب یا ابزار مربوط باشد

کد هیچ فرضی نمی‌کند، تنها واقعیت تفاوت را ثبت می‌کند.

---

## خلاصه

در این نمونه، `symbol_info_margin_rate()` برای بازیابی و مقایسه الزامات مارجین یک نماد در جهت‌های معامله متفاوت استفاده می‌شود.

این متد ضرایب مارجین را برای نماد و نوع سفارش مشخص‌شده بازمی‌گرداند و تمام منطق تحلیل و تفسیر در سمت کد فراخوان باقی می‌ماند.
