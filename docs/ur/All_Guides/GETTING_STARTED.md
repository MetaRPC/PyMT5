# PyMT5 کے ساتھ شروعات

> **فوری سیٹ اپ اور جائزہ** — چند منٹوں میں PyMT5 (Python for MetaTrader 5) سے اپنے ٹریڈنگ کو خودکار بنائیں۔

---

## 🎯 PyMT5 کیا ہے؟

**PyMT5** ایک صنعتی معیار کی، type-safe Python کلائنٹ لائبریری ہے جو **MetaTrader 5** ٹرمینلز سے تیز **gRPC** کے ذریعے بات کرتی ہے۔ یہ پیچیدہ C++ DLL wrappers ہٹاتی ہے اور براہِ راست، قابلِ اعتماد پروگراماتی ٹریڈنگ فراہم کرتی ہے۔

یہ **تین تہوں** میں منظم ہے جنہیں آپ آزادانہ طور پر ملا سکتے ہیں:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — خام gRPC، protobuf داخل/خارج، مکمل کنٹرول۔
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typed اشیاء، سادہ آرگومنٹس۔
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — ایک لائن کے مددگار۔

ان کے آپس میں فٹ ہونے کا طریقہ [پروجیکٹ کا نقشہ](PROJECT_MAP.md) میں دیکھیں۔

### 🌟 اہم فوائد

-  **اعلیٰ throughput**: قیمت کے ticks اور ٹریڈ execution کے لیے نیٹو gRPC streaming (سب ملی سیکنڈ)۔
-  **تین تہوں کی تعمیر**: کم سطح کا gRPC (`MT5Account`)، typed wrapper methods (`MT5Service`)، اور اعلیٰ سطح کی سہولت (`MT5Sugar`)۔
-  **مضبوط کنکشن**: خودکار reconnect، exponential backoff، اور شفاف channel healing۔
-  **مکمل کوریج**: MT5 ٹرمینل کا پورا API — اکاؤنٹ، مارکیٹ ڈیٹا، ٹریڈنگ، اور حقیقی وقت کی streaming — تینوں تہوں میں۔

---

## 📦 تنصیب اور ڈاؤن لوڈز

PyMT5 استعمال کرنے کے دو طریقے — **ہمارا تیار پروجیکٹ** لیں، یا **صرف protobuf stubs** لے کر اپنا کلائنٹ بنائیں۔

### 1 · ہمارا پروجیکٹ لیں (تجویز کردہ)

جو ہم نے بنایا: تین تہیں (`MT5Sugar` / `MT5Service` / `MT5Account`)، typed wrappers، اور تیار stubs — سب جڑے ہوئے۔ تین تہوں والا SDK **ریپوزیٹری کے ساتھ** آتا ہے، اس لیے اسے کلون کریں اور کم سطح کا کلائنٹ `package/` سے انسٹال کریں:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 انسٹال کرتا ہے (MT5Account + protobuf stubs)
python examples/read_account.py     # پہلی read-only چال
```

اس سے آپ کو انسٹال شدہ `MetaRpcMT5` پیکیج سے `MT5Account` (کم سطح) ملتا ہے، **ساتھ** `MT5Service` اور `MT5Sugar` (`src/pymt5/` میں درمیانی/اعلیٰ تہیں) اور چلنے والے `examples/`۔

> 🎓 **نئے ہیں؟ مکمل ریپو سے شروع کریں (اوپر والا `git clone`)**۔ یہ بہترین آغاز ہے: آپ کو **تینوں تہیں** ساتھ ملتی ہیں (`MT5Account` → `MT5Service` → `MT5Sugar`) اور ہر ایک پر لکھے **تیار examples** جو آپ چلا اور پڑھ سکتے ہیں۔ پہلے SDK اسی طرح سیکھیں — جب آرام سے ہو جائیں تب خام protos سے خود بنانے پر غور کریں (نیچے آپشن 2)۔

> دونوں import درست ہیں: `from MetaRpcMT5 import MT5Account` اور `from pymt5 import MT5Account, MT5Service, MT5Sugar`۔

### 2 · صرف protos لیں اور خود بنائیں (خام gRPC)

**جدید استعمال کے لیے — جب SDK جان لیں**۔ ہماری تہیں چھوڑ کر براہِ راست تیار stubs سے gateway سے بات کریں۔ stubs **`package/MetaRpcMT5/`** فولڈر میں ہیں (`mt5_term_api_*_pb2.py`، `*_pb2_grpc.py`، اور helpers)۔

**صرف `package/` فولڈر ڈاؤن لوڈ کریں** (پورا ریپو نہیں) — مثال:

```bash
# A) تیز ترین — صرف ذیلی فولڈر (بغیر git history)
npx degit MetaRPC/PyMT5/package package

# B) خالص git — sparse-checkout صرف package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

پھر اس کے ساتھ gRPC + protobuf runtime انسٹال کریں:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

خام **`.proto`** ذرائع (دوسری زبان یا ورژن کے لیے stubs دوبارہ بنانے کو) **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos* پر ہیں۔

> ⚠️ **stubs اکیلے نہیں چلتے — پورا `package/MetaRpcMT5/` فولڈر لیں، الگ فائلیں نہیں۔** ہر `*_pb2.py` اپنے siblings اور `helpers/` کو import کرتا ہے۔ اس راستے میں **خام gRPC ہے، تین تہوں والا SDK نہیں** — دیکھیں [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)۔

---

## 🔑 API کلید اور تصدیق

MetaRPC پروڈکشن endpoints (`mt5.mrpc.pro:443`) سے جڑنے کے لیے API کلید درکار ہے:

1. **سائن اپ**: [https://mrpc.pro/signup](https://mrpc.pro/signup) پر مفت اکاؤنٹ بنائیں۔
2. **API کلید بنائیں**: [https://mrpc.pro/my](https://mrpc.pro/my) پر MetaRPC Portal ڈیش بورڈ میں **API Keys** سے ذاتی API ٹوکن بنائیں اور کاپی کریں۔
3. **کنکشن سیٹ کریں**: کنکشن سیٹنگز میں API کلید / ٹوکن سرور ایڈریس (`mt5.mrpc.pro:443`) کے ساتھ دیں — یا اسے کوڈ میں لکھنے کی بجائے `MRPC_API_KEY` ماحول متغیر سیٹ کریں۔

> 💡 **`TRIAL` / بغیر کلید۔** ابھی اکاؤنٹ نہیں؟ پہلی نظر کے لیے کلید کی جگہ لفظ `TRIAL` دیں۔ عام استعمال کے لیے سائن اپ سے ملنے والی اپنی کلید استعمال کریں۔

آپ کو MT5 **ڈیمو** اکاؤنٹ بھی چاہیے (login / password / server، مثلاً `MetaQuotes-Demo`) — بنانے کے لیے [ابتدائیوں کے لیے MT5](MT5_For_Beginners.md) دیکھیں (ایک کلک پر $1، یا MT5 ٹرمینل سے مفت)۔

### 🆔 سیشن ID خودکار ہے

آپ کبھی `GetId` نہیں بلاتے اور نہ ہی `id` ہیڈر دیتے ہیں۔ `Connect` / `ConnectEx` پر سرور ٹرمینل سیشن GUID (`terminalInstanceGuid`) بناتا ہے اور SDK اسے — آپ کی `APIKey` کے ساتھ — ہر اگلی request اور stream پر خود جوڑ دیتا ہے۔

---

## 🔌 جڑیں اور اکاؤنٹ پڑھیں

جڑنے اور پڑھنے کے لیے کم سطح کا کلائنٹ کافی ہے:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Balance: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 پہلی ٹریڈ (ڈیمو)

ڈیمو اکاؤنٹ پر ایک لائن ٹریڈنگ کے لیے اکاؤنٹ کو **Sugar** میں لپیٹیں:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # چھوٹی ڈیمو پوزیشن
print("opened #", ticket)
await sugar.close_position(ticket)
```

ٹریڈنگ helpers بروکر rejection پر exception اٹھاتے ہیں — انہیں `try/except` میں رکھیں۔ دیکھیں [Return Codes اور error ماڈل](RETURN_CODES_REFERENCE.md)۔

---

## 🪜 ایک تہہ نیچے جانا

Sugar، Service کو لپیٹتا ہے، اور Service، Account کو — جب اعلیٰ تہہ کچھ نہیں دیتی تو نیچے والی تہہ استعمال کریں:

```python
service = sugar.service          # MT5Service — typed اشیاء
account = service.get_account()  # MT5Account — خام protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # خام protobuf *Data
```

---

## 🗺️ دستاویزات کا نقشہِ راہ

PyMT5 سے زیادہ فائدہ اٹھانے کے لیے یہ ترتیب تجویز ہے:

1.  **[آپ کا پہلا پروجیکٹ](Your_First_Project.md)** — دس منٹ میں چلتا ہوا پروجیکٹ بنائیں اور چلائیں۔
2.  **[پروجیکٹ کا نقشہ](PROJECT_MAP.md)** — تین تعمیراتی تہیں اور ان کا تعامل۔
3.  **[لغت](GLOSSARY.md)** — MetaTrader 5 اور الگورتھمک ٹریڈنگ کی ضروری اصطلاحات۔
4.  **[ابتدائیوں کے لیے MT5](MT5_For_Beginners.md)** — ٹرمینل سیٹ اپ اور ڈیمو اکاؤنٹ کی قدم بہ قدم رہنمائی۔
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — ticks، ٹریڈز، DOM، اور پوزیشن اپڈیٹس کی سبسکرپشن۔
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** — بروکر اور گیٹ وے return codes کا مکمل حوالہ۔
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** — PyMT5 **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) کے ساتھ اکاؤنٹس پر ٹریڈز کیشے منعکس کرتا ہے۔
