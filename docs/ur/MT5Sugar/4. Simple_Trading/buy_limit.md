# BUY LIMIT pending (`buy_limit`)

> **Sugar میتھڈ:** موجودہ قیمت سے **نیچے** BUY LIMIT pending آرڈر لگاتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.buy_limit(price, symbol, volume, ...)`
* **واپسی:** آرڈر ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- مخصوص limit قیمت پر pending BUY
- SL/TP نہیں (سادہ ورژن)

**اہم رویے:**

- slippage نہیں — limit پر exact fill
- `place_order` کے ذریعے ٹرمینل کو بھیجتا ہے
- return_code 10009 چیک

---

## کب استعمال کریں

پل بیک پر سستی خرید؛ مقررہ انٹری؛ بریک آؤٹ نہیں۔

---

## 📚 مزید دیکھیں

- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md)
- [sell_limit](sell_limit.md)
