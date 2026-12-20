# PyMT5-এ Async (এবং কীভাবে নিজেই synchronous ইন্টারফেস তৈরি করবেন)

> **PyMT5 শুধুমাত্র async সমর্থন করে।** `MT5Account`, `MT5Service` এবং `MT5Sugar`-এর প্রতিটি মেথড একটি coroutine ফেরত দেয়, তাই সেটিকে `await` করতে হবে — এগুলোর কোনো synchronous সংস্করণ নেই। এই পৃষ্ঠায় এর *কারণ* ব্যাখ্যা করা হয়েছে এবং আপনার প্রজেক্টে প্রয়োজন হলে কীভাবে নিজেই async API-কে একটি synchronous ইন্টারফেসে wrap করবেন, তা দেখানো হয়েছে।

---

## কেন async?

SDK **gRPC**-এর মাধ্যমে টার্মিনালের সঙ্গে যোগাযোগ করে এবং এর ওয়ার্কলোডের প্রায় পুরোটাই নেটওয়ার্কের প্রতিক্রিয়ার জন্য অপেক্ষা করা। `asyncio` এই ধরনের কাজের জন্য উপযুক্ত:

- **স্ট্রিমিং নিরবচ্ছিন্ন।** টিক, ট্রেড ইভেন্ট এবং পজিশনের লাভের আপডেট একটি অবিরাম স্ট্রিম হিসেবে আসে। একটি async generator (`async for`) একটি মাত্র থ্রেডকে সেই স্ট্রিম পরিচালনা করতে এবং ইভেন্টগুলোর মধ্যবর্তী সময়ে প্রতিক্রিয়াশীল থাকতে দেয় — প্রতিটি আপডেটের জন্য একটি ব্লকিং কল ব্যবহার করলে প্রোগ্রামটি আটকে যাবে।
- **একাধিক কল একই সময়ে চলতে পারে।** বিভিন্ন সিম্বলের কোট, অর্ডার এবং অ্যাকাউন্টের ডেটা পড়ার request-গুলো একটির পর একটি পাঠানোর পরিবর্তে `asyncio.gather` ব্যবহার করে সমসাময়িকভাবে পাঠানো যায়, ফলে request ও response-এর জন্য অপেক্ষার সময়গুলো পরস্পরের সঙ্গে ওভারল্যাপ করে।
- **প্রতিটি সংযোগের জন্য আলাদা থ্রেডের প্রয়োজন নেই।** একটি ইভেন্ট লুপ কোনো থ্রেড পুল ছাড়াই হাজার হাজার চলমান কল মাল্টিপ্লেক্স করে পরিচালনা করতে পারে, যা একটি বট বা সার্ভিসের জন্য উপযুক্ত।
- **এটি ট্রান্সপোর্টের সঙ্গে সামঞ্জস্যপূর্ণ।** SDK `grpc.aio` (async gRPC)-এর ওপর ভিত্তি করে তৈরি, তাই শুরু থেকে শেষ পর্যন্ত একটি অভিন্ন এক্সিকিউশন মডেল রয়েছে।

তাই SDK দুটি সমান্তরাল API প্রদান করার পরিবর্তে একটি মডেল — async — অনুসরণ করে।

```python
summary = await service.get_account_summary()   # ✅ await ব্যবহার করুন
summary = service.get_account_summary()         # ❌ এটি একটি coroutine অবজেক্ট, ডেটা নয়
```

### সাধারণ স্ক্রিপ্ট থেকে async চালানো

আপনার কোনো ফ্রেমওয়ার্কের প্রয়োজন নেই — এন্ট্রি coroutine-কে `asyncio.run(...)` দিয়ে wrap করুন:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"ব্যালেন্স: {summary.balance}, ইকুইটি: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter-এ ইভেন্ট লুপ আগে থেকেই চলছে, তাই আপনি সরাসরি একটি সেলের মধ্যে `await` ব্যবহার করতে পারেন।

---

## নিজেই একটি synchronous wrapper তৈরি করা

কখনো কখনো আপনাকে synchronous কোড থেকে কল করতেই *হবে* — যেমন একটি লিগ্যাসি কোডবেস, synchronous ওয়েব ফ্রেমওয়ার্ক, সাধারণ REPL স্ক্রিপ্ট অথবা এমন একটি লাইব্রেরি, যাকে একটি ব্লকিং API প্রদান করতে হয়। আপনি নিজেই PyMT5-এর জন্য একটি wrapper তৈরি করতে পারেন; SDK এতে কোনো বাধা দেয় না।

### ⚠️ কেন প্রতিটি কলের জন্য শুধু `asyncio.run()` ব্যবহার করবেন না

`asyncio.run()` প্রতিবার একটি **নতুন ইভেন্ট লুপ** তৈরি করে এবং কাজ শেষ হওয়ার পর সেটি বন্ধ করে দেয়। SDK-এর gRPC চ্যানেলটি যে ইভেন্ট লুপে তৈরি হয়েছিল, তার সঙ্গে আবদ্ধ থাকে। তাই আপনি একটি `asyncio.run()`-এর মধ্যে সংযোগ স্থাপন করে পরবর্তী কোনো `asyncio.run()`-এর মধ্যে সেই একই `account` পুনরায় ব্যবহার করতে **পারবেন না** — দ্বিতীয় কলটি একটি ভিন্ন ইভেন্ট লুপে চলে এবং চ্যানেলটি অকার্যকর হয়ে যায়।

তাই `asyncio.run()` শুধু এমন একটি **স্বয়ংসম্পূর্ণ coroutine**-এর জন্য উপযুক্ত, যা একইবারে সংযোগ স্থাপন, কাজ সম্পাদন এবং সংযোগ বিচ্ছিন্ন করে:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # সংযোগ স্থাপন + ডেটা পড়া + সংযোগ বিচ্ছিন্ন করা, একইবারে

balance = get_balance_once()
```

### ✅ পুনর্ব্যবহারযোগ্য প্যাটার্ন: ব্যাকগ্রাউন্ড থ্রেডে একটি স্থায়ী ইভেন্ট লুপ

একবার সংযোগ স্থাপন করে পরবর্তী সময়ে **একাধিক** synchronous কল করার জন্য, একটি daemon থ্রেডে একটি ইভেন্ট লুপ চালান এবং `run_coroutine_threadsafe` ব্যবহার করে সেখানে coroutine পাঠান। সংযোগ স্থাপনসহ সবকিছু একই ইভেন্ট লুপে চলে, ফলে চ্যানেলটি কার্যকর থাকে:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """একটি ব্যাকগ্রাউন্ড ইভেন্ট লুপের মাধ্যমে synchronous কোড থেকে async PyMT5 API পরিচালনা করুন।"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """ব্যাকগ্রাউন্ড ইভেন্ট লুপে একটি coroutine নির্ধারিত করুন এবং এর ফলাফল পাওয়া পর্যন্ত ব্লক করুন।"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- ব্যবহার: বাইরে থেকে synchronous মনে হয়, কিন্তু অভ্যন্তরীণভাবে SDK async থাকে ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # ব্যাকগ্রাউন্ড ইভেন্ট লুপেই সংযোগ স্থাপন করুন
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # ব্লকিং কল
print(f"ব্যালেন্স: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # আরেকটি ব্লকিং কল
print(f"খোলা হয়েছে #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

প্রতিটি `mt5.run(...)` কল coroutine-এর কাজ শেষ না হওয়া পর্যন্ত ব্লক করে এবং এর মান ফেরত দেয় (অথবা এর exception পুনরায় রেইজ করে), ফলে আপনার কোডের বাকি অংশ সাধারণ synchronous কোড হিসেবে থাকতে পারে।

### কখন এটি ব্যবহার করা সার্থক — এবং কখন নয়

- **ব্যবহার করা সার্থক:** একবার চালানোর স্ক্রিপ্ট, একটি synchronous অ্যাপ্লিকেশনের মধ্যে বিভিন্ন অংশ সংযুক্ত করার কোড (glue code), অথবা `asyncio` ব্যবহার করেন না এমন সহকর্মীদের জন্য একটি ছোট ব্লকিং সহায়ক ফাংশন প্রদান করার ক্ষেত্রে।
- **স্ট্রিমিংয়ের ক্ষেত্রে এটি এড়িয়ে চলুন।** স্ট্রিমগুলো `async for` generator; একটি synchronous ইন্টারফেসের মাধ্যমে জোর করে এগুলো পরিচালনা করার অর্থ প্রতিটি ইভেন্টের জন্য কলারকে ব্লক করা, যা স্ট্রিমিংয়ের মূল উদ্দেশ্যকে ব্যাহত করে। async কোডে স্ট্রিম ব্যবহার করুন।
- **পারফরম্যান্স-সংবেদনশীল সমসাময়িক কার্যক্রমের ক্ষেত্রে এটি এড়িয়ে চলুন।** async-এর সুবিধা হলো একাধিক কলের কার্যক্রম ওভারল্যাপ করা; একটি synchronous wrapper সেগুলোকে আবার ধারাবাহিকভাবে সম্পাদন করে। আপনার উচ্চ থ্রুপুটের প্রয়োজন হলে async কোড লিখুন।

---

## সারসংক্ষেপ

- SDK **শুধুমাত্র async সমর্থন করে** — সবকিছুর জন্য `await` ব্যবহার করুন; কল করার মতো কোনো synchronous মেথড নেই।
- একটি স্ক্রিপ্ট থেকে **`asyncio.run(main())`** ব্যবহার করে এটি চালান; একটি async অ্যাপ্লিকেশন অথবা Jupyter-এর মধ্যে সরাসরি `await` ব্যবহার করুন।
- একটি ব্লকিং ইন্টারফেস প্রয়োজন? নিজেই তৈরি করুন: একটি স্বয়ংসম্পূর্ণ কলের জন্য `asyncio.run()` ব্যবহার করুন, অথবা একবার সংযোগ স্থাপন করে একাধিক synchronous কল করার জন্য একটি **স্থায়ী ব্যাকগ্রাউন্ড ইভেন্ট লুপ wrapper** (`run_coroutine_threadsafe`) ব্যবহার করুন।
- **স্ট্রিমিং এবং উচ্চমাত্রার সমসাময়িক কার্যক্রম async-এ রাখুন** — এই মডেলটি মূলত এসব কাজের জন্যই তৈরি।

## আরও দেখুন

- [শুরু করা](GETTING_STARTED.md) — ইনস্টলেশন এবং প্রথম সংযোগ।
- [gRPC স্ট্রিমিং](GRPC_STREAM_MANAGEMENT.md) — সাবস্ক্রিপশন, বাতিলকরণ, পুনঃসংযোগ।
- [আপনার প্রথম প্রজেক্ট](Your_First_Project.md) — একটি সম্পূর্ণ, চালানোর উপযোগী স্ক্রিপ্ট।
