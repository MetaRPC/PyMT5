# آزاد مارجن (`get_free_margin`)

> **Sugar میتھڈ:** نئی پوزیشنز کے لیے دستیاب مارجن ایک لائن میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_free_margin()`
* **واپسی:** `float`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ ان پُٹ / آؤٹ پُٹ

| ان پُٹ | قسم | وضاحت |
|-------|------|-------------|
| *کوئی نہیں* | - | کوئی پیرامیٹر نہیں |

| آؤٹ پُٹ | قسم | وضاحت |
|--------|------|-------------|
| `free_margin` | `float` | نئی ٹریڈ کے لیے دستیاب مارجن |

---

## 🏛️ اہم نکات

* **کیا ہے:** Equity − استعمال شدہ مارجن۔
* **کیوں چاہیے:** نئی پوزیشن کھولنے سے پہلے تصدیق۔
* **فارمولا:** Free Margin = Equity − Used Margin

---

## ⚡ اندرونی کام

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
```

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 🔗 مثالیں

```python
free_margin = await sugar.get_free_margin()
if free_margin < 100:
    return
ticket = await sugar.buy_market("EURUSD", 0.1)
```

```python
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## عام غلطیاں

ٹریڈ سے پہلے مارجن نہ چیک کرنا۔

ایک بار چیک کر کے دیر بعد دوبارہ استعمال — ہر ٹریڈ سے پہلے تسےہ چیک۔

---

## ماہرانہ تجاویز

ہمیشہ ٹریڈ سے پہلے چیک کریں۔

100% free margin استعمال نہ کریں — 20–30% بفر۔

`can_open_position()` مکمل validation دیتا ہے۔

---

## 📚 مزید دیکھیں

- [get_margin](get_margin.md)
- [get_margin_level](get_margin_level.md)
