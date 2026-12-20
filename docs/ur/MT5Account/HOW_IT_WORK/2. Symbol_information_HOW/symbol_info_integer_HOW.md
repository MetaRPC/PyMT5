## symbol_info_integer — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_info_integer()` سے **سمبل کی integer پراپرٹیز** (digits، spread، trade modes، وغیرہ) پڑھیں۔

ہر کال: ایک symbol، ایک property — واپسی `result.value` (`int`)۔

---

## میتھڈ کا دستخط

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

---

## 🧩 کوڈ کی مثال — digits اور spread

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

قیمت کے فارمیٹ اور شرائط کے لیے براہ راست استعمال۔

---

## خلاصہ

ہر property الگ کال؛ interpretation کال کرنے والے کوڈ پر۔