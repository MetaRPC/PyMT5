## opened_orders_tickets — چطور کار می‌کند

---

## 📌 مرور کلی

این مثال نشان می‌دهد چگونه از متد ناهمگام سطح‌پایین `opened_orders_tickets()` برای ردیابی **تغییرات وضعیت حساب معاملاتی بر اساس شناسه‌ها (ticket IDها)** استفاده کنید.

برخلاف `opened_orders()` که اطلاعات تفصیلی برمی‌گرداند، این متد برای **پایش سبک تغییرات** طراحی شده است:

* ظاهر شدن سفارش‌ها یا موقعیت‌های جدید
* بسته شدن موارد موجود

این متد به‌ویژه برای پایش پس‌زمینه و منطق واکنشی مفید است.

---

## امضای متد

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است و با `await` فراخوانی می‌شود
* پارامتر فیلتر نمی‌پذیرد
* فقط شناسه‌ها (تیکت‌ها) را برمی‌گرداند
* اطلاعات تفصیلی درباره سفارش‌ها یا موقعیت‌ها ندارد

---

## 🧩 مثال کد — پایش تغییرات بر اساس تیکت‌ها

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] تیکت جدید: #{ticket}")
                for ticket in closed:
                    print(f"[-] تیکت بسته‌شده: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

این مثال یک حلقه ساده مشاهده برای ردیابی تغییرات وضعیت معاملاتی را پیاده‌سازی می‌کند.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ ذخیره وضعیت قبلی

```python
previous_tickets = set()
```

* `set` برای مقایسه سریع استفاده می‌شود
* تیکت‌های تکرار قبلی را ذخیره می‌کند

---

### 2️⃣ دریافت فهرست تیکت‌های جاری

```python
data = await account.opened_orders_tickets()
```

در این مرحله:

* یک فراخوانی ناهمگام انجام می‌شود
* سرور موارد زیر را برمی‌گرداند:

  * `opened_orders_tickets`
  * `opened_position_tickets`

این‌ها دو فهرست مستقل از شناسه‌های عددی هستند.

---

### 3️⃣ ادغام سفارش‌ها و موقعیت‌ها

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

در اینجا:

* فهرست‌ها ادغام می‌شوند
* به یک `set` تبدیل می‌شوند
* وضعیت جاری تیکت‌های حساب ساخته می‌شود

---

### 4️⃣ مقایسه وضعیت‌ها

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

منطق استاندارد عملیات مجموعه استفاده می‌شود:

* `new` — تیکت‌هایی که از آخرین فراخوانی ظاهر شده‌اند
* `closed` — تیکت‌هایی که ناپدید شده‌اند

---

### 5️⃣ واکنش به تغییرات

```python
for ticket in new:
    print(f"[+] تیکت جدید: #{ticket}")
```

کد کاربر:

* خودش تصمیم می‌گیرد چگونه واکنش نشان دهد
* می‌تواند لاگ کند، UI را به‌روزرسانی کند، منطق را فعال کند

متد API تغییرات را تفسیر نمی‌کند.

---

### 6️⃣ به‌روزرسانی وضعیت

```python
previous_tickets = current_tickets
```

وضعیت جاری برای تکرار بعدی حلقه ذخیره می‌شود.

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`opened_orders_tickets()`**:

* فقط شناسه‌های سفارش و موقعیت را برمی‌گرداند
* قیمت، حجم یا سود ندارد
* تغییرات را در طول زمان ردیابی نمی‌کند

**`monitor_tickets()`**:

* حلقه فراخوانی را پیاده‌سازی می‌کند
* وضعیت‌ها را مقایسه می‌کند
* تعیین می‌کند چه چیزی ظاهر و چه چیزی ناپدید شده است
* تصمیم می‌گیرد

---

## خلاصه

این مثال الگوی **پایش سبک وضعیت** را نشان می‌دهد:

> **دریافت شناسه‌ها → مقایسه وضعیت‌ها → واکنش به تغییرات**

متد `opened_orders_tickets()` حداقل مجموعه داده را برای ردیابی تغییرات فراهم می‌کند، در حالی که تمام منطق پایش و تفسیر در سمت کد کاربر پیاده‌سازی می‌شود.
