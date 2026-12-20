## symbol_info_double — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

`symbol_info_double()` سے **سمبل کی ایک عددی پراپرٹی** (swaps، spread، price step، وغیرہ) پڑھیں۔

ہر کال: **ایک symbol، ایک property**۔

---

## میتھڈ کا دستخط

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

---

## 🧩 کوڈ کی مثال — swap rates

```python
async def get_swap_info(account: MT5Account, symbol: str):
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

دو property = دو الگ کالیں؛ `.value` پر کام کریں۔

---

## خلاصہ

`symbol_info_double()` عددی پیرامیٹرز کا ذریعہ؛ جوڑنا اور interpret کرنا user side پر۔