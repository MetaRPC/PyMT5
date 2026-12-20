# ASK قیمت (`get_ask`)

> **Sugar میتھڈ:** سمبل کی موجودہ ASK قیمت واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_ask(symbol)`
* **واپسی:** `float`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## 🔽 ان پُٹ / آؤٹ پُٹ

| ان پُٹ | قسم | وضاحت |
|-------|------|-------------|
| `symbol` | `Optional[str]` | ٹریڈنگ سمبل؛ `None` ہو تو `default_symbol` |

| آؤٹ پُٹ | قسم | وضاحت |
|--------|------|-------------|
| `ask` | `float` | موجودہ ASK |

---

## 🏛️ اہم نکات

* **ASK:** جس قیمت پر آپ BUY (لمبی پوزیشن) کر سکتے ہیں یا SHORT بند کر سکتے ہیں۔
* **یاد رکھیں:** ASK ہمیشہ BID سے زیادہ (سپریڈ)۔

---

## ⚡ اندرونی کام

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
```

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:502`

---

## 🔗 مثالیں

```python
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

```python
spread = ask - bid
```

---

## 📚 مزید دیکھیں

- [get_bid](get_bid.md)
- [get_spread](get_spread.md)
