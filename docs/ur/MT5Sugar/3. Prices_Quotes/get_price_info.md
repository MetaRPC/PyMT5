# مکمل قیمت کا snapshot (`get_price_info`)

> **Sugar میتھڈ:** bid، ask، spread اور وقت سمیت `PriceInfo` واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_price_info(symbol)`
* **واپسی:** `PriceInfo`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_price_info(self, symbol: Optional[str] = None) -> PriceInfo
```

---

## 🔽 ان پُٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | نہیں | `None` | نہ دیا ہو اور ڈیفالٹ نہ ہو تو `ValueError` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- MT5 سے مکمل tick لاتا ہے
- spread خود حساب لگاتا ہے
- ڈیفالٹ سمبل استعمال کر سکتا ہے

**اہم رویے:**

- سمبل غائب اور ڈیفالٹ نہ ہو → `ValueError`

---

## ⚡ اندرونی کام

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
```

1. Sugar سمبل جانچتا ہے
2. Service/Account سے tick
3. `PriceInfo` بنتا ہے

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py` (tick helper)

---

## 🔗 مثالیں

```python
price = await sugar.get_price_info("EURUSD")
print(price.bid, price.ask, price.spread)
```

---

## 📚 مزید دیکھیں

- [wait_for_price](wait_for_price.md)
- [get_bid](get_bid.md)
