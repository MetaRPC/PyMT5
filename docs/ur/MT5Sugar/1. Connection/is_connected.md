# کنکشن کی حیثیت چیک کریں (`is_connected`)

> **Sugar میتھڈ:** جانچتا ہے کہ MT5 سرور سے gRPC کنکشن فعال ہے یا نہیں۔

**API کی معلومات:**

* **میتھڈ:** `sugar.is_connected()`
* **واپسی:** منسلک ہونے پر `True`، ورنہ `False`
* **لیئر:** HIGH (MT5Sugar)
* **قسم:** synchronous — `await` نہیں

---

## میتھڈ کا دستخط

```python
def is_connected(self) -> bool
```

---

## 🔽 ان پٹ پیرامیٹرز

کوئی نہیں

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `bool` | gRPC چینل READY یا IDLE ہو تو `True` |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- gRPC چینل کی حیثیت چیک کرتا ہے
- READY یا IDLE پر `True`
- چینل نہ ہو یا error ہو تو `False`
- کنکشن قائم نہیں کرتا (non-blocking)

**اہم رویے:**

- synchronous — `await` نہ کریں
- کسی بھی وقت محفوظ
- کنکشن state بدلتا نہیں
- exception پر `False`

---

## ⚡ اندرونی کام

```
MT5Sugar.is_connected()
    ↓
MT5Service.get_account()
    ↓
grpc.Channel.get_state(try_to_connect=False)
```

**کال چین:**

1. Sugar بنیادی `MT5Account` تک پہنچتا ہے
2. `channel` attribute چیک
3. `channel.get_state(try_to_connect=False)`
4. READY/IDLE سے موسےنہ
5. نتیجہ `True`/`False`
6. exception → `False`

**متعلقہ فائلیں:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## کب ہےعمال کریں

**`is_connected()` ہےعمال کریں جب:**

- آپریشن سے پہلے کنکشن چیک
- ہیلتھ مانیٹرنگ
- retry logic

**ہےعمال نہ کریں جب:**

- سرور ping چاہیے (`ping()`)
- کنکشن قائم کرنا ہو (`quick_connect()`)

---

## 🔗 مثالیں

### مثال 1: بنیادی چیک

```python
if sugar.is_connected():
    print("MT5 سرور سے منسلک")
else:
    print("منسلک نہیں")
```

### مثال 2: شرطی آپریشن

```python
await sugar.quick_connect("FxPro-MT5 Demo")
if sugar.is_connected():
    balance = await sugar.get_balance()
else:
    print("بیلنس نہیں — منسلک نہیں")
```

---

## عام غلطیاں

**`ping` سے الجھنا** — چینل کھلا ہے؛ سرور شاید جواب نہ دے۔

**`await` ہےعمال** — SyntaxError؛ بغیر `await` چلائیں۔

**False = ہمیشہ ختم** — retry کے ساتھ ملائیں۔

---

## ماہرانہ تجاویز

اہم کام سے پہلے `is_connected()`۔

ٹیسٹوں میں `assert sugar.is_connected()`۔

state تبدیلی log کریں۔

---

## 📚 مزید دیکھیں

- [ping](ping.md)
- [quick_connect](quick_connect.md)
