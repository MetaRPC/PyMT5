## account_info_string — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال `account_info_string()` سے **اکاؤنٹ کی string پراپرٹی** لینے کا طریقہ دکھاتی ہے۔

سرور نام، اکاؤنٹ نام، deposit currency اور دیگر متنی پیرامیٹرز۔

**ایک درخواست** — **`str`** واپس۔

---

## میتھڈ کا دستخط

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

اہم نکات:

* `await` ضروری
* `property_id` — کون سی string پراپرٹی
* `deadline` / `cancellation_event`
* نتیجہ: Python `str`

---

## 🧩 کوڈ کی مثال — سرور کنکشن کی تصدیق

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connected to {server}, expected {expected_server}")
        return False

    print(f"[OK] Confirmed: Connected to {server}")
    return True
```

سرور نام لے کر expected ماحول سے موازنہ۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ string پراپرٹی کی درخواست

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

ٹرمینل سے متن جیسا آتا ہے — validation یا case normalization یہاں نہیں۔

---

### 2️⃣ موازنہ

```python
if server.lower() != expected_server.lower():
```

case-insensitive موازنہ آپ کی منطق ہے۔

---

### 3️⃣ نتیجے پر ردعمل

سرور میل نہ کھائے تو warning اور `False`؛ میل کھائے تو `True` — سب ایپلیکیشن کوڈ۔

---

## خلاصہ

`account_info_string()` string پیرامیٹرز کا ذریعہ ہے۔

تصدیق اور ردعمل مکمل طور پر کال کرنے والے کوڈ کا ذمہ ہے۔