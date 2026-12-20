## symbols_total — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال `symbols_total()` سے **ٹریڈنگ سمبلز کی تعداد** لینے اور اس پر Market Watch usage حساب کرنے کا طریقہ دکھاتی ہے۔

`symbols_total()` صرف ایک عدد لوٹاتا ہے — تجزیہ آپ کے کوڈ میں۔

---

## میتھڈ کا دستخط

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

اہم نکات:

* `await` سے async کال
* `selected_only=True` — صرف Market Watch سمبلز
* `selected_only=False` — سرور پر تمام سمبلز
* واپسی: `total` والے آبجیکٹ میں

---

## 🧩 کوڈ کی مثال — Market Watch usage

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch Usage:")
    print(f"  Using {used} of {total} symbols ({usage_pct:.1f}%)")

    return result
```

دو مختلف پیرامیٹرز سے کال — کل بمقابلہ Market Watch۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ کل سمبلز

```python
all_data = await account.symbols_total(selected_only=False)
```

پلیٹ فارم پر دستیاب تمام سمبلز کی گنتی — `all_data.total`۔

---

### 2️⃣ Market Watch سمبلز

```python
mw_data = await account.symbols_total(selected_only=True)
```

صرف Market Watch میں شامل سمبلز — `mw_data.total`۔

---

### 3️⃣ اعداد نکالنا

```python
total = all_data.total
used = mw_data.total
```

مقامی Python — API کال نہیں۔

---

### 4️⃣ فیصد

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

صفر سے تقسیم سے بچاؤ۔

---

### 5️⃣ نتیجہ

```python
result = { ... }
```

`symbols_total()` صرف عدد دیتا ہے؛ ڈکشنری structure آپ بناتے ہیں۔

---

## کم سطح کے میتھڈ کا کردار

**`symbols_total()`:** گنتی لوٹاتا ہے — موازنہ یا فیصد نہیں۔

**`calculate_mw_usage()`:** دو کالیں، حساب، statistics۔

---

## خلاصہ

> **عدد لو — حساب کرو — نتیجہ سمجھو**

`symbols_total()` بنیادی ڈیٹا؛ تجزیہ مکمل طور پر user code پر۔