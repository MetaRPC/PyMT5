# BUY مارکیٹ + SL/TP (`buy_market_with_sltp`)

> **Sugar میتھڈ:** ایک کال میں ASK پر BUY کھولتا ہے اور Stop Loss / Take Profit سیٹ کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, ...)`
* **واپسی:** پوزیشن ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## 🔽 اہم پیرامیٹرز

| پیرامیٹر | وضاحت |
|-----------|-------------|
| `symbol` | نہ ہو تو ڈیفالٹ سمبل |
| `sl` / `tp` | مطلق قیمتیں |
| `sl_pips` / `tp_pips` | pip میں — symbol `point` سے حساب |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ASK پر BUY
- SL/TP خود سیٹ
- قیمت یا pip دونوں سپورٹ

**اہم رویے:**

- pip دیے ہوں تو symbol info سے `point` لیتا ہے
- SL/TP: `ask − (pips × point × 10)` جیسے فارمولے (buy سمت)
- Service → Account → gRPC

---

## ⚡ اندرونی کام

1. ASK tick
2. ضرورت ہو تو symbol point
3. SL/TP حساب
4. `place_order`
5. return_code 10009

---

## 🔗 مثال

```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.1, sl_pips=50, tp_pips=100
)
```

**نوٹ:** `tp` اور `tp_pips` دونوں ہوں تو pip والا `tp` override کر سکتا ہے۔

---

## 📚 مزید دیکھیں

- [sell_market_with_sltp](sell_market_with_sltp.md)
- [buy_market](../4.%20Simple_Trading/buy_market.md)
