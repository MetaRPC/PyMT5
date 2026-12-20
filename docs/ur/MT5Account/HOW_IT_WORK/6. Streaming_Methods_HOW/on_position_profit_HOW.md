## on_position_profit — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کم سطح کا streaming میتھڈ `on_position_profit()` کھلی پوزیشنز کے **ریئل ٹائم profit تبدیلیوں پر ردعمل** اور شرط پوری ہونے پر خودکار ٹریڈنگ ایکشن کے لیے کیسے استعمال ہوتا ہے۔

یہاں منطقی take-profit بنایا گیا ہے:

> اگر پوزیشن کا profit مقررہ ویلیو تک پہنچے — پوزیشن خود بخود بند ہو جائے۔

اہم: یہ **سرور سائیڈ TP نہیں**، بلکہ update stream پر یوزر منطق ہے۔

---

## طریقہ دستخط

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

اہم نکات:

* میتھڈ async اور streaming ہے (`async for`)
* وقت کے ساتھ چلتی ہے، ایک بار کی کال نہیں
* مکمل state snapshot نہیں بلکہ **اپڈیٹس** واپس کرتی ہے
* ٹریڈنگ فیصلے نہیں کرتی

---

## 🧩 کوڈ مثال — profit ہدف پر Auto take-profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} closed")
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"Description: {result.returned_code_description}")
```

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ Profit اپڈیٹ Stream کی سبسکرپشن

```python
async for update in account.on_position_profit(...):
```

اس مرحلے پر:

* profit اپڈیٹس کی سبسکرپشن بنتی ہے
* سرور وقفے وقفے سے ڈیٹا بھیجتا ہے
* loop واضح طور پر بند ہونے تک چلتا ہے

یہ **stream** ہے، عام request نہیں۔

---

### 2️⃣ اپڈیٹ وقفہ

```python
interval_ms=500
```

پیرامیٹر طے کرتا ہے:

* سرور polling کی فریکوئنسی
* تازگی اور لوڈ کے درمیان توازن

میتھڈ "مارکیٹ ایونٹ پر" نہیں بلکہ مقررہ interval پر کام کرتی ہے۔

---

### 3️⃣ خالی اپڈیٹس فلٹر کرنا

```python
ignore_empty=True
```

آن ہونے پر:

* بغیر تبدیلی کے frames چھوڑ دیے جاتے ہیں
* یوزر کوڈ صرف معنی خیز ایونٹس پاتا ہے

پروسیسنگ آسان اور شور کم۔

---

### 4️⃣ صرف تبدیل شدہ پوزیشنز

```python
for pos in update.updated_positions:
```

اہم:

* ہر اپڈیٹ میں سب پوزیشنز نہیں آتیں
* صرف جن کا profit بدلا ہو
* یہ عام event-driven پیٹرن ہے

---

### 5️⃣ یوزر شرط چیک کرنا

```python
if pos.profit >= target_profit:
```

یہاں **یوزر business منطق** چلتی ہے:

* API کو معلوم نہیں کہ ہدف profit کیا ہے
* API ویلیوز کا موازنہ نہیں کرتا
* API صرف حقائق بتاتا ہے

---

### 6️⃣ ٹریڈنگ ایکشن شروع کرنا

```python
result = await account.order_close(close_req)
```

شرط پوری ہونے پر:

* پوزیشن بند کرنے کا حکم بھیجا جاتا ہے
* اکاؤنٹ state بدل سکتا ہے
* حقیقی ٹریڈنگ آپریشن ہوتا ہے

---

### 7️⃣ بندش کا نتیجہ چیک کرنا

```python
if result.returned_code == 10009:
```

خودکار بندش بھی:

* خود بخود کامیاب نہیں سمجھی جاتی
* نتیجہ verify کرنا ضروری ہے (کوڈ 10009 = کامیاب execution)
* سرور مسترد کر سکتا ہے

---

## کم سطح میتھڈ کا کردار

ذمہ داری کی واضح حد:

**`on_position_profit()`**:

* profit اپڈیٹ stream فراہم کرتی ہے
* فیصلے نہیں کرتی
* پوزیشنز بند نہیں کرتی

**`order_close()`**:

* ٹریڈنگ ایکشن چلاتی ہے
* پوزیشن بند کرنے کی کوشش کرتی ہے
* نتیجہ واپس کرتی ہے

**یوزر کوڈ**:

* ہدف profit سیٹ کرتا ہے
* بندش کا فیصلہ کرتا ہے
* ایونٹ اور ایکشن جوڑتا ہے

---

## آرکیٹیکچرل پیٹرن

یہ مثال بنیادی پیٹرن دکھاتی ہے:

> **stream → شرط → ایکشن**

یا ٹریڈنگ strategy کی زبان میں:

> **مشاہدہ → trigger → execution**

---

## خلاصہ

`on_position_profit()` **reactive پوزیشن state کنٹرول** کے لیے بنایا گیا ہے۔

اس سے اپنی management strategies بنتی ہیں:

* take-profit
* trailing منطق
* risk-based exits

جبکہ یہ سختی سے کم سطح کا ڈیٹا سورس رہتا ہے، فیصلہ ساز میکانزم نہیں۔
