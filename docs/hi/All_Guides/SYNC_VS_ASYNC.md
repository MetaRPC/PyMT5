# PyMT5 में async (और खुद synchronous interface कैसे बनाएँ)

> **PyMT5 केवल async है।** `MT5Account`, `MT5Service` और `MT5Sugar` के हर method को `await` करना होता है — इनके synchronous variants नहीं हैं। इस page में बताया गया है कि ऐसा *क्यों* है, और ज़रूरत पड़ने पर async API के ऊपर synchronous interface कैसे बनाया जा सकता है।

---

## async क्यों?

SDK, terminal से **gRPC** के ज़रिए बात करता है और ज़्यादातर समय network response का इंतज़ार करता है। `asyncio` इस काम के लिए उपयुक्त है:

- **Streaming लगातार चलती है।** Ticks, trade events और position-profit updates लगातार stream के रूप में आते हैं। Async generator (`async for`) से एक ही thread उस stream को संभालते हुए events के बीच भी responsive रहता है — हर update के लिए blocking call करने से program रुक जाएगा।
- **कई calls एक साथ चल सकती हैं।** कई symbols के quotes, orders और account reads को एक-एक करके करने के बजाय `asyncio.gather` से concurrently भेजा जा सकता है, जिससे उनके round-trips एक-दूसरे के साथ overlap करते हैं।
- **हर connection के लिए अलग thread नहीं चाहिए।** एक event loop, thread pool के बिना ही एक साथ चल रही हज़ारों calls को manage कर सकता है — bot या service के लिए यही बेहतर है।
- **यह transport के अनुरूप है।** SDK `grpc.aio` (async gRPC) पर बना है, इसलिए शुरू से अंत तक execution का एक ही सुसंगत model रहता है।

इसीलिए SDK दो अलग APIs देने के बजाय सिर्फ़ एक model — async — पर आधारित है।

```python
summary = await service.get_account_summary()   # ✅ await it
summary = service.get_account_summary()          # ❌ इससे data नहीं, coroutine object मिलता है
```

### सामान्य script से async चलाना

किसी framework की ज़रूरत नहीं — अपनी entry coroutine को `asyncio.run(...)` में wrap करें:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"शेष राशि: {summary.balance}, इक्विटी: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter में event loop पहले से चल रहा होता है, इसलिए cell में सीधे `await` करें।

---

## अपना synchronous wrapper बनाएँ

कभी-कभी synchronous code से call करना *ज़रूरी* होता है — जैसे पुराने codebase, sync web framework, साधारण REPL script या ऐसी library में जिसे blocking API देनी हो। PyMT5 के ऊपर अपना wrapper बनाया जा सकता है; SDK इसकी रोक नहीं लगाता।

### ⚠️ हर call के लिए `asyncio.run()` क्यों नहीं?

हर बार `asyncio.run()` चलाने पर **नया event loop** बनता है और काम पूरा होने पर बंद हो जाता है। SDK का gRPC channel उसी loop से जुड़ा रहता है जिसमें वह बना था। इसलिए एक `asyncio.run()` से connect करके बाद के किसी दूसरे `asyncio.run()` में वही `account` **दोबारा इस्तेमाल नहीं कर सकते** — दूसरी call अलग loop पर चलेगी और channel काम करना बंद कर देगा।

इसलिए `asyncio.run()` केवल **एक स्वतंत्र coroutine** के लिए ठीक है, जो एक ही बार में connect करे, काम करे और disconnect हो जाए:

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
    return asyncio.run(_run())   # connect + read + disconnect, one shot

balance = get_balance_once()
```

### ✅ दोबारा इस्तेमाल करने का तरीका: background thread में persistent loop

एक बार connect करके **कई** synchronous calls करने के लिए daemon thread में एक event loop चलाएँ और `run_coroutine_threadsafe` से coroutines उस loop को भेजें। Connect समेत हर काम उसी loop पर होगा, इसलिए channel सही बना रहेगा:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """एक background loop के ज़रिए synchronous code से PyMT5 की async API चलाएँ।"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Coroutine को background loop पर भेजें और उसके नतीजे के लिए प्रतीक्षा करें।"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- उपयोग synchronous जैसा दिखता है, लेकिन SDK अंदर से async ही रहता है ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # background loop पर ही connect करें
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking call
print(f"बैलेंस: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # एक और blocking call
print(f"खोला गया #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

हर `mt5.run(...)` coroutine पूरा होने तक रुकता है और उसका result लौटाता है (या exception फिर से raise करता है)। इस तरह बाकी code सामान्य synchronous रह सकता है।

### कब उपयोग करें — और कब नहीं

- **उपयोगी है:** एक बार चलने वाली script, synchronous app में glue code, या `asyncio` इस्तेमाल न करने वाले साथियों के लिए छोटा blocking helper उपलब्ध कराना।
- **Streaming के लिए यह तरीका न अपनाएँ।** Streams `async for` generators हैं। उन्हें sync facade से चलाने पर हर event के लिए caller block होगा और async इस्तेमाल करने का फ़ायदा खत्म हो जाएगा। Streams को async code में consume करें।
- **ज़्यादा concurrency और performance के लिए भी इससे बचें।** Async का फ़ायदा calls को overlap करना है; sync wrapper उन्हें फिर serial क्रम में चलाएगा। ज़्यादा throughput चाहिए तो async code लिखें।

---

## सारांश

- SDK **केवल async** है — हर call को `await` करें; इसमें sync methods नहीं हैं।
- Script से **`asyncio.run(main())`** चलाएँ; async app या Jupyter में सीधे `await` करें।
- Blocking interface चाहिए? खुद बनाएँ: एक स्वतंत्र call के लिए `asyncio.run()`, या एक बार connect करके कई sync calls करने के लिए **persistent background-loop wrapper** (`run_coroutine_threadsafe`)।
- **Streaming और ज़्यादा concurrency वाले काम async में ही रखें** — async model इसी के लिए है।

## यह भी देखें

- [शुरुआत करें](GETTING_STARTED.md) — installation और पहला connection।
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — subscriptions, cancellation और reconnection।
- [आपका पहला प्रोजेक्ट](Your_First_Project.md) — पूरी और चलाने योग्य script।
