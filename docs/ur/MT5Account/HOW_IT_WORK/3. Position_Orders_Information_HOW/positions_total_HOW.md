## positions_total — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کم سطح کا async میتھڈ `positions_total()` سے **اکاؤنٹ پر کھلی پوزیشنز کی موجودہ تعداد** کیسے حاصل کی جائے اور اسے مقررہ ہدف سے کیسے موازنہ کیا جائے۔

یہ منظرنامہ risk مینجمنٹ اور ٹریڈنگ کی حالت پر کنٹرول کے لیے عام ہے:

* کھلی پوزیشنز کی زیادہ سے زیادہ تعداد محدود کرنا
* مطلوبہ تعداد کے ٹریڈز برقرار رکھنا
* اکاؤنٹ اوور لوڈ سے بچنا

میتھڈ صرف حقیقی (موجودہ) حالت کا ذریعہ ہے۔

---

## میتھڈ کا دستخط

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):

```

اہم نکات:

* میتھڈ async ہے اور `await` سے بلایا جاتا ہے
* کوئی فلٹر یا پیرامیٹر نہیں لیتا
* **صرف کھلی پوزیشنز کی تعداد** واپس کرتا ہے
* خود کوئی جانچ یا موازنہ نہیں کرتا

---

## 🧩 کوڈ کی مثال — پوزیشن کی تعداد کا ہدف سے موازنہ

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exactly at target: {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} above target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} below target ({current}/{target_positions})")

    return result

```

یہ مثال ٹریڈنگ کی حالت کی لاگو جانچ (حد کے مقابلے میں) دکھاتی ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ موجودہ پوزیشن کی تعداد حاصل کرنا

```python
data = await account.positions_total()
current = data.total_positions

```

اس مرحلے پر:

* ایک async درخواست جاتی ہے
* سرور **کھلی** پوزیشنز کی تعداد واپس کرتا ہے
* کوئی اضافی تفصیل نہیں بھیجی جاتی

میتھڈ موجودہ حالت دیتا ہے، تاریخ نہیں۔

---

### 2️⃣ ہدف سے موازنہ

```python
difference = current - target_positions

```

یہاں صارف کی منطق شروع ہوتی ہے:

* ہدف سے انحراف نکالا جاتا ہے
* مثبت مطلب — حد سے زیادہ پوزیشنز
* منفی مطلب — مطلوبہ سے کم پوزیشنز

---

### 3️⃣ اسٹیٹس بنانا

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"

```

اسٹیٹس مکمل طور پر صارف کی تعریف ہے:

* `exact` — تعداد ہدف کے برابر
* `above` — ضرورت سے زیادہ
* `below` — ضرورت سے کم

API نتیجہ خود interpret نہیں کرتا۔

---

### 4️⃣ نتیجے پر عمل

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...

```

اس مرحلے پر فیصلہ، لاگنگ، اور اگر چاہیں تو ٹریڈنگ لاджک (بند/کھولنا) چل سکتی ہے۔

---

### 5️⃣ مجموعی نتیجہ واپس کرنا

```python
return result

```

فنکشن پہلے سے سمجھی ہوئی حالت والا structure واپس کرتا ہے۔

---

## کم سطح کے میتھڈ کا کردار

ذمہ داریوں کی واضح حد:

**`positions_total()`**:

* صرف کھلی پوزیشنز کی تعداد
* «ہدف» یا «حد» کا مطلب نہیں جانتا
* فیصلہ نہیں کرتا

**صارف کا کوڈ**:

* ہدف مقرر کرتا ہے
* موجودہ حالت سے موازنہ
* نتیجہ سمجھتا ہے
* اگلے اقدامات

---

## خلاصہ

یہ مثال ایک سادہ مگر اہم کنٹرول پیٹرن دکھاتی ہے:

> **موجودہ قدر حاصل کریں → ہدف سے موازنہ → فیصلہ**

`positions_total()` اکاؤنٹ کی حقیقی حالت دیتا ہے؛ سارا کنٹرول اور مینجمنٹ صارف کے کوڈ میں ہے۔