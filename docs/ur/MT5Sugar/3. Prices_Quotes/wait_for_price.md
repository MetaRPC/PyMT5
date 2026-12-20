# قیمت کا انتظار (`wait_for_price`)

> **Sugar میتھڈ:** timeout کے اندر درست قیمت حاصل ہونے تک انتظار کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.wait_for_price(symbol, timeout)`
* **واپسی:** `PriceInfo`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 10.0,
) -> PriceInfo
```

---

## 🔽 ان پُٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | نہیں | `None` | ڈیفالٹ سمبل |
| `timeout` | `float` | نہیں | `10.0` | زیادہ سے زیادہ انتظار (سیکنڈ) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- timeout میں قیمت لانے کی کوشش
- `asyncio.timeout` استعمال
- وقت ختم ہو تو `TimeoutError`

**اہم رویے:**

- اندرونی طور پر `get_price_info()` کال

---

## ⚡ اندرونی کام

```
MT5Sugar.wait_for_price()
    ↓ calls
get_price_info() (loop / timeout wrapper)
```

---

## 🔗 مثالیں

```python
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    print("قیمت وقت پر نہیں ملی")
```

---

## 📚 مزید دیکھیں

- [get_price_info](get_price_info.md)
