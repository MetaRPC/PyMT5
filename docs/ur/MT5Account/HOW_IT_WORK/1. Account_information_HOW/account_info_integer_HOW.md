## account_info_integer — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال `account_info_integer()` سے **integer اکاؤنٹ پراپرٹیز** لینے کا طریقہ دکھاتی ہے۔

MetaTrader میں integer کی شکل میں: ٹریڈنگ کی اجازت، leverage، login، trade mode، flags وغیرہ۔

`account_info_double()` سے مختلف — ہمیشہ **`int`** واپس۔

---

## میتھڈ کا دستخط

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**اہم نکات:**

* `await` سے async کال
* `property_id` — کون سی integer پراپرٹی
* `deadline` / `cancellation_event` — وقت کا کنٹرول
* نتیجہ: Python `int`

---

## 🧩 کوڈ کی مثال — ٹریڈ سے پہلے اکاؤنٹ validation

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading is disabled on this account")
        return False

    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Invalid leverage setting")
        return False

    print(f"[OK] Account ready to trade (Leverage: 1:{leverage})")
    return True
```

flags اور پیرامیٹرز کے لیے بنیادی validation۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ ٹریڈنگ کی اجازت

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

عملی طور پر boolean جیسا: `0` = بند، غیر صفر = اجازت۔ میتھڈ خود interpret نہیں کرتا۔

---

### 2️⃣ ایپلیکیشن منطق

```python
if not trade_allowed:
    ...
    return False
```

---

### 3️⃣ leverage چیک

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

ہر کال **ایک** پراپرٹی؛ cache نہیں۔

---

### 4️⃣ threshold

```python
if leverage < 1:
    ...
```

قابل قبول leverage کی تعریف آپ کے کوڈ میں ہے۔

---

## خلاصہ

`account_info_integer()` integer پیرامیٹرز کا سادہ ذریعہ ہے۔

مختلف `property_id` سے کئی کالیں؛ تمام فیصلے واپسی کی اقدار پر آپ کی منطق سے بنتے ہیں۔