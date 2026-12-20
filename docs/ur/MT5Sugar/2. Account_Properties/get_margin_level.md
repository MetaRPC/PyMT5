# مارجن لیول (`get_margin_level`)

> **Sugar میتھڈ:** مارجن لیول فیصد (Equity/Margin × 100) ایک لائن میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_margin_level()`
* **واپسی:** `float` (فیصد)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_margin_level(self) -> float
```

---

## 🏛️ اہم نکات

* **کیا ہے:** ایکویٹی اور استعمال شدہ مارجن کا تناسب (فیصد)۔
* **کیوں چاہیے:** اکاؤنٹ ہیلتھ، margin call سے بچاؤ۔
* **فارمولا:** (Equity / Used Margin) × 100

---

## ⚡ اندرونی کام

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
```

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 🔗 مثالیں

```python
margin_level = await sugar.get_margin_level()
if margin_level < 200:
    print("انتباہ: مارجن لیول کم")
```

```python
if margin_level < 100:
    await sugar.close_all_positions()
```

---

## عام غلطیاں

بروکر حدوں کو نہ جاننا — جلد ایکشن (مثلاً 200% سے نیچے)۔

مارجن 0 پر manual division — `get_margin_level()` یا `if margin > 0`۔

---

## ماہرانہ تجاویز

stop-out عام طور پر 20–50%؛ margin call ~80–100%۔

لائیو میں بار بار چیک؛ 200% / 150% / 100% پر الرٹ۔

---

## 📚 مزید دیکھیں

- [get_margin](get_margin.md)
- [get_free_margin](get_free_margin.md)
- [get_equity](get_equity.md)
