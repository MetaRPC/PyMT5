# BID قیمت (`get_bid`)

> **Sugar میتھڈ:** سمبل کی موجودہ BID قیمت واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_bid(symbol)`
* **واپسی:** `float`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## 🔽 ان پُٹ / آؤٹ پُٹ

| ان پُٹ | قسم | وضاحت |
|-------|------|-------------|
| `symbol` | `Optional[str]` | ٹریڈنگ سمبل؛ `None` ہو تو `default_symbol` |

| آؤٹ پُٹ | قسم | وضاحت |
|--------|------|-------------|
| `bid` | `float` | موجودہ BID |

---

## 🏛️ اہم نکات

* **BID:** جس قیمت پر SELL (لمبی بند / شارٹ کھولیں)۔
* **سپریڈ:** ASK − BID۔

---

## ⚡ اندرونی کام

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
```

Sugar سمبل جانچتا ہے، tick سے `bid` نکالتا ہے۔

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:488`

---

## 🔗 مثالیں

```python
bid = await sugar.get_bid("EURUSD")
```

```python
bid = await sugar.get_bid()  # default_symbol سے
bid = await sugar.get_bid("EURUSD")  # ہمیشہ explicit بہتر
```

---

## ماہرانہ تجاویز

BUY بند → BID؛ SELL کھولیں → BID۔

ہر tick پر قیمت بدلتی ہے — تسےہ tick لیں۔

---

## 📚 مزید دیکھیں

- [get_ask](get_ask.md)
- [get_spread](get_spread.md)
