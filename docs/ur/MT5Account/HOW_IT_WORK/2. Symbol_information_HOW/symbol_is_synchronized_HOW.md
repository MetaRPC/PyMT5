## symbol_is_synchronized — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_is_synchronized()` سے پتہ چلتا ہے **سمبل استعمال کے لیے تیار ہے یا نہیں**، اور sync ہونے تک انتظار کیسے کریں۔

sync کا مطلب: ٹرمینل نے انstrument کا ڈیٹا لوڈ کیا؛ کوٹس، sessions، ticks کے لیے تیار۔

sync مکمل نہ ہو تو بہت سے market میتھڈز خالی یا غلط ڈیٹا دے سکتے ہیں۔

---

## میتھڈ کا دستخط

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

میتھڈ sync شروع نہیں کرتا — صرف موجودہ state بتاتا ہے۔

---

## 🧩 کوڈ کی مثال — sync کا انتظار

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} already synchronized")
        return True

    print(f"Selecting {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronized after {attempt + 1} attempt(s)")
            return True

        print(f"Attempt {attempt + 1}/{max_retries}: still waiting...")

    print(f"Failed to synchronize {symbol} after {max_retries} attempts")
    return False
```

**چیک → شروع → انتظار → دوبارہ چیک**

---

## خلاصہ

`symbol_is_synchronized()` صرف state کی خبر۔ انتظار اور retries آپ کے `ensure_symbol_synchronized()` جیسے wrapper میں۔