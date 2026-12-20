# MT5 سرور کو ping کریں (`ping`)

> **Sugar میتھڈ:** ہلکی درخواست سے سرور کے ردِعمل کو آزماتا ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.ping(timeout: float = 5.0)`
* **واپسی:** جواب ملے تو `True`، ورنہ `False`
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | نہیں | `5.0` | ping کی زیادہ سے زیادہ مدت (سیکنڈ) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | timeout کے انمیں جواب → `True` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- MT5 کو ہلکی درخواست بھیجتا ہے
- timeout تک جواب کا انتظار کرتا ہے
- اصل سرور ہیلتھ جانچتا ہے (صرف چینل نہیں)
- timeout یا error پر `False` واپس کرتا ہے

**اہم رویے:**

- اندرونی طور پر `get_symbols_total()` ہےعمال ہوتا ہے
- ڈیفالٹ timeout: 5s
- state بدلتا نہیں
- تمام exceptions پکڑ کر `False`

---

## ⚡ اندرونی کام

```
MT5Sugar.ping()
    ↓ asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓
MT5Account.symbols_total()
    ↓ gRPC
MarketInfoService.SymbolsTotal()
```

**کال چین:**

1. Sugar `asyncio.timeout` میں request لپیٹتا ہے
2. `Service.get_symbols_total(selected_only=True)` کال
3. Account تک فارورڈ
4. gRPC سے ٹرمینل
5. وقت پر جواب → `True`؛ ورنہ `False`

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:318`
- Service: `src/pymt5/mt5_service.py:377`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:687`

---

## کب ہےعمال کریں

**ہےعمال کریں:** اصل ردِعمل، ہیلتھ مانیٹر، اہم آپریشن سے پہلے

**نہ کریں:** صرف چینل چیک (`is_connected`)، ہر آپریشن سے پہلے ping

---

## 🔗 مثالیں

### مثال 1: بنیادی ping

```python
responsive = await sugar.ping()
if responsive:
    print("سرور جواب دے رہا ہے")
```

### مثال 2: کسٹم timeout

```python
responsive = await sugar.ping(timeout=2.0)
```

### مثال 3: ہیلتھ مانیٹر

```python
channel_ok = sugar.is_connected()
server_ok = await sugar.ping(timeout=3.0)
```

---

## عام غلطیاں

**ہر بار ping** — شروع میں ایک بار کافی۔

**بہت چھوٹا timeout** — 2–5s ہےعمال کریں۔

**False پر کوئی action نہ ہونا** — reconnect logic لگائیں۔

---

## ماہرانہ تجاویز

**`is_connected` + `ping`** مکمل چیک۔

**بڑھتا ہوا timeout** آزمائیں۔

**latency log** کریں۔

---

## 📚 مزید دیکھیں

- [is_connected](is_connected.md)
- [quick_connect](quick_connect.md)
