## symbol_info_tick — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_info_tick()` سے سمبل کا **موجودہ tick** لیں اور ٹریڈ سے پہلے **اپنی validation** کریں۔

Tick تازہ ترین Bid/Ask وغیرہ ہے؛ trade کے لیے موزوں ہے یا نہیں — یہ آپ چیک کرتے ہیں۔

---

## میتھڈ کا دستخط

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

میتھڈ خود درستگی نہیں جانچتا۔

---

## 🧩 کوڈ کی مثال — ٹریڈ سے پہلے validation

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Invalid prices: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Invalid spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick too old: {age} seconds")
                return False

        print("Tick validation passed")
        return True

    except Exception as e:
        print(f"Validation error: {e}")
        return False
```

---

## خلاصہ

`symbol_info_tick()` ڈیٹا دیتا ہے؛ قیمت، spread اور عمر کی جانچ safety logic میں۔