# ចាប់ផ្តើមប្រើ PyMT5

> **ដំឡើងរហ័ស និងទិដ្ឋភាពទូទៅ** — ចាប់ផ្តើមធ្វើពាណិជ្ជកម្មដោយស្វ័យប្រវត្តិជាមួយ PyMT5 (Python សម្រាប់ MetaTrader 5) ក្នុងពេលប៉ុន្មាននាទី។

---

## 🎯 PyMT5 គឺជាអ្វី?

**PyMT5** គឺជាបណ្ណាល័យ client Python កម្រិតផលិតកម្ម មានប្រភេទទិន្នន័យច្បាស់ សម្រាប់ភ្ជាប់ជាមួយ terminal **MetaTrader 5** តាម **gRPC** ល្បឿនខ្ពស់។ មិនត្រូវការ wrapper C++ DLL ស្មុគស្មាញ ហើយឱ្យអ្នកធ្វើពាណិជ្ជកម្មតាមកូដដោយផ្ទាល់ និងទុកចិត្តបាន។

វារៀបជា **បីស្រទាប់** ដែលអ្នកអាចលាយប្រើបានតាមចិត្ត៖

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC ឆៅ, protobuf ចូល/ចេញ, គ្រប់គ្រងពេញ។
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — វត្ថុមានប្រភេទ, អាគុយម៉ង់សាមញ្ញ។
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — ជំនួយមួយបន្ទាត់។

មើល [ផែនទីគម្រោង](PROJECT_MAP.md) ដើម្បីដឹងថាស្រទាប់ទាំងនេះភ្ជាប់គ្នាយ៉ាងណា។

### 🌟 គុណសម្បត្តិសំខាន់

-  **ចំនួនប្រតិបត្តិការខ្ពស់**៖ streaming gRPC ដើម សម្រាប់ tick តម្លៃ និងការប្រតិបត្តិពាណិជ្ជកម្មក្នុងពេលក្រោមមួយមិល្លីវិនាទី។
-  **ស្ថាបត្យកម្មបីស្រទាប់**៖ gRPC កម្រិតទាប (`MT5Account`), វិធីសាស្ត្រវេចខ្ចប់មានប្រភេទ (`MT5Service`) និងភាពងាយស្រួលកម្រិតខ្ពស់ (`MT5Sugar`)។
-  **ការតភ្ជាប់ធន់**៖ ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ, exponential backoff និងការជួសជុល channel ដោយស្វ័យប្រវត្តិ។
-  **គ្របដណ្តប់ពេញ**៖ API terminal MT5 ទាំងមូល — គណនី, ទិន្នន័យទីផ្សារ, ពាណិជ្ជកម្ម និង streaming ពេលវេលាពិត — ឆ្លងកាត់ស្រទាប់ទាំងបី។

---

## 📦 ដំឡើង និងទាញយក

មានពីរវិធីប្រើ PyMT5 — យក **គម្រោងរួចរាល់របស់យើង** ឬយក **តែ protobuf stub** ហើយសង់ client ផ្ទាល់ខ្លួន។

### 1 · យកគម្រោងរបស់យើង (ណែនាំ)

អ្វីដែលយើងសង់រួច៖ ស្រទាប់ទាំងបី (`MT5Sugar` / `MT5Service` / `MT5Account`), wrapper មានប្រភេទ និង stub ដែលបង្កើតរួច — ភ្ជាប់គ្នាហើយ។ SDK បីស្រទាប់មក **ជាមួយ repository** ដូច្នេះ clone ហើយដំឡើង client កម្រិតទាបពី `package/`៖

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installs MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # read-only first run
```

អ្នកទទួលបាន `MT5Account` (កម្រិតទាប) ពីកញ្ចប់ `MetaRpcMT5` ដែលបានដំឡើង **បូក** `MT5Service` និង `MT5Sugar` (ស្រទាប់កណ្តាល/ខ្ពស់ក្នុង `src/pymt5/`) និង `examples/` ដែលរត់បាន។

> 🎓 **ទើបមកដល់? ចាប់ផ្តើមពី repo ពេញ ( `git clone` ខាងលើ)។** នេះជាផ្លូវចូលល្អបំផុត៖ អ្នកបានស្រទាប់ **ទាំងបី** នៅជាប់គ្នា (`MT5Account` → `MT5Service` → `MT5Sugar`) និង **ឧទាហរណ៍រួច** សរសេរលើស្រទាប់នីមួយៗ ដែលអាចរត់ និងអានបាន។ រៀន SDK តាមវិធីនេះសិន — ពេលស៊ាំហើយ ទើបគិតពីការសង់ផ្ទាល់ខ្លួនពី proto ឆៅ (ជម្រើសទី 2 ខាងក្រោម)។

> ទម្រង់ import ទាំងពីរប្រើបាន៖ `from MetaRpcMT5 import MT5Account` និង `from pymt5 import MT5Account, MT5Service, MT5Sugar`។

### 2 · យកតែ proto ហើយសង់ផ្ទាល់ខ្លួន (gRPC ឆៅ)

**សម្រាប់ការប្រើកម្រិតខ្ពស់ — បន្ទាប់ពីអ្នកស្គាល់ SDK។** រំលងស្រទាប់របស់យើង ហើយហៅ gateway ផ្ទាល់ពី stub ដែលបង្កើតរួច។ Stub ស្ថិតក្នុងថត **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` និង helpers)។

**ទាញយកតែថត `package/`** (មិនមែន repo ទាំងមូល) — ឧទាហរណ៍៖

```bash
# A) quickest — grab only the subfolder (no git history)
npx degit MetaRPC/PyMT5/package package

# B) pure git — sparse-checkout only package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

បន្ទាប់មកដំឡើង runtime gRPC + protobuf នៅក្បែរវា៖

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

ប្រភព **`.proto`** ឆៅ (ដើម្បីបង្កើត stub ឡើងវិញសម្រាប់ភាសា ឬកំណែផ្សេង) ស្ថិតនៅ **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*។

> ⚠️ **Stub មិនឈរតែឯងទេ — យកថត `package/MetaRpcMT5/` ទាំងមូល មិនមែនឯកសារតែមួយៗ។** ឯកសារ `*_pb2.py` នីមួយៗ import គ្នាទៅវិញទៅមក និងថតរង `helpers/`។ ផ្លូវនេះឱ្យអ្នក **gRPC ឆៅ គ្មាន SDK បីស្រទាប់** — មើល [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)។

---

## 🔑 សោ API និងការផ្ទៀងផ្ទាត់

ការភ្ជាប់ទៅ endpoint ផលិតកម្ម MetaRPC (`mt5.mrpc.pro:443`) ត្រូវការសោ API៖

1. **ចុះឈ្មោះ**៖ បង្កើតគណនីឥតគិតថ្លៃនៅ [https://mrpc.pro/signup](https://mrpc.pro/signup)។
2. **បង្កើតសោ API**៖ ក្នុងផ្ទាំង MetaRPC Portal នៅ [https://mrpc.pro/my](https://mrpc.pro/my) ចូល **API Keys** ដើម្បីបង្កើត និងចម្លង token ផ្ទាល់ខ្លួន។
3. **កំណត់ការតភ្ជាប់**៖ បញ្ជូនសោ / token ជាមួយអាសយដ្ឋានម៉ាស៊ីនមេ (`mt5.mrpc.pro:443`) ក្នុងការកំណត់តភ្ជាប់ — ឬកំណត់អថេរបរិស្ថាន `MRPC_API_KEY` ជំនួសការសរសេរវាផ្ទាល់ក្នុងកូដ។

> 💡 **`TRIAL` / គ្មានសោ។** មិនទាន់មានគណនី? ដាក់អក្សរ `TRIAL` ជាសោ ដើម្បីភ្ជាប់មើលលើកដំបូង។ សោផ្ទាល់ខ្លួន — ឥតគិតថ្លៃពីការចុះឈ្មោះ — សម្រាប់ការប្រើធម្មតា។

អ្នកក៏ត្រូវការគណនី **demo** MT5 (login / password / server ឧ. `MetaQuotes-Demo`) — មើល [MT5 សម្រាប់អ្នកចាប់ផ្តើម](MT5_For_Beginners.md) ដើម្បីបង្កើត (មួយចុចក្នុងតម្លៃ $1 ឬឥតគិតថ្លៃតាម terminal MT5)។

### 🆔 លេខសម្គាល់សម័យកើតឡើងដោយស្វ័យប្រវត្តិ

អ្នកមិនបាច់ហៅ `GetId` ឬដាក់ header `id` ទេ។ នៅពេល `Connect` / `ConnectEx` ម៉ាស៊ីនមេបង្កើត GUID សម័យ terminal (`terminalInstanceGuid`) ហើយ SDK ភ្ជាប់វា — ជាមួយ `APIKey` របស់អ្នក — ទៅរាល់សំណើ និង stream ក្រោយៗដោយស្វ័យប្រវត្តិ។

---

## 🔌 ភ្ជាប់ និងអានគណនី

Client កម្រិតទាបគ្រប់គ្រាន់ដើម្បីភ្ជាប់ និងអាន៖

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

## 💸 ពាណិជ្ជកម្មដំបូង (demo)

រុំគណនីក្នុង **Sugar** សម្រាប់ពាណិជ្ជកម្មមួយបន្ទាត់លើគណនី demo៖

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # tiny demo position
print("opened #", ticket)
await sugar.close_position(ticket)
```

ជំនួយពាណិជ្ជកម្មបោះ exception នៅពេល broker បដិសេធ — រុំក្នុង `try/except`។ មើល [កូដត្រឡប់ និងគំរូកំហុស](RETURN_CODES_REFERENCE.md)។

---

## 🪜 ចុះទៅស្រទាប់ក្រោម

Sugar រុំ Service ហើយ Service រុំ Account។ ចុះទៅស្រទាប់ក្រោម នៅពេលស្រទាប់ខ្ពស់មិនមានអ្វីដែលអ្នកត្រូវការ៖

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ ផ្លូវអានឯកសារ

អានតាមលំដាប់នេះ ដើម្បីចាប់ផ្តើមប្រើ PyMT5៖

1.  **[គម្រោងដំបូងរបស់អ្នក](Your_First_Project.md)** — សង់ និងរត់គម្រោងដែលដើរបានក្នុង ១០ នាទី។
2.  **[ផែនទីគម្រោង](PROJECT_MAP.md)** — យល់ស្រទាប់ស្ថាបត្យកម្ម ៣ និងលំហូរអន្តរកម្ម។
3.  **[សទ្ទានុក្រម](GLOSSARY.md)** — ពាក្យសំខាន់របស់ MetaTrader 5 និងពាណិជ្ជកម្មតាមក្បួន។
4.  **[MT5 សម្រាប់អ្នកចាប់ផ្តើម](MT5_For_Beginners.md)** — ដំឡើង terminal មួយជំហានៗ និងមគ្គុទេសក៍គណនី demo។
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — ជាវ tick, ពាណិជ្ជកម្ម, DOM និងបច្ចុប្បន្នភាពទីតាំង។
6.  **[កូដត្រឡប់](RETURN_CODES_REFERENCE.md)** — ឯកសារយោងពេញនៃកូដត្រឡប់ពី broker និង gateway។
7.  **[ប្រព័ន្ធ SDK](SDK_Ecosystem.md)** — របៀប PyMT5 ដំណើរការជាមួយ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) ដើម្បីចម្លងពាណិជ្ជកម្មឆ្លងគណនី។
