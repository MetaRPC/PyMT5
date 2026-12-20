# SELL مارکیٹ + SL/TP (`sell_market_with_sltp`)

> **Sugar میتھڈ:** ایک کال میں BID پر SELL کھولتا ہے اور SL/TP سیٹ کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.sell_market_with_sltp(...)`
* **واپسی:** ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

- BID پر شارٹ انٹری
- SL/TP خودکار
- مطلق قیمت یا `sl_pips` / `tp_pips`
- pip: `SL = bid + (pips × point × 10)`، `TP = bid − (...)` (sell سمت)

---

## ⚡ اندرونی کام

tick (BID) → symbol point (اگر pip) → SL/TP → `place_order` → 10009۔

---

## 🔗 مثال

```python
ticket = await sugar.sell_market_with_sltp("EURUSD", 0.1, sl_pips=40, tp_pips=80)
```

pip سے SL/TP entry سے آگے/پیچھے خود درست رہتے ہیں (قیمت بدلے تو pip ریفرنس entry ٹائم پر)۔

---

## 📚 مزید دیکھیں

- [buy_market_with_sltp](buy_market_with_sltp.md)
