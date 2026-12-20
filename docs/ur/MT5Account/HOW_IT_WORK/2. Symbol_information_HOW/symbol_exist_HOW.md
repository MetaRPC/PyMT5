## symbol_exist — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال `symbol_exist()` سے **ٹرمینل میں سمبل موجود ہے یا نہیں** چیک کرنے کا طریقہ دکھاتی ہے۔

سبسکرائب، ٹریڈ یا پیرامیٹر لوڈ سے پہلے بنیادی validation۔

صرف ایک سوال: *اس نام کا سمبل ٹرمینل جانتا ہے؟*

---

## میتھڈ کا دستخط

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

اہم نکات:

* `await` ضروری
* `symbol` — سٹرنگ نام (مثلاً `"EURUSD"`)
* `deadline` / `cancellation_event`
* آبجیکٹ میں existence کی معلومات

---

## 🧩 کوڈ کی مثال — متعدد سمبلز

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results
```

ہر سمبل کے لیے الگ کال۔

---

## 🟢 تفصیلی وضاحت

---

### 1️⃣ فہرست پر loop

```python
for symbol in symbols:
```

ترتیب وار چیک — ہر سمبل الگ۔

---

### 2️⃣ existence چیک

```python
data = await account.symbol_exist(symbol=symbol)
```

سمبل نہ ملے تو exception نہیں — `exists` فیلڈ میں جواب۔

---

### 3️⃣ نتیجہ

```python
results[symbol] = data.exists
```

`True` / `False`۔

---

### 4️⃣ اور 5️⃣ دکھانا

status اور print — صرف UI؛ چیک خود API سے۔

---

## خلاصہ

`symbol_exist()` نام درست ہیں یا نہیں — اس کی سادہ تصدیق۔ پروسیسنگ کال کرنے والے کوڈ پر۔