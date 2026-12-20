# اکاؤنٹ ایکویٹی (`get_equity`)

> **Sugar میتھڈ:** موجودہ ایکویٹی (بیلنس + فلوٹنگ P/L) ایک لائن میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_equity()`
* **واپسی:** `float` میں ایکویٹی
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_equity(self) -> float
```

---

## ℹ️ ان پُٹ / آؤٹ پُٹ

| ان پُٹ | قسم | وضاحت |
|-------|------|-------------|
| *کوئی نہیں* | - | کوئی پیرامیٹر نہیں |

| آؤٹ پُٹ | قسم | وضاحت |
|--------|------|-------------|
| `equity` | `float` | بیلنس + کھلی پوزیشنز کا فلوٹنگ منافع/نقصان |

---

## 🏛️ اہم نکات

* **کیا ہے:** کھلی پوزیشنز سمیت موجودہ اکاؤنٹ کی قیمت۔
* **کیوں چاہیے:** حقیقی وارت، مارجن لیول، رسک۔
* **فارمولا:** Equity = Balance + Floating Profit − Floating Loss

---

## ⚡ اندرونی کام

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
```

**کال چین:**

1. **Sugar:** `equity` فیلڈ نکالتا ہے
2. **Service:** `AccountSummary` dataclass
3. **Account:** gRPC
4. **نتیجہ:** بیلنس + کھلی پوزیشنز کا P/L

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## کب استعمال کریں

رسک مینجمنٹ، پوزیشن مانیٹرنگ، stop-out سے بچاؤ، کارکردگی ٹریکنگ، نئی پوزیشن سے پہلے جانچ۔

---

## 🔗 مثالیں

```python
equity = await sugar.get_equity()
balance = await sugar.get_balance()
floating_pl = equity - balance
```

```python
margin_level = (equity / margin) * 100 if margin > 0 else 0
```

---

## عام غلطیاں

مارجن چیک کے لیے بیلنس استعمال کرنا — equity استعمال کریں۔

صرف بیلنس دیکھ کر نقصان والی پوزیشنز نظر اندسے کرنا۔

---

## ماہرانہ تجاویز

حقیقی وارت کے لیے equity۔

مارجن لیول: (Equity / Margin) × 100

`get_account_info()` سے سب ایک ساتھ۔

---

## 📚 مزید دیکھیں

- [get_balance](get_balance.md)
- [get_floating_profit](get_floating_profit.md)
- [get_margin_level](get_margin_level.md)
