## symbol_select — یہ کیسے کام کرتا ہے

---

## 📌 جائزہ

یہ مثال `symbol_select()` سے **Market Watch** میں سمبل شامل/ہٹانے کا طریقہ دکھاتی ہے۔

مثال: صرف مقررہ فہرست رکھ کر باقی سمبلز Market Watch سے صاف کرنا۔

---

## میتھڈ کا دستخط

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

* `select=True` — Market Watch میں شامل
* `select=False` — Market Watch سے ہٹائیں
* عمل کا نتیجہ آبجیکٹ میں

---

## 🧩 کوڈ کی مثال — Market Watch صفائی

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Removed: {symbol}")

    print(f"Removed {len(removed)} symbols from Market Watch")
    return removed
```

---

## 🟢 تفصیلی وضاحت

1️⃣ `symbols_total(selected_only=True)` — MW میں گنتی  
2️⃣ انڈیکس پر loop  
3️⃣ `symbol_name` سے نام  
4️⃣ فہرست میں نہ ہو تو `symbol_select(..., select=False)`  
5️⃣ `data.success` چیک

---

## خلاصہ

> **موجودہ حالت → فیصلہ → state تبدیل → نتیجہ چیک**

`symbol_select()` ایک atomic add/remove؛ پوری MW منطق user code پر۔