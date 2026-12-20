# BUY STOP pending (`buy_stop`)

> **Sugar میتھڈ:** موجودہ قیمت سے **اوپر** BUY STOP — بریک آؤٹ پر لمبی انٹری۔

**API کی معلومات:**

* **میتھڈ:** `sugar.buy_stop(stop_price, symbol, volume, ...)`
* **واپسی:** آرڈر ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

- STOP اوپر کھولتا ہے — ریزسٹنس توڑنے پر BUY
- `place_order` → return_code 10009
- فعال ہونے کے بعد مارکیٹ قیمت سے بھرتا ہے

**مثال تبصرہ:** قیمت stop ٹچ کرے، آرڈر چل جائے، پھر واپس گڑے — slippage / نقصان ممکن۔

---

## 📚 مزید دیکھیں

- [sell_stop](sell_stop.md)
- [buy_market](buy_market.md)
