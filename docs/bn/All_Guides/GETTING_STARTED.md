# PyMT5 দিয়ে শুরু করুন

**দ্রুত সেটআপ ও পরিচিতি** — মাত্র কয়েক মিনিটের মধ্যে PyMT5 (MetaTrader 5-এর জন্য Python) ব্যবহার করে আপনার ট্রেডিং স্বয়ংক্রিয় করা শুরু করুন।

---

## 🎯 PyMT5 কী?

**PyMT5** হলো একটি উন্নত মানের ও type-safe Python client library, যা উচ্চগতির **gRPC**-এর মাধ্যমে **MetaTrader 5** টার্মিনালের সঙ্গে যোগাযোগের সুবিধা দেয়। এটি জটিল C++ DLL wrapper-এর প্রয়োজন দূর করে এবং প্রোগ্রামের মাধ্যমে সরাসরি, নির্ভরযোগ্য ট্রেডিংয়ের সুবিধা দেয়।

এটি **তিনটি স্তরে** সাজানো হয়েছে, যেগুলো আপনি নিজের প্রয়োজন অনুযায়ী একসঙ্গে ব্যবহার করতে পারেন:

- **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — সরাসরি gRPC, protobuf ইনপুট/আউটপুট এবং সম্পূর্ণ নিয়ন্ত্রণ।
- **[MT5Service](../MT5Service/MT5Service.Overview.md)** — টাইপড অবজেক্ট এবং সাধারণ আর্গুমেন্ট।
- **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — এক লাইনে কাজ সম্পন্ন করার সুবিধাজনক হেল্পার।

এই স্তরগুলো কীভাবে একসঙ্গে কাজ করে, তা জানতে [Project Map](PROJECT_MAP.md) দেখুন।

### 🌟 প্রধান সুবিধাসমূহ

- **উচ্চগতির কার্যক্ষমতা:** সাব-মিলিসেকেন্ড পর্যায়ে প্রাইস টিক এবং ট্রেড এক্সিকিউশনের জন্য নেটিভ gRPC স্ট্রিমিং।
- **তিন স্তরের আর্কিটেকচার:** লো-লেভেল gRPC (`MT5Account`), টাইপড wrapper মেথড (`MT5Service`) এবং হাই-লেভেল সুবিধাজনক ফাংশন (`MT5Sugar`)।
- **নির্ভরযোগ্য সংযোগ:** স্বয়ংক্রিয় পুনঃসংযোগ, ধাপে ধাপে বাড়তে থাকা অপেক্ষার সময় এবং সংযোগ বিচ্ছিন্ন হলে channel পুনরুদ্ধার।
- **সম্পূর্ণ API কভারেজ:** তিনটি স্তরজুড়ে সম্পূর্ণ MT5 টার্মিনাল API — অ্যাকাউন্ট, মার্কেট ডেটা, ট্রেডিং এবং রিয়েল-টাইম স্ট্রিমিং।

---

## 📦 ইনস্টলেশন ও ডাউনলোড

PyMT5 ব্যবহার করার দুটি উপায় রয়েছে — আপনি চাইলে **আমাদের তৈরি সম্পূর্ণ প্রজেক্টটি** নিতে পারেন, অথবা **শুধু protobuf stub-গুলো** নিয়ে নিজের ক্লায়েন্ট তৈরি করতে পারেন।

### 1 · আমাদের প্রজেক্টটি ব্যবহার করুন (প্রস্তাবিত)

এটি আমাদের তৈরি সম্পূর্ণ প্যাকেজ: তিনটি স্তর (`MT5Sugar` / `MT5Service` / `MT5Account`), টাইপড wrapper এবং জেনারেট করা stub — সবকিছু একসঙ্গে সংযুক্ত করা আছে।

তিন স্তরের SDK-টি **repository-এর সঙ্গেই অন্তর্ভুক্ত**। তাই repository clone করে `package/` থেকে লো-লেভেল ক্লায়েন্ট ইনস্টল করুন:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 ইনস্টল করে (MT5Account + protobuf stubs)
python examples/read_account.py     # প্রথমবার শুধু ডেটা পড়ার পরীক্ষা
```

এর মাধ্যমে আপনি পাবেন:

- ইনস্টল করা `MetaRpcMT5` প্যাকেজ থেকে `MT5Account` (লো-লেভেল)।
- এর পাশাপাশি `src/pymt5/`-এ থাকা `MT5Service` এবং `MT5Sugar` (মিড ও হাই-লেভেল)।
- সরাসরি চালানো যায় এমন `examples/`।

> 🎓 **আপনি কি একেবারে নতুন? তাহলে সম্পূর্ণ repository দিয়ে শুরু করুন (উপরের `git clone` পদ্ধতি)।** শুরু করার জন্য এটিই সবচেয়ে ভালো উপায়। এখানে আপনি পাশাপাশি তিনটি স্তরই পাবেন (`MT5Account` → `MT5Service` → `MT5Sugar`) এবং প্রতিটি স্তরের জন্য তৈরি করা চালানোর উপযোগী উদাহরণও পাবেন, যেগুলো আপনি চালিয়ে দেখতে ও পড়ে বুঝতে পারবেন। প্রথমে এভাবেই SDK শিখুন। নিজের মতো করে raw proto ব্যবহার করে ক্লায়েন্ট তৈরি করার কথা ভাবুন তখনই, যখন SDK সম্পর্কে ভালো ধারণা হয়ে যাবে (নিচের ২ নম্বর পদ্ধতি)।

> দুটি import পদ্ধতিই কাজ করে: `from MetaRpcMT5 import MT5Account` এবং `from pymt5 import MT5Account, MT5Service, MT5Sugar`।

### 2 · শুধু proto নিয়ে নিজে তৈরি করুন (Raw gRPC)

**অভিজ্ঞ ডেভেলপারদের জন্য — SDK ভালোভাবে জানার পর এই পদ্ধতি ব্যবহার করুন।**

আমাদের তৈরি স্তরগুলো বাদ দিয়ে সরাসরি জেনারেট করা stub ব্যবহার করে gateway-এর সঙ্গে যোগাযোগ করুন। Stub-গুলো **`package/MetaRpcMT5/`** ফোল্ডারে রয়েছে (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` এবং helper-গুলো)।

**শুধু `package/` ফোল্ডারটি ডাউনলোড করুন** (সম্পূর্ণ repository নয়)। উদাহরণস্বরূপ:

```bash
# A) সবচেয়ে দ্রুত — শুধু সাবফোল্ডারটি ডাউনলোড করুন (git history ছাড়া)
npx degit MetaRPC/PyMT5/package package

# B) শুধুমাত্র Git — sparse-checkout ব্যবহার করে শুধু package/ নিন
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

এরপর এর পাশাপাশি gRPC ও protobuf runtime ইনস্টল করুন:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

অন্য কোনো ভাষা বা সংস্করণের জন্য stub পুনরায় তৈরি করতে Raw **`.proto`** source ফাইলগুলো পাওয়া যাবে [**MT5 Client API Explorer**](https://mrpc.pro/explorer/mt5-client)-এ। সেখানে *Download MT5 Protos* নির্বাচন করুন।

> ⚠️ **Stub-গুলো একা ব্যবহার করা যায় না — আলাদা কিছু ফাইল নয়, সম্পূর্ণ `package/MetaRpcMT5/` ফোল্ডারটি নিন।** প্রতিটি `*_pb2.py` ফাইল তার পাশের অন্য ফাইলগুলো এবং `helpers/` সাবফোল্ডারের ওপর নির্ভর করে। এই পদ্ধতিতে আপনি **তিন স্তরের SDK ছাড়াই সরাসরি Raw gRPC** ব্যবহার করতে পারবেন। বিস্তারিত জানতে [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md) দেখুন।

---

## 🔑 API Key ও Authentication

MetaRPC-এর production endpoint (`mt5.mrpc.pro:443`)-এ সংযোগ করতে একটি API key প্রয়োজন:

1. **অ্যাকাউন্ট তৈরি করুন:** বিনামূল্যে [https://mrpc.pro/signup](https://mrpc.pro/signup) ঠিকানায় একটি অ্যাকাউন্ট খুলুন।
2. **API Key তৈরি করুন:** MetaRPC Portal-এর [https://mrpc.pro/my](https://mrpc.pro/my) ড্যাশবোর্ডে যান। সেখানে **API Keys** বিভাগ থেকে নিজের API token তৈরি করে কপি করুন।
3. **সংযোগ কনফিগার করুন:** সংযোগ সেটিংসে সার্ভারের ঠিকানা (`mt5.mrpc.pro:443`)-এর সঙ্গে আপনার API key / token প্রদান করুন। অথবা কোডে সরাসরি key না লিখে `MRPC_API_KEY` environment variable সেট করুন।

> 💡 **`TRIAL` / Key ছাড়াই সংযোগ:** এখনো অ্যাকাউন্ট তৈরি করেননি? প্রথমবার পরীক্ষা করে দেখার জন্য key হিসেবে সরাসরি `TRIAL` মানটি ব্যবহার করতে পারেন। নিয়মিত ব্যবহারের জন্য নিজের API key ব্যবহার করুন — সাইন আপ করে বিনামূল্যেই এটি পাওয়া যায়।

এছাড়াও আপনার একটি MT5 **Demo** অ্যাকাউন্ট লাগবে (login / password / server, যেমন `MetaQuotes-Demo`)। কীভাবে একটি অ্যাকাউন্ট তৈরি করবেন, তা জানতে [MT5 for Beginners](MT5_For_Beginners.md) দেখুন — এক ক্লিকে $1 দিয়ে তৈরি করতে পারেন, অথবা MT5 terminal-এর মাধ্যমে বিনামূল্যে একটি demo account খুলতে পারেন।

### 🆔 Session ID স্বয়ংক্রিয়ভাবে তৈরি হয়

আপনাকে কখনোই `GetId` কল করতে হবে না বা নিজে থেকে `id` header দিতে হবে না।

`Connect` / `ConnectEx` কল করার সময় সার্ভার একটি terminal session GUID (`terminalInstanceGuid`) তৈরি করে। এরপর SDK স্বয়ংক্রিয়ভাবে আপনার `APIKey`-এর পাশাপাশি এই GUID-টিও পরবর্তী প্রতিটি request ও stream-এর সঙ্গে যুক্ত করে দেয়।

---

## 🔌 সংযোগ করুন ও অ্যাকাউন্টের তথ্য পড়ুন

সংযোগ স্থাপন এবং অ্যাকাউন্টের তথ্য পড়ার জন্য শুধু লো-লেভেল ক্লায়েন্টই যথেষ্ট:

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

## 💸 প্রথম ট্রেড (Demo)

আপনার Demo অ্যাকাউন্টে এক লাইনে ট্রেড করার জন্য অ্যাকাউন্টটিকে **Sugar** দিয়ে wrap করুন:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # ছোট Demo পজিশন
print("opened #", ticket)
await sugar.close_position(ticket)
```

Broker কোনো order প্রত্যাখ্যান করলে Trading Helper-গুলো exception তৈরি করে। তাই এগুলো `try/except` ব্লকের মধ্যে ব্যবহার করুন।

বিস্তারিত জানতে [Return Codes & the error model](RETURN_CODES_REFERENCE.md) দেখুন।

---

## 🪜 প্রয়োজন অনুযায়ী নিচের স্তরে যান

Sugar, Service-কে wrap করে এবং Service, Account-কে wrap করে। কোনো উচ্চতর স্তরে আপনার প্রয়োজনীয় সুবিধা না থাকলে সরাসরি নিচের স্তর ব্যবহার করতে পারেন:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ ডকুমেন্টেশন পড়ার নির্দেশিকা

PyMT5 থেকে সর্বোচ্চ সুবিধা পেতে নিচের প্রস্তাবিত ক্রমানুসারে ডকুমেন্টেশনগুলো পড়ুন:

1. **[Your First Project](Your_First_Project.md)** — মাত্র ১০ মিনিটে একটি কার্যকর প্রজেক্ট তৈরি করুন এবং চালান।
2. **[Project Map](PROJECT_MAP.md)** — তিনটি আর্কিটেকচারাল স্তর এবং তাদের পারস্পরিক যোগাযোগের প্রক্রিয়া বুঝুন।
3. **[Glossary](GLOSSARY.md)** — MetaTrader 5 এবং অ্যালগরিদমিক ট্রেডিংয়ের প্রয়োজনীয় পরিভাষাগুলো জানুন।
4. **[MT5 for Beginners](MT5_For_Beginners.md)** — ধাপে ধাপে টার্মিনাল সেটআপ এবং Demo অ্যাকাউন্ট তৈরির নির্দেশিকা।
5. **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — Tick, Trade, DOM এবং Position Update-এ সাবস্ক্রাইব করা শিখুন।
6. **[Return Codes](RETURN_CODES_REFERENCE.md)** — Broker ও Gateway-এর Return Code-গুলোর সম্পূর্ণ রেফারেন্স।
7. **[SDK Ecosystem](SDK_Ecosystem.md)** — একাধিক অ্যাকাউন্টের মধ্যে ট্রেড কপি করার জন্য PyMT5 কীভাবে **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier))-এর সঙ্গে একত্রে কাজ করে, তা বুঝুন।
