# SELL LIMIT + SL/TP (`sell_limit_with_sltp`)

> **Sugar میتھڈ:** SELL LIMIT pending لگاتا ہے اور ساتھ SL/TP سیٹ کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.sell_limit_with_sltp(price, symbol, volume, sl, tp, sl_pips, tp_pips, ...)`
* **واپسی:** pending آرڈر ٹکٹ
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

- limit **موجودہ سے اوپر** (SELL limit)
- SL/TP entry قیمت سے pip یا مطلق
- `SL = price + (pips × point × 10)`، `TP = price − (...)` (sell limit سمت)

---

## ⚡ اندرونی کام

entry validate → point → SL/TP حساب → Service → Account → gRPC۔

---

## 📚 مزید دیکھیں

- [buy_limit_with_sltp](buy_limit_with_sltp.md)
