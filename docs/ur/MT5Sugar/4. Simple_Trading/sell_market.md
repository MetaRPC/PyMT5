# مارکیٹ پر SELL پوزیشن (`sell_market`)

> **Sugar میتھڈ:** ایک کال میں موجودہ مارکیٹ BID پر SELL پوزیشن کھولتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.sell_market(symbol, volume, comment, magic)`
* **واپسی:** پوزیشن ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 ان پُٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | نہیں | `None` | سمبل؛ نہ ہو تو ڈیفالٹ |
| `volume` | `float` | نہیں | `0.01` | لاٹ |
| `comment` | `str` | نہیں | `""` | کمنٹ |
| `magic` | `int` | نہیں | `0` | magic نمبر |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- BID قیمت لیتا ہے
- SELL مارکیٹ آرڈر
- 10 points slippage
- کامیابی پر ٹکٹ

**اہم رویے:**

- SELL = قیمت نیچے جائے تو منافع
- انٹری BID (چھوٹی سائیڈ)
- ناکامی پر exception

---

## ⚡ اندرونی کام

`buy_market()` جیسا سلسلہ، قسم `TMT5_ORDER_TYPE_SELL`۔

1. tick / BID
2. `place_order`
3. return_code 10009

---

## کب استعمال کریں

نیچے کی حرکت کی توقع؛ فوری شارٹ؛ بغیر SL/TP۔

`buy_market()` سے الجھن نہ کریں — SELL نئی شارٹ پوزیشن کھولتا ہے، لمبی بند نہیں۔

---

## عام غلطیاں

**BID vs ASK:** SELL = BID، BUY = ASK۔

تیز مارکیٹ — pending آرڈر غور کریں۔

---

## 📚 مزید دیکھیں

- [buy_market](buy_market.md)
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md)
