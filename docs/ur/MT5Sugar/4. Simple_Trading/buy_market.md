# مارکیٹ پر BUY پوزیشن (`buy_market`)

> **Sugar میتھڈ:** ایک کال میں موجودہ مارکیٹ ASK پر BUY پوزیشن کھولتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.buy_market(symbol, volume, comment, magic)`
* **واپسی:** پوزیشن ٹکٹ (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def buy_market(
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
| `volume` | `float` | نہیں | `0.01` | لاٹ میں والیوم |
| `comment` | `str` | نہیں | `""` | ٹرمینل میں نظر آنے والا کمنٹ |
| `magic` | `int` | نہیں | `0` | آرڈر شناخت |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `int` | پوزیشن ٹکٹ |

**Exceptions:** `ValueError` (سمبل نہیں)؛ `RuntimeError` (return code ≠ 10009)

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- ٹرمینل سے ASK لیتا ہے
- BUY مارکیٹ آرڈر بناتا ہے
- 10 points slippage کے ساتھ بھیجتا ہے
- کامیابی پر ٹکٹ واپس

**اہم رویے:**

- BUY = قیمت اوپر جائے تو منافع
- قیمت ASK (بڑی سائیڈ)
- ناکامی پر exception

---

## ⚡ اندرونی کام

```
MT5Sugar.buy_market()
    ↓ tick / ASK
MT5Service.place_order()
    ↓
MT5Account.order_send()
```

1. Sugar tick لیتا ہے
2. `OrderSendRequest` (BUY)
3. `Service.place_order()`
4. return_code == 10009 چیک

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:568`

---

## کب استعمال کریں

قیمت اوپر جانے کی توقع؛ فوری انٹری؛ SL/TP ابھی نہیں۔

نہ کریں: SL/TP کے لیے `buy_market_with_sltp()`؛ مخصوص قیمت کے لیے limit/stop۔

---

## 🔗 مثالیں

```python
ticket = await sugar.buy_market()
ticket = await sugar.buy_market(symbol="GBPUSD", volume=0.1, magic=12345)
```

```python
try:
    ticket = await sugar.buy_market(volume=0.1)
except RuntimeError as e:
    print(f"آرڈر ناکام: {e}")
```

---

## عام غلطیاں

ڈیفالٹ سمبل نہ ہونا — `default_symbol` یا explicit `symbol`۔

ناکافی مارجن — پہلے `get_free_margin()`۔

مارکیٹ بند — error handle کریں۔

---

## 📚 مزید دیکھیں

- [sell_market](sell_market.md)
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md)
