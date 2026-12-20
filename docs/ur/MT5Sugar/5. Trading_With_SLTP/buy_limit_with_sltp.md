# BUY LIMIT + SL/TP (`buy_limit_with_sltp`)

> **Sugar میتھڈ:** BUY LIMIT pending لگاتا ہے اور ساتھ SL/TP سیٹ کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.buy_limit_with_sltp(price, symbol, volume, sl, tp, sl_pips, tp_pips, ...)`
* **واپسی:** pending آرڈر ٹکٹ
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

- limit قیمت **موجودہ سے نیچے**
- SL/TP pending پر لگے
- pip حساب **entry (limit) قیمت** سے

**فارمولا (مثال):** `SL = price − (pips × point × 10)`، `TP = price + (...)`

---

## ⚡ اندرونی کام

entry price validate → symbol point → SL/TP → gRPC آرڈر۔

---

## 📚 مزید دیکھیں

- [sell_limit_with_sltp](sell_limit_with_sltp.md)
- [buy_limit](../4.%20Simple_Trading/buy_limit.md)
