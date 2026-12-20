# استعمال شدہ مارجن (`get_margin`)

> **Sugar میتھڈ:** فی الحال لاک شدہ (استعمال شدہ) مارجن ایک لائن میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_margin()`
* **واپسی:** `float`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_margin(self) -> float
```

---

## ℹ️ ان پُٹ / آؤٹ پُٹ

| ان پُٹ | قسم | وضاحت |
|-------|------|-------------|
| *کوئی نہیں* | - | کوئی پیرامیٹر نہیں |

| آؤٹ پُٹ | قسم | وضاحت |
|--------|------|-------------|
| `margin` | `float` | کھلی پوزیشنز پر لگا مارجن |

---

## 🏛️ اہم نکات

* **کیا ہے:** تمام کھلی پوزیشنز کا مجموعی لاک مارجن۔
* **کیوں چاہیے:** نئی ٹریڈ سے پہلے، مارجن لیول۔
* **فارمولا:** کھلی پوزیشنز برقرار رکھنے کے لیے درکار کل مارجن۔

---

## ⚡ اندرونی کام

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
```

**کال چین:**

1. **Sugar:** `ACCOUNT_MARGIN` کے ساتھ service کال
2. **Service:** property_id کے ساتھ account
3. **Account:** gRPC
4. **نتیجہ:** `float`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 🔗 مثالیں

```python
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
```

```python
margin_level = (equity / margin) * 100 if margin > 0 else 0
```

---

## عام غلطیاں

مارجن کو بیلنس سمجھنا — یہ لاک فنڈز ہیں۔

ٹریڈ سے پہلے free margin نہ چیک کرنا۔

---

## ماہرانہ تجاویز

مارجن 0 = کوئی کھلی پوزیشن نہیں۔

حفاظت کے لیے مارجن لیول ~200% سے اوپر رکھیں۔

`calculate_required_margin()` سے منصوبہ بندی۔

---

## 📚 مزید دیکھیں

- [get_free_margin](get_free_margin.md)
- [get_margin_level](get_margin_level.md)
