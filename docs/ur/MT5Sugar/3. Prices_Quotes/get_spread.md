# سپریڈ (`get_spread`)

> **Sugar میتھڈ:** موجودہ سپریڈ (ASK − BID) قیمت کی اکائیوں میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_spread(symbol)`
* **واپسی:** `float` (pips نہیں)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## 🏛️ اہم نکات

* **سپریڈ = ASK − BID** — بروکر کی لاگت۔
* **EURUSD pips:** تقریباً `(ASK − BID) × 10000`۔

---

## ⚡ اندرونی کام

Sugar `tick.ask - tick.bid` حساب لگاتا ہے۔

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:516`

---

## 🔗 مثالیں

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
```

```python
if spread_pips > 2.0:
    print("سپریڈ زیادہ — ٹریڈ نہ کریں")
```

---

## ماہرانہ تجاویز

اسکالپنگ میں کم سپریڈ ضروری۔

P/L میں سپریڈ شامل کریں۔

---

## 📚 مزید دیکھیں

- [get_price_info](get_price_info.md)
