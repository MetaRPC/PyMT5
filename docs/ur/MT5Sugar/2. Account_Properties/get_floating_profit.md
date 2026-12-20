# فلوٹنگ منافع (`get_floating_profit`)

> **Sugar میتھڈ:** تمام کھلی پوزیشنز کا غیر حقیقی (unrealized) P/L واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_floating_profit()`
* **واپسی:** `float` (+ منافع، − نقصان)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_floating_profit(self) -> float
```

---

## 🏛️ اہم نکات

* **کیا ہے:** کھلی پوزیشنز کا مجموعی unrealized P/L۔
* **کیوں چاہیے:** بند کیے بغیر live کارکردگی۔
* **فارمولا:** Floating P/L = Equity − Balance

---

## ⚡ اندرونی کام

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
```

ہر tick پر اپ ڈیٹ۔

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:439`

---

## 🔗 مثالیں

```python
profit = await sugar.get_floating_profit()
```

```python
assert abs(equity - (balance + floating_pl)) < 0.01
```

```python
if floating_pl < -max_loss:
    await sugar.close_all_positions()
```

---

## عام غلطیاں

فلوٹنگ کو realized سمجھنا — بند کرنے تک بیلنس نہیں بدلتا۔

منفی ویلیو کو صاف label نہ کرنا۔

---

## ماہرانہ تجاویز

بند کرنے تک realized نہیں۔

`get_profit_by_symbol()` символ-wise ٹریکنگ۔

---

## 📚 مزید دیکھیں

- [get_equity](get_equity.md)
- [get_balance](get_balance.md)
