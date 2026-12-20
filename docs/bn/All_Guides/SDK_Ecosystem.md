# MetaRPC SDK পরিবার

> PyMT5-এর অবস্থান কোথায় — এবং কীভাবে এটি **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier))-এর সঙ্গে কাজ করে একাধিক অ্যাকাউন্টে একই ট্রেডিং স্ট্র্যাটেজি প্রতিলিপি করে।

MetaRPC দুটি SDK পরিবার প্রদান করে। এগুলো **একই owner API key**, `*.mrpc.pro`-এর সঙ্গে সংযোগের জন্য **একই gRPC-over-TLS ট্রান্সপোর্ট**, একই [mrpc.pro](https://mrpc.pro/explorer/mt5-client) পোর্টাল এবং একই ডেমো অনবোর্ডিং প্রক্রিয়া ব্যবহার করে — তবে এগুলো ভিন্ন কাজ সম্পাদন করে।

| পরিবার            | কাজ                                                                                      | এন্ডপয়েন্ট              | SDKs                                                                                               |
| ----------------- | ---------------------------------------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------------- |
| **Terminal SDKs** | **একটি** ট্রেডিং অ্যাকাউন্ট পরিচালনা করা — সংযোগ স্থাপন, ডেটা পড়া, ট্রেড করা, স্ট্রিমিং | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (+ MT4 সংস্করণ)                     |
| **Copier SDKs**   | অ্যাকাউন্টগুলোর **মধ্যে** ট্রেড প্রতিলিপি করা (মাস্টার → ফলোয়ার)                        | `copy.mrpc.pro:443`      | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 একটি Terminal SDK।** যখন আপনি একটি অ্যাকাউন্টে সংঘটিত ট্রেডগুলো অন্য অ্যাকাউন্টে *প্রতিলিপি করতে* চান, তখন **Copier** SDK ব্যবহার করুন — Python-এর ক্ষেত্রে এটি হলো [**PyCopier**](https://github.com/MetaRPC/PyCopier) (`pycopier`)।

---

## PyMT5 এবং PyCopier-এর মধ্যে সম্পর্ক

| <br>                  | **PyMT5** (এই SDK)                                    | **PyCopier**                                                          |
| --------------------- | ----------------------------------------------------- | --------------------------------------------------------------------- |
| কার্যপরিধি            | একটি অ্যাকাউন্ট                                       | একটি মাস্টার → ফলোয়ার **জোড়া**                                      |
| কার্যক্রম             | `quick_connect`, কোট, `buy_market_with_sltp`, স্ট্রিম | একটি কপিয়ারের জন্য `start` · `list` · `pause` · `remove`             |
| এন্ডপয়েন্ট           | `mt5.mrpc.pro:443`                                    | `copy.mrpc.pro:443`                                                   |
| কার্যক্রমের মূল বিষয় | টিক, পজিশন, অর্ডার                                    | ঝুঁকি অনুযায়ী ট্রেডের আকার নির্ধারণ, স্থগিত/পুনরায় চালু করা, কপি লগ |
| কার্যপদ্ধতি           | **async** (`await`)                                   | **async** (`await`)                                                   |

**এক বাক্যে:** PyMT5-এর মাধ্যমে একটি অ্যাকাউন্টে ট্রেড *সম্পাদন ও পর্যবেক্ষণ* করা হয়; PyCopier-এর মাধ্যমে সেই ট্রেডগুলো ফলোয়ার অ্যাকাউন্টে *বিতরণ* করা হয়।

উভয় SDK নেটিভভাবে `asyncio` সমর্থন করে, তাই এগুলো একই ইভেন্ট লুপে কাজ করতে পারে — আপনি একই `async def main()` থেকে PyMT5 দিয়ে মাস্টার অ্যাকাউন্ট পরিচালনা করতে এবং PyCopier দিয়ে একটি কপিয়ার চালু করতে পারেন।

---

## কপিয়ার কীভাবে অ্যাকাউন্টগুলো সংযুক্ত করে

একটি কপিয়ার **দুটি** অ্যাকাউন্ট নিবন্ধন করে — একটি `master` এবং একটি `slave` — প্রতিটি অ্যাকাউন্ট একটি `pycopier.Account` দিয়ে বর্ণনা করা হয়:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| ফিল্ড      | অর্থ                                                                                                                                                                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `type`     | অ্যাকাউন্ট রাউট — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker), পাশাপাশি `*_MTAPI` / `*_MRPC` সংস্করণ। ডিপ্লয়মেন্টে সংশ্লিষ্ট রাউট সক্রিয় থাকতে হবে।                                                   |
| `user`     | লগইন (int)                                                                                                                                                                                                           |
| `password` | অ্যাকাউন্টের পাসওয়ার্ড                                                                                                                                                                                              |
| `server`   | ব্রোকার সার্ভার / ক্লাস্টার                                                                                                                                                                                          |
| `id`       | সংযুক্ত টার্মিনাল/সেশনের ID — **শুধু `CT` / `TL`-এর জন্য আবশ্যক**; MT5-এর ক্ষেত্রে এটি খালি রাখুন, কপিয়ার ক্রেডেনশিয়াল ব্যবহার করে সংযোগ স্থাপন করবে। যদি এটি প্রদান করেন, তাহলে এর মূল ফরম্যাট হুবহু বজায় রাখুন। |

> PyCopier-এ **কোনো GUID-bridge সহায়ক ফাংশন নেই** (একই পরিবারের কিছু অন্যান্য SDK-এর বিপরীতে)। MT4/MT5-এর ক্ষেত্রে কপিয়ার নিজেই `user` / `password` / `server` ব্যবহার করে মাস্টার এবং ফলোয়ার অ্যাকাউন্টের সঙ্গে সংযোগ স্থাপন করে — আপনাকে PyMT5 সেশন হ্যান্ডেল প্রদান করতে **হবে না**।

---

## PyCopier ইনস্টল করুন

PyCopier **সোর্স কোড থেকে ইনস্টল করা হয়** (আলাদাভাবে রানটাইম ডাউনলোড করার প্রয়োজন নেই), Python **3.10+**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

এরপর:

```python
from pycopier import CopierService, StartRequest, Account
```

### Owner key (`user_key`)

কপিয়ারটি আপনার **owner API key** দিয়ে প্রমাণীকরণ করে; key-টি `user_key` হিসেবে দিন (`apikey` gRPC মেটাডেটা হেডার হিসেবে পাঠানো হয়):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` ঐচ্ছিক এবং ডিফল্টভাবে `user_key`-এর মান ব্যবহার করে।
- কপিয়ার **`TRIAL` গ্রহণ করে না** — এর জন্য একটি প্রকৃত owner key প্রয়োজন (প্রিন্টযোগ্য ASCII ক্যারেক্টার, কোনো হোয়াইটস্পেস ছাড়া)। TRIAL অথবা খালি key দিয়ে `CopierService.start` কল করলে `ok=False` reply-তের পরিবর্তে একটি `ValueError` রেইজ হয়।

---

## শুরু থেকে শেষ পর্যন্ত: মাস্টার অ্যাকাউন্টে একটি স্ট্র্যাটেজি চালানো এবং ফলোয়ার অ্যাকাউন্টে প্রতিলিপি করা

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — কপিয়ার TRIAL গ্রহণ করে না

async def main():
    # 1 · PyMT5 দিয়ে MASTER অ্যাকাউন্ট পরিচালনা করুন (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... স্বাভাবিকভাবে মাস্টার অ্যাকাউন্টে ট্রেড সম্পাদন/পর্যবেক্ষণ করুন, যেমন:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · একটি কপিয়ার চালু করুন: MASTER -> FOLLOWER (PyCopier, copy.mrpc.pro-এ)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # অথবা "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # দশমিক মানের STRING — লট অথবা গুণক
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"কপিয়ার চালু করা ব্যর্থ হয়েছে: {rep.error}")
    print(f"কপিয়ার #{rep.copier_id} চলছে")

    # 3 · কপিয়ার পরিচালনা করুন
    await svc.pause(rep.copier_id, True)    # স্থগিত করুন
    await svc.pause(rep.copier_id, False)   # পুনরায় চালু করুন (আলাদা resume() নেই — pause(id, False))
    # await svc.remove(rep.copier_id)       # কপিয়ার অপসারণ করুন
    await svc.close()

asyncio.run(main())
```

### Fluent builder (`CopierSugar`) ব্যবহার করে একই কাজ

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # অথবা .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## কপিয়ারের মূল অপারেশনগুলো

সব মেথড **async** এবং সাধারণ reply অবজেক্ট ফেরত দেয়:

| কল                                                  | যা ফেরত দেয়                       | নোট                                                                                                                                 |
| --------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `await svc.start(request)`                          | `StartReply(ok, copier_id, error)` | মাস্টার → ফলোয়ার ট্রেড কপি করা শুরু করে; প্রায় 180 সেকেন্ড টাইমআউট                                                                  |
| `await svc.list()`                                  | `ListReply(ok, copiers, error)`    | প্রতিটি `CopierSummary`-তে রয়েছে `id`, মাস্টার/ফলোয়ারের `type`/`user`/`server`, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)`                | `SimpleReply`                      | `paused=True` স্থগিত করে, `paused=False` পুনরায় চালু করে                                                                           |
| `await svc.remove(copier_id)`                       | `SimpleReply`                      | কপিয়ার অপসারণ করে                                                                                                                  |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` স্ট্রিম                 | রিয়েল-টাইম ট্রেড কপি ইভেন্ট                                                                                                        |
| `await svc.close()`                                 | —                                  | ক্লায়েন্ট চ্যানেল বন্ধ করে                                                                                                         |

### ঝুঁকি অনুযায়ী ট্রেডের আকার নির্ধারণ (`risk_type`)

| `risk_type`              | `risk_value`-এর অর্থ                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `LotMultiplier` (ডিফল্ট) | মাস্টার অ্যাকাউন্টের লটকে এই গুণক দিয়ে গুণ করুন                                                   |
| `FixedLot`               | ফলোয়ার অ্যাকাউন্টে সর্বদা নির্দিষ্ট সংখ্যক লটের ট্রেড খুলুন                                       |
| `FixedBalanceMultiplier` | ব্যালেন্সের অনুপাত অনুযায়ী ট্রেডের আকার নির্ধারণ করুন (হর হিসেবে `fixed_master_balance` সেট করুন) |

(ট্রেডের আকার নির্ধারণের আরও দুটি পলিসি রয়েছে, তবে সেগুলো এখানে ডকুমেন্ট করা হয়নি।)

---

## গুরুত্বপূর্ণ সতর্কতা

- **`start` / `list` / `pause` / `remove` gRPC error-গুলোকে `ok=False` reply-তে রূপান্তর করে**; অন্যদিকে *কনফিগারেশন* error (অবৈধ/খালি/TRIAL key) exception রেইজ করে — উভয় পরিস্থিতিই পরিচালনা করুন।
- **ক্লায়েন্ট বন্ধ বা ডিসপোজ করলে সার্ভার-সাইড কপিয়ার বন্ধ হয় না।** কপিয়ার সম্পূর্ণভাবে অপসারণ করতে `remove()` কল করুন; `close()` শুধু আপনার স্থানীয় চ্যানেল বন্ধ করে।
- **বিলিং-সংক্রান্ত বিধিনিষেধ পুনরায় চালু করার অপারেশন ব্লক করতে পারে** — `pause(id, False)` কল করলে `ok=False` এবং একটি `pause_reason` ফেরত আসতে পারে।
- wrapper-টি সার্ভিসের **মূল** রাউটগুলো (`start` / `list` / `pause` / `remove` + ট্রেড লগ স্ট্রিম) প্রদান করে, সার্ভিসের সব REST রাউট নয়।

---

### আরও দেখুন

- [**GitHub-এ PyCopier**](https://github.com/MetaRPC/PyCopier) — সোর্স কোড, উদাহরণ (`examples/list.py`, `examples/sizing_preview.py`) এবং রেফারেন্স।
- [শুরু করা](./GETTING_STARTED.md) · [আপনার প্রথম প্রজেক্ট](./Your_First_Project.md) — PyMT5 (Terminal SDK)-সংক্রান্ত ডকুমেন্টেশন।
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — আপনার owner key এবং মূল proto ফাইলগুলো।
