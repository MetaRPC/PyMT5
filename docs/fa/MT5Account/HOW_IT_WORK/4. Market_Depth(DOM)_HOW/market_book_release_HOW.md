## market_book_release — چطور کار می‌کند

---

## 📌 مرور کلی

متد `market_book_release()` برای **پایان‌دادن صریح به کار با Depth of Market (DOM)** یک نماد طراحی شده است.

این متد برای دریافت داده یا تحلیل بازار وجود ندارد، بلکه برای **مدیریت صحیح چرخه حیات DOM به‌عنوان یک resource** است.

این متد باید **همیشه** هنگام تکمیل کار با دفتر سفارش‌ها فراخوانی شود.

---

## چرا market_book_release وجود دارد

DOM **یک درخواست یک‌باره نیست**، بلکه یک resource فعال است:

* با فراخوانی `market_book_add()` باز می‌شود
* توسط سرور و ترمینال نگهداری می‌شود
* منابع مصرف می‌کند
* در طول زمان وجود دارد

`market_book_release()` برای **گفتن صریح به سیستم** لازم است که:

> «این دفتر سفارش‌ها دیگر لازم نیست، منابع می‌توانند آزاد شوند»

بدون این فراخوانی، DOM فعال تلقی می‌شود.

---

## امضای متد

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

نکات کلیدی:

* این متد ناهمگام است
* در یک اتصال از پیش برقرارشده کار می‌کند
* داده بازار برنمی‌گرداند
* اتصال به سرور را نمی‌بندد

---

## 🧩 مثال کد — لغو اشتراک تضمین‌شده از طریق Context Manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"اشتراک در DOM {symbol} ناموفق بود")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

این مثال الگوی استفاده صحیح از `market_book_release()` را نشان می‌دهد.

---

## 🟢 توضیح تفصیلی

---

### 1️⃣ باز کردن DOM

```python
await account.market_book_add(symbol)
```

DOM به وضعیت فعال منتقل می‌شود:

* ترمینال نگهداری دفتر سفارش‌ها را آغاز می‌کند
* داده از طریق `market_book_get()` در دسترس می‌شود

---

### 2️⃣ کار با دفتر سفارش‌ها درون Context

```python
yield
```

در این بلوک:

* باز بودن DOM تضمین شده است
* می‌توانید با اطمینان وضعیت آن را درخواست کنید
* کد کاربر می‌تواند به هر روشی خاتمه یابد

---

### 3️⃣ لغو اشتراک خودکار

```python
await account.market_book_release(symbol)
```

این کد **همیشه** اجرا می‌شود:

* در خروج عادی
* در `return`
* در exception

این یک تضمین کلیدی برای آزادسازی صحیح منابع است.

---

## market_book_release چه کاری انجام می‌دهد و چه کاری انجام نمی‌دهد

**انجام می‌دهد:**

* DOM را برای نماد می‌بندد
* منابع ترمینال و سرور را آزاد می‌کند
* اشتراک دفتر سفارش‌ها را خاتمه می‌دهد

**انجام نمی‌دهد:**

* اتصال را نمی‌بندد
* نشست معاملاتی را خاتمه نمی‌دهد
* بر نمادهای دیگر اثر نمی‌گذارد
* داده برنمی‌گرداند

---

## نقش متد سطح‌پایین

مرز روشن مسئولیت:

**`market_book_release()`**:

* چرخه حیات DOM را مدیریت می‌کند
* کار با resource را خاتمه می‌دهد

**کد کاربر**:

* تصمیم می‌گیرد چه زمانی DOM دیگر لازم نیست
* فراخوانی آزادسازی را تضمین می‌کند
* معماری را تعریف می‌کند (try/finally، context manager و غیره)

---

## خلاصه

متد `market_book_release()` برای یک هدف مشخص ساخته شده است:

> **پایان‌دادن صریح و ایمن به کار با دفتر سفارش‌ها**

این متد اختیاری نیست و باید یک **گام اجباری** در هر کار با DOM تلقی شود.

الگوی استفاده صحیح:

> **باز کردن DOM → کار → همیشه آزادسازی resource**
