# اکاؤنٹ بیلنس (`get_balance`)

> **Sugar میتھڈ:** موجودہ اکاؤنٹ بیلنس ایک لائن میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_balance()`
* **واپسی:** `float` میں موجودہ بیلنس
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_balance(self) -> float
```

---

## ℹ️ ان پُٹ / آؤٹ پُٹ

| ان پُٹ | قسم | وضاحت |
|-------|------|-------------|
| *کوئی نہیں* | - | کوئی پیرامیٹر نہیں |

| آؤٹ پُٹ | قسم | وضاحت |
|--------|------|-------------|
| `balance` | `float` | موجودہ اکاؤنٹ بیلنس |

---

## 🏛️ اہم نکات

* **کیا ہے:** وہ رقم جو کھلی پوزیشنز سے پہلے اکاؤنٹ میں ہے۔
* **کیوں چاہیے:** دستیاب فنڈز، رسک، ٹریڈ سے پہلے جانچ۔
* **سینٹی چیک:** Balance ≤ Equity (equity میں فلوٹنگ P/L شامل ہے)۔

---

## ⚡ اندرونی کام

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
```

**کال چین:**

1. **Sugar:** سادہ async میتھڈ
2. **Service:** `account_summary()` سے `balance` نکالتا ہے
3. **Account:** gRPC سے ٹرمینل
4. **نتیجہ:** استعمال کے لیے `float`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## کب استعمال کریں

ٹریڈ سے پہلے — کافی فنڈز؟

رسک سائز — بیلنس پر مبنی

مانیٹرنگ اور رپورٹنگ

---

## 🔗 مثالیں

```python
balance = await sugar.get_balance()
print(f"بیلنس: ${balance:.2f}")
```

```python
balance = await sugar.get_balance()
if balance < 1000:
    print("ٹریڈ کے لیے بیلنس کم")
```

```python
risk_amount = balance * 2.0 / 100.0
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## متعلقہ میتھڈز

* `get_equity()` — بیلنس + فلوٹنگ P/L
* `get_account_info()` — سب ایک ساتھ

---

## عام غلطیاں

بیلنس کی جگہ equity چاہیے ہو تو `get_equity()` استعمال کریں۔

`await` بھولنا — coroutine ملے گا، `float` نہیں۔

---

## ماہرانہ تجاویز

ایک کال میں `get_account_info()` زیادہ موزوں۔

رسک سائزنگ کے لیے اکثر بیلنس (equity نہیں)۔

---

## 📚 مزید دیکھیں

- [get_equity](get_equity.md)
- [get_account_info](get_account_info.md)
