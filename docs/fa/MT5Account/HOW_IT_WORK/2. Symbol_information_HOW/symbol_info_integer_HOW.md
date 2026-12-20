## symbol_info_integer — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان **ویژگی‌های عدد صحیح یک نماد معاملاتی** را با استفاده از متد ناهمگام سطح‌پایین `symbol_info_integer()` بازیابی کرد.

این متد برای خواندن پارامترهای نماد استفاده می‌شود که در MetaTrader به صورت عدد صحیح نمایش داده می‌شوند: تعداد ارقام اعشار، spread، حالت‌های معاملاتی و دیگر ویژگی‌های عددی.

هر فراخوانی متد **یک ویژگی عدد صحیح مشخص از یک نماد** را درخواست می‌کند.

---

## امضای متد

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و باید با `await` فراخوانی شود
* `symbol` — نام نماد معاملاتی (برای مثال `"EURUSD"`)
* `property` مشخص می‌کند **کدام ویژگی عدد صحیح نماد** بازیابی شود
* `deadline` و `cancellation_event` زمان اجرا را کنترل می‌کنند
* این متد یک شیء با مقدار ویژگی عدد صحیح بازمی‌گرداند

---

## 🧩 نمونه کد — دریافت Digits و Spread

```python
# Get digits (decimal places)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Get spread in points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

در این نمونه، `symbol_info_integer()` برای بازیابی پارامترهایی استفاده می‌شود که مستقیماً بر محاسبات قیمت و شرایط معاملاتی نماد تأثیر می‌گذارند.

---

## 🟢 توضیح مفصل

---

### 1️⃣ درخواست تعداد ارقام اعشار

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

در این مرحله، یک فراخوانی ناهمگام اجرا می‌شود.

* نام نماد به متد ارسال می‌شود
* آرگومان دوم نوع ویژگی عدد صحیح (`SYMBOL_DIGITS`) را مشخص می‌کند
* ترمینال یک شیء پاسخ با نتیجه بازمی‌گرداند

خودِ مقدار عددی در فیلد `result.value` قرار دارد.

---

### 2️⃣ استفاده از مقدار بازیابی‌شده

```python
print(f"Digits: {result.value}")
```

* `result.value` — تعداد ارقام اعشار
* نوع مقدار — `int`
* این مقدار را می‌توان مستقیماً در محاسبات قیمت استفاده کرد

در این مرحله هیچ فراخوانی اضافی API رخ نمی‌دهد.

---

### 3️⃣ درخواست Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

متد دوباره برای همان نماد فراخوانی می‌شود، اما با ویژگی متفاوت.

مهم:

* هر فراخوانی **دقیقاً یک ویژگی** را بازیابی می‌کند
* مقادیر به صورت خودکار کَش نمی‌شوند
* هر ویژگی با یک فراخوانی جداگانه درخواست می‌شود

---

### 4️⃣ کار با مقدار Spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread بر حسب points
* مقدار یک عدد صحیح است
* مستقیماً و بدون تبدیل استفاده می‌شود

---

## خلاصه

در این نمونه، `symbol_info_integer()` به عنوان منبعی از پارامترهای عدد صحیح نماد معاملاتی استفاده می‌شود.

این متد برای هر ویژگی مورد نیاز جداگانه فراخوانی می‌شود و تمام منطق استفاده از مقادیر بازیابی‌شده در سمت کد فراخوان باقی می‌ماند.
