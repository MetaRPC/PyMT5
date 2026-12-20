# بیلنس property (`balance`)

> **Async property:** `get_balance()` کا متبادل syntax۔

**API کی معلومات:**

* **property:** `await sugar.balance`
* **واپسی:** `float`
* **لیئر:** HIGH (MT5Sugar)

---

## property کا دستخط

```python
@property
async def balance(self) -> float
```

---

## 🏛️ اہم نکات

* **`await sugar.balance`** اور **`await sugar.get_balance()`** یکساں ہیں۔
* property style زیادہ Pythonic ہو سکتا ہے۔

---

## ⚡ اندرونی کام

```
await sugar.balance
    ↓ internally
sugar.get_balance()
    ↓
MT5Service.get_account_summary()
```

**متعلقہ فائلیں:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## 🔗 مثالیں

```python
balance = await sugar.balance
```

```python
if await sugar.balance < 1000:
    print("بیلنس کم")
```

---

## عام غلطیاں

`await` بھولنا — coroutine ملے گا۔

property set کرنا — صرف read-only۔

---

## 📚 مزید دیکھیں

- [get_balance](get_balance.md)
