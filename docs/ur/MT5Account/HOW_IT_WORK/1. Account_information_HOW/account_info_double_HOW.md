## account_info_double — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال دکھاتی ہے کہ کم سطح کے async میتھڈ `account_info_double()` سے **اکاؤنٹ کی ایک مخصوص عددی پراپرٹی** کیسے حاصل کریں۔

میتھڈ **بالکل ایک** floating-point ویلیو مانگتا ہے (مثلاً balance، equity، margin level)۔

**ایک درخواست**، واپسی **`float`**۔

Aggregation، validation یا ٹریڈنگ منطق یہاں نہیں — صرف:

> «یہ عددی اکاؤنٹ پراپرٹی دو» — اور نتیجہ Python `float`۔

---

## میتھڈ کا دستخط

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**اہم نکات:**

* asynchronous — `await` ضروری
* `property_id` بتاتا ہے **کون سی پراپرٹی**
* `deadline` اور `cancellation_event` کال کا وقت
* واپسی: Python `float`

---

## 🧩 کوڈ کی مثال — ٹریڈ سے پہلے margin level

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

یہاں `account_info_double()` سادہ safety check کا بلاک ہے۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ میتھڈ کال

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

ایک عددی پراپرٹی کی درخواست؛ کامیابی پر `float`۔

---

### 2️⃣ واپسی کے ساتھ کام

```python
print(f"Margin Level: {margin_level:.2f}%")
```

عام Python عدد — protobuf آبجیکٹ نہیں۔

---

### 3️⃣ کاروباری منطق

```python
if margin_level < min_level:
    raise ValueError(...)
```

`account_info_double()` صرف عدد دیتا ہے؛ موازنہ اور فیصلہ آپ کی ایپلیکیشن کا کام ہے۔

---

## یہ میتھڈ کیا کرتا ہے

* **ایک** عددی اکاؤنٹ پراپرٹی
* **ایک** async کال
* **`float`** واپسی

عام استعمال: balance، equity، margin، free margin، risk conditions۔

---

## خلاصہ

* `account_info_double()` عددی پراپرٹیز کا low-level getter ہے
* ہر کال **ایک** پراپرٹی
* صاف `float` واپس — فیصلہ سازی کال کرنے والے کوڈ پر