# SELL STOP pending (`sell_stop`)

> **Sugar میتھڈ:** موجودہ قیمت سے **نیچے** SELL STOP — بریک ڈاؤن پر شارٹ انٹری۔

**API کی معلومات:**

* **میتھڈ:** `sugar.sell_stop(stop_price, symbol, volume, ...)`
* **واپسی:** آرڈر ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- SELL STOP pending بناتا ہے
- سپورٹ توڑنے پر شارٹ

**اہم رویے:**

- `place_order` کال
- return_code 10009 چیک

---

## 🔗 مثال (تصور)

```python
# ریزسٹنس اوپر buy_stop، سپورٹ نیچے sell_stop
```

---

## 📚 مزید دیکھیں

- [buy_stop](buy_stop.md)
- [sell_market](sell_market.md)
