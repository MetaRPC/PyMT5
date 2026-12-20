## opened_orders — یہ کیسے کام کرتا ہے۔

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ **ٹریڈنگ اکاؤنٹ کی حالت کا موجودہ سنیپ شاٹ** حاصل کرنے کے لیے کم سطح کے asynchronous میتھڈ `opened_orders()` کو کیسے استعمال کیا جائے:

* pending آرڈرز کی فہرست
* کھلی پوزیشنز کی فہرست

یہ میتھڈ اکاؤنٹ کی نگرانی، تجارتی حالت کو ظاہر کرنے، اور بعد میں فیصلے کرنے کے لیے استعمال کیا جاتا ہے۔

---

## میتھڈ کا دستخط

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):

```

اہم نکات:

* میتھڈ asynchronous ہے؛ `await` کے ساتھ کال کریں۔
* `sort_mode` متاثر کرتا ہے **صرف pending آرڈرز کی ترتیب**
* پوزیشن چھانٹنے کے بغیر واپس کردی جاتی ہیں۔
* میتھڈ ایک مجموعی اسٹیٹ آبجیکٹ کو لوٹاتا ہے۔

---

## 🧩 کوڈ کی مثال — کھولے گئے آرڈرز اور پوزیشنز حاصل کرنا```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Pending orders: {len(data.opened_orders)}")
print(f"Open positions: {len(data.position_infos)}")

# Show positions
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Show orders
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )

```

یہ مثال اضافی فلٹرنگ یا تبدیلیوں کے بغیر نتیجہ کے ساتھ کام کرنے کو ظاہر کرتی ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ opened_orders میتھڈ کو کال کرنا```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

```

اس مرحلے پر:

* ایک async ہارونس درخواست کی جاتی ہے۔
* سرور اکاؤنٹ کی موجودہ تجارتی حالت بناتا ہے۔
* ڈیٹا کو ایک آبجیکٹ کے طور پر واپس کیا جاتا ہے۔

یہ آبجیکٹ **وقت کے ایک مخصوص لمحے پر ریاست کے اسنیپ شاٹ کی نمائندگی کرتا ہے۔

---

### 2️⃣ نتائج کا ڈھانچہ

جواب دو آزاد فہرستوں پر مشتمل ہے:```python
data.opened_orders     # pending orders
data.position_infos    # open positions

```

یہ بنیادی طور پر مختلف ادارے ہیں:

* پوزیشنز - پہلے سے کھلی تجارت
* احکامات - ہدایات پر عمل درآمد کا انتظار ہے۔

وہ ایک ساتھ واپس کیے جاتے ہیں کیونکہ وہ ایک ہی اکاؤنٹ کی حالت کو ظاہر کرتے ہیں۔

---

### 3️⃣ گنتی کے آرڈرز اور پوزیشنز```python
len(data.opened_orders)
len(data.position_infos)

```

یہاں:

* فہرستیں پہلے ہی سرور کے ذریعہ تشکیل دی گئی ہیں۔
* کلائنٹ صرف عناصر کو شمار کرتا ہے۔

یہ میتھڈ ڈیٹا کو فلٹر یا چھپانے نہیں دیتا ہے۔

---

### 4️⃣ کھلی پوزیشنز کے ذریعے تکرار کرنا```python
for pos in data.position_infos:

```

پوزیشنز کی فہرست میں ہر عنصر میں فیلڈز کا ایک سیٹ ہوتا ہے، جیسے:

* `ticket` — پوزیشن شناخت کنندہ
* `سمبل` — تجارتی آلہ
* `حجم` — پوزیشن والیوم
* `price_open` — ابتدائی قیمت
* 'منافع' - موجودہ منافع یا نقصان

صارف کوڈ:

* مطلوبہ فیلڈز کو منتخب کرتا ہے۔
* فارمیٹس آؤٹ پٹ
* فیصلہ کرتا ہے کہ کس چیز کو اہم سمجھنا ہے۔

---

### 5️⃣ pending آرڈرز کے ذریعے تکرار کرنا```python
for order in data.opened_orders:

```

pending احکامات:

* موجودہ منافع نہیں ہے
* والیوم کے بجائے `volume_initial` استعمال کریں۔
* عہدوں سے الگ موجود ہیں۔

یہ اس بات پر زور دیتا ہے کہ میتھڈ دو مختلف فہرستیں کیوں لوٹاتا ہے۔

---

### 6️⃣ sort_mode پیرامیٹر کا کردار```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC

```

اہم:

* چھانٹی کا اطلاق **صرف pending آرڈرز پر ہوتا ہے**
* عہدوں کو ترتیب نہیں دیا گیا ہے۔
* چھانٹنا سرور کی طرف سے انجام دیا جاتا ہے۔

کلائنٹ کو آرڈرز کی پہلے سے ترتیب دی گئی فہرست موصول ہوتی ہے۔

---

## کم درجے کے میتھڈ کار کا کردار

ذمہ داری کی واضح حد:

**`opened_orders()`**:

* احکامات اور عہدوں کی موجودہ حالت کو لوٹاتا ہے۔
* سرور سائڈ پر ڈیٹا کو جمع کرتا ہے۔
* ان کو فلٹر یا تجزیہ نہیں کرتا ہے۔
* تجارتی فیصلے نہیں کرتا ہے۔

**صارف کوڈ**:

* فیصلہ کرتا ہے کہ کن فیلڈز کو استعمال کرنا ہے۔
* ڈیٹا ڈسپلے کرنے کا میتھڈ
* آگے کون سے اعمال انجام دینے ہیں۔

---

## خلاصہ

یہ مثال کم درجے کے مجموعی طریقوں کے ساتھ کام کرنے کے بنیادی نمونے کی وضاحت کرتی ہے:

> **ریاست اسنیپ شاٹ حاصل کریں → ڈیٹا پارس کریں → فیصلہ کریں**

`opened_orders()` میتھڈ موجودہ تجارتی حالت فراہم کرتا ہے، جبکہ تمام تجزیے کی منطق اور اس کے بعد کی کارروائیاں صارف کوڈ کی طرف رہتی ہیں۔