# SELL LIMIT pending (`sell_limit`)

> **Sugar میتھڈ:** موجودہ قیمت سے **اوپر** SELL LIMIT pending آرڈر لگاتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.sell_limit(price, symbol, volume, ...)`
* **واپسی:** آرڈر ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- limit قیمت پر pending SELL
- بغیر SL/TP

**اہم رویے:**

- slippage نہیں
- `Service.place_order()` کال
- return_code 10009

---

## کب استعمال کریں

مجھے اوپر بیچنا ہے (پل بیک میں شارٹ انٹری)۔

---

## 📚 مزید دیکھیں

- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md)
- [buy_limit](buy_limit.md)
