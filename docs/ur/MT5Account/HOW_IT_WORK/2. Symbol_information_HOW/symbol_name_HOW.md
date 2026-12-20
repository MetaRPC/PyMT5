## symbol_name — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال `symbol_name()` سے **انڈیکس کے ذریعے سمبل نام** لینے اور غلطی برداشت کے ساتھ فہرست بنانے کا طریقہ دکھاتی ہے۔

`symbol_name()` سادہ ہے — عملی طور پر ہمیشہ **`symbols_total()` کے ساتھ loop** میں۔

---

## میتھڈ کا دستخط

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

اہم نکات:

* `index` — 0 سے شمار
* `selected=True` — Market Watch؛ `False` — تمام سمبلز
* واپسی: نام والے آبجیکٹ میں

---

## 🧩 کوڈ کی مثال — محفوظ فہرست

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Error getting symbol at index {i}: {e}")
                continue

        print(f"Successfully retrieved {len(symbols)} out of {total} symbols")

    except Exception as e:
        print(f"Error getting symbol count: {e}")

    return symbols
```

ایک انڈیکس کی غلطی پوری فہرست نہیں توڑتی۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ گنتی — `symbols_total`

loop کی حد کے لیے ضروری۔

---

### 2️⃣ `range(total)` پر loop

انڈیکس مستقل identifier نہیں — سرور کی ترتیب۔

---

### 3️⃣ `symbol_name(index=i, ...)`

ہر کال ایک نام — `symbol_data.name`۔

---

### 4️⃣ انڈیکس کی local error handling

`continue` — بڑی فہرستوں میں اہم۔

---

### 5️⃣ گنتی کی failure

خالی فہرست واپس۔

---

## خلاصہ

> **سائز لو → iterate → errors سنبھالو → result جمع کرو**

`symbol_name()` کم سے کم ڈیٹا؛ loop اور resilience آپ کے کوڈ میں۔