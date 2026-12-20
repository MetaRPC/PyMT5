# مکمل اکاؤنٹ معلومات (`get_account_info`)

> **Sugar میتھڈ:** پورا اکاؤنٹ `AccountInfo` dataclass میں واپس کرتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_account_info()`
* **واپسی:** `AccountInfo` (10+ فیلڈز)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_account_info(self) -> AccountInfo
```

---

## AccountInfo فیلڈز

`login`, `balance`, `equity`, `profit`, `margin`, `free_margin`, `margin_level`, `leverage`, `currency`, `company` — مزید terminal فیلڈز جیسے `trade_allowed`, `server_name` وغیرہ۔

---

## 🏛️ اہم نکات

* ایک کال میں سب ڈیٹا — الگ الگ دس میتھڈز سے بہتر۔
* اندرونی طور پر کئی gRPC calls؛ Sugar ایک snapshot بناتا ہے۔

---

## ⚡ اندرونی کام

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓
MT5Account.account_summary() + account_info_double() × 4
```

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`

---

## 🔗 مثالیں

```python
info = await sugar.get_account_info()
print(f"بیلنس: ${info.balance:.2f}")
print(f"ایکویٹی: ${info.equity:.2f}")
print(f"مارجن لیول: {info.margin_level:.2f}%")
```

```python
# بہتر — ایک کال
info = await sugar.get_account_info()

# کم موزوں — بہت سی کالز
balance = await sugar.get_balance()
equity = await sugar.get_equity()
```

---

## ماہرانہ تجاویز

ڈیش بورڈ، لاگنگ، رسک چیک — سب کے لیے `get_account_info()` پہلی پسند۔

---

## 📚 مزید دیکھیں

- [get_balance](get_balance.md)
- [get_equity](get_equity.md)
