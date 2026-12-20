# MT5 کلسٹر سے فوری کنکشن (`quick_connect`)

> **Sugar میتھڈ:** کلسٹر کے نام سے MT5 سرور سے منسلک ہونے کا سب سے آسان طریقہ۔

**API کی معلومات:**

* **میتھڈ:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **واپسی:** `None` (ناکامی پر exception)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | ہاں | - | MT5 کلسٹر کی شناخت (مثلاً `"FxPro-MT5 Demo"`) |
| `timeout_seconds` | `int` | نہیں | `30` | ٹرمینل کے تیار ہونے تک انتظار (سیکنڈ) |
| `**kwargs` | - | نہیں | - | مستقبل میں کنکشن آپشنز کے لیے محفوظ |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `None` | کامیابی پر کچھ واپس نہیں ہوتا؛ ناکامی پر exception |

**Exceptions:**

- `RuntimeError` اگر MT5Account میں credentials دستیاب نہ ہوں
- `Exception` اگر کلسٹر سے کنکشن ناکام ہو

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- کلسٹر کے نام سے MT5 سرور سے جڑتا ہے
- MT5Account کے credentials ہےعمال کرتا ہے
- ٹرمینل کے ساتھ کنکشن کی تصدیق کرتا ہے
- ٹرمینل تیار ہونے تک 30 سیکنڈ تک انتظار کرتا ہے
- سرور سے session GUID اپ ڈیٹ کرتا ہے

**اہم رویے:**

- سب سے سادہ کنکشن (صرف کلسٹر کا نام)
- اندرونی طور پر `connect_by_server_name` ہےعمال ہوتا ہے
- ٹرمینل تیار یا timeout تک بلاک کرتا ہے
- دوبارہ کنیکٹ یا اکاؤنٹ بدلنے کے لیے موزوں

---

## ⚡ اندرونی کام

```
MT5Sugar.quick_connect()
    ↓ credentials کی جانچ
    ↓ calls
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 Terminal
    ↓ terminal ready (30s timeout)
    ↓ session GUID update
```

**کال چین:**

1. Sugar بنیادی `MT5Account` تک پہنچتا ہے
2. `user` اور `password` موجود ہیں یا نہیں — جانچتا ہے
3. کلسٹر نام کے ساتھ `Account.connect_by_server_name()` کال کرتا ہے
4. Account `ConnectEx` gRPC درخواست ٹرمینل کو بھیجتا ہے
5. ٹرمینل credentials جانچ کر جڑتا ہے
6. `terminal_is_alive` کے لیے 30 سیکنڈ timeout تک انتظار
7. سرور جواب سے session GUID اپ ڈیٹ
8. کامیابی پر واپس؛ ورنہ exception

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## کب ہےعمال کریں

**`quick_connect()` ہےعمال کریں جب:**

- MT5 سے پہلی بار کنکشن
- قطع ہونے کے بعد دوبارہ کنیکٹ
- demo/live کلسٹرز کے درمیان سوئچ
- سادہ سیٹ اپ، بغیر پیچیدگی

**ہےعمال نہ کریں جب:**

- کسٹم کنکشن پیرامیٹرز چاہیے
- کلسٹر کا نام معلوم نہ ہو
- non-blocking کنکشن چاہیے

---

## 🔗 مثالیں

### مثال 1: بنیادی کنکشن

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    print("کنکشن کامیاب")

    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"بیلنس: ${balance}")
```

### مثال 2: کسٹم timeout

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("منسلک")
```

### مثال 3: ناکامی پر خودکار retry

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"کنکشن کوشش {attempt}/{max_retries}...")
            await sugar.quick_connect(cluster)
            print("کنکشن کامیاب")
            break
        except Exception as e:
            print(f"کوشش {attempt} ناکام: {e}")
            if attempt < max_retries:
                wait_time = attempt * 2
                print(f"{wait_time} سیکنڈ بعد دوبارہ...")
                await asyncio.sleep(wait_time)
            else:
                print("تمام کوششیں ناکام")
                raise

    if await sugar.ping():
        print("سرور جواب دے رہا ہے")
```

---

## عام غلطیاں

**غلطی 1: غلط کلسٹر نام**
```python
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # غلط ہائفن
except Exception as e:
    print(e)
```

**حل:** بروکر کے دستاویز کا exact کلسٹر نام ہےعمال کریں۔

**غلطی 2: credentials سیٹ نہیں**
```python
account = MT5Account(id_=uuid4())
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)
```

**حل:** ہمیشہ `create()` سے user/password کے ساتھ بنائیں۔

**غلطی 3: کنکشن ناکامی handle نہ کرنا**

```python
await sugar.quick_connect("FxPro-MT5 Demo")
```

**حل:** try/except میں لپیٹیں۔
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("منسلک")
except Exception as e:
    print(f"کنکشن ناکام: {e}")
```

---

## ماہرانہ تجاویز

**ٹپ 1:** کلسٹر نام config میں رکھیں۔
```python
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30
await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**ٹپ 2:** کنکشن کے بعد تصدیق
```python
await sugar.quick_connect("FxPro-MT5 Demo")
assert sugar.is_connected(), "چینل منسلک نہیں"
assert await sugar.ping(), "سرور جواب نہیں دے رہا"
```

**ٹپ 3:** demo اور live — عام طور پر الگ credentials اور نیا `MT5Account` چاہیے؛ `quick_connect()` موجودہ credentials ہےعمال کرتا ہے۔

**ٹپ 4:** session کے آخر پر cleanup کے لیے `try`/`finally`۔

---

## 📚 مزید دیکھیں

- [is_connected](is_connected.md) — کنکشن کی حیثیت
- [ping](ping.md) — سرور کا ردِعمل
