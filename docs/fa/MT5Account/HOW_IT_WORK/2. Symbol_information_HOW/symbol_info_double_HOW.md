## symbol_info_double — چگونه کار می‌کند

---

## 📌 مرور کلی

این نمونه نشان می‌دهد چگونه می‌توان یک **ویژگی عددی یک نماد معاملاتی** را با استفاده از متد ناهمگام سطح‌پایین `symbol_info_double()` بازیابی کرد.

این متد برای خواندن پارامترهای نماد استفاده می‌شود که در MetaTrader به صورت اعداد اعشاری نمایش داده می‌شوند: swapها، spreadها، گام قیمت، حداقل فاصله‌ها و دیگر ویژگی‌های معاملاتی.

هر فراخوانی متد **یک ویژگی عددی مشخص از یک نماد** را درخواست می‌کند.

---

## امضای متد

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و باید با `await` فراخوانی شود
* `symbol` — نام نماد معاملاتی (برای مثال `"GBPUSD"`)
* `property` مشخص می‌کند **کدام ویژگی عددی نماد** بازیابی شود
* `deadline` و `cancellation_event` زمان اجرا را کنترل می‌کنند
* این متد یک شیء با مقدار ویژگی عددی بازمی‌گرداند

---

## 🧩 نمونه کد — دریافت نرخ‌های swap برای یک نماد

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # دریافت swap مربوط به long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # دریافت swap مربوط به short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap برای {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

در این نمونه، `symbol_info_double()` برای بازیابی مقادیر swap برای موقعیت‌های long و short یک نماد استفاده می‌شود.

---

## 🟢 توضیح مفصل

---

### 1️⃣ درخواست ویژگی عددی نماد

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

در این مرحله، یک فراخوانی ناهمگام اجرا می‌شود.

* نام نماد به متد ارسال می‌شود
* آرگومان دوم نوع ویژگی عددی را مشخص می‌کند
* یک درخواست به ترمینال اجرا می‌شود

نتیجه یک شیء پاسخ است که شامل مقدار ویژگی می‌باشد.

---

### 2️⃣ فراخوانی مکرر برای ویژگی دیگر

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

متد دوباره فراخوانی می‌شود، اما با مقدار `property` متفاوت.

مهم:

* هر فراخوانی **دقیقاً یک ویژگی** را درخواست می‌کند
* مقادیر کَش نمی‌شوند
* هر پارامتر با یک درخواست جداگانه بازیابی می‌شود

---

### 3️⃣ استخراج مقدار عددی

```python
long_swap_data.value
short_swap_data.value
```

شیء بازگشتی شامل فیلد `value` است.

* این فیلد مقدار عددی ویژگی را نگه می‌دارد
* نوع مقدار `float` است

پس از استخراج `.value`، می‌توانید با عدد به عنوان یک مقدار معمولی پایتون کار کنید.

---

### 4️⃣ استفاده از داده‌های بازیابی‌شده

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

مقادیر بازیابی‌شده در یک دیکشنری ترکیب می‌شوند.

این کار صرفاً برای راحتی کد فراخوان انجام می‌شود — متد `symbol_info_double()`:

* ویژگی‌ها را ترکیب نمی‌کند
* مقادیر را تفسیر نمی‌کند
* نمی‌داند چگونه استفاده خواهند شد

---

## خلاصه

در این نمونه، `symbol_info_double()` به عنوان منبعی از پارامترهای عددی نماد معاملاتی استفاده می‌شود.

این متد به تعداد ویژگی‌هایی که باید بازیابی شوند فراخوانی می‌شود و تمام منطق پردازش و ترکیب داده‌ها در سمت کاربر انجام می‌گیرد.
