# PyMT5-இல் Async (தேவையெனில் sync interface உருவாக்குவது எப்படி)

> **PyMT5 async முறையில் மட்டுமே இயங்கும்.** `MT5Account`, `MT5Service`, `MT5Sugar` ஆகியவற்றின் async கோரிக்கைகளுக்கு `await` பயன்படுத்துங்கள். தரவோடைகளை `async for` மூலம் படியுங்கள். இந்த வடிவமைப்பு ஏன் தேர்ந்தெடுக்கப்பட்டது என்பதையும், sync interface தேவைப்பட்டால் async API-க்கு எப்படி wrapper எழுதலாம் என்பதையும் இந்தப் பக்கம் விளக்குகிறது.

---

## PyMT5 ஏன் async முறையைப் பயன்படுத்துகிறது?

SDK, **gRPC** வழியாக MT5 terminal-உடன் தொடர்புகொள்கிறது. அழைப்புகள் பெரும்பாலும் பிணையப் பதிலுக்காகக் காத்திருக்கும். அந்த இடைவெளியில் மற்ற பணிகளைச் செய்ய `asyncio` உதவுகிறது:

- **Streaming தொடர்ந்து நடைபெறும்.** Tick-கள், வர்த்தக நிகழ்வுகள், position profit update-கள் முடிவில்லாத stream ஆக வரும். Async generator (`async for`) மூலம் ஒரே thread அந்த stream-ஐ கையாளும்போதே, நிகழ்வுகளுக்கு இடையில் மற்ற வேலைகளையும் செய்ய முடியும். ஒவ்வொரு update-க்கும் blocking call செய்தால் நிரல் உறைந்துவிடும்.
- **பல call-களை ஒரே நேரத்தில் இயக்கலாம்.** பல குறியீடுகளின் விலைகள், ஆர்டர்கள், கணக்குத் தகவல்கள் ஆகியவற்றை `asyncio.gather` மூலம் ஒரே நேரத்தில் கேட்கலாம். ஒரு கோரிக்கைக்குப் பதில் வரும் வரை மற்ற கோரிக்கைகள் காத்திருக்கத் தேவையில்லை.
- **ஒவ்வொரு connection-க்கும் தனி thread தேவையில்லை.** ஒரே event loop, thread pool இல்லாமலேயே ஆயிரக்கணக்கான செயலிலுள்ள call-களை நிர்வகிக்கும். Bot அல்லது service உருவாக்கும்போது இது உதவும்.
- **Transport-உடன் பொருந்துகிறது.** SDK, `grpc.aio` வழியாக async gRPC-ஐப் பயன்படுத்துகிறது. பிணைய அழைப்புகளும் நிரலின் பிற பணிகளும் ஒரே async முறையில் இயங்குகின்றன.

அதனால்தான் இரண்டு இணையான API-களை வழங்காமல், SDK async என்ற ஒரே முறையைப் பின்பற்றுகிறது.

```python
summary = await service.get_account_summary()   # ✅ await செய்து முடிவைப் பெறுங்கள்
summary = service.get_account_summary()          # ❌ இது தரவு அல்ல; coroutine object
```

### ஒரு Python நிரலில் async செயல்பாட்டை இயக்குதல்

தொடக்க coroutine-ஐ `asyncio.run(...)` மூலம் நேரடியாக இயக்கலாம்:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"இருப்பு: {summary.balance}, பங்கு மதிப்பு: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter-இல் event loop ஏற்கெனவே இயங்கிக்கொண்டிருக்கும். ஆகவே cell-இல் நேரடியாக `await` செய்யலாம்.

---

## நீங்களே sync wrapper உருவாக்குதல்

சில திட்டங்களில் sync அழைப்புகள் தேவைப்படும். பழைய நிரல்கள், sync இணையக் கட்டமைப்புகள், எளிய REPL நிரல்கள், blocking API வழங்கும் நூலகங்கள் ஆகியவை எடுத்துக்காட்டுகள். அத்தகைய திட்டங்களுக்கு PyMT5-ஐச் சுற்றி உங்கள் சொந்த sync இடைமுகத்தை எழுதலாம்.

### ⚠️ ஒவ்வொரு call-க்கும் `asyncio.run()` ஏன் பயன்படுத்தக் கூடாது?

`asyncio.run()` ஒவ்வொரு முறையும் புதிய **event loop**-ஐ உருவாக்கி, வேலை முடிந்ததும் அதை மூடிவிடும். SDK-யின் gRPC channel உருவாக்கப்பட்ட loop-உடன் பிணைக்கப்பட்டுள்ளது. எனவே ஒரு `asyncio.run()`-இல் connect செய்துவிட்டு, பின்னர் வேறொரு `asyncio.run()`-இல் அதே `account`-ஐ மீண்டும் பயன்படுத்த **முடியாது** — இரண்டாவது call வேறு loop-இல் இயங்குவதால் channel வேலை செய்யாது.

ஆகவே connect செய்து, தேவையான வேலையைச் செய்து, disconnect செய்யும் **ஒரே coroutine**-க்கு மட்டும் `asyncio.run()` பொருத்தமானது:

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
    return asyncio.run(_run())   # connect + வாசிப்பு + disconnect — ஒரே முறை

balance = get_balance_once()
```

### ✅ மீண்டும் பயன்படுத்தக்கூடிய முறை: பின்னணியில் தொடர்ந்து இயங்கும் loop

ஒருமுறை connect செய்து, அதன் பிறகு **பல sync call-களை** இயக்க, daemon thread-இல் ஒரே event loop-ஐ தொடர்ந்து இயக்குங்கள். `run_coroutine_threadsafe` மூலம் coroutine-களை அந்த loop-க்கு அனுப்பலாம். Connect உட்பட எல்லா வேலைகளும் அதே loop-இல் நடப்பதால் channel தொடர்ந்து சரியாக இயங்கும்:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """பின்னணியில் ஒரே loop-ஐப் பயன்படுத்தி, sync code-இலிருந்து PyMT5 async API-ஐ இயக்குகிறது."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Coroutine-ஐ பின்னணி loop-க்கு அனுப்பி, முடிவு கிடைக்கும் வரை காத்திருக்கிறது."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- பயன்பாடு: வெளியில் sync போலத் தெரியும்; உள்ளே SDK async-ஆகவே இயங்கும் ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # பின்னணி loop-இலேயே connect செய்கிறது
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # காத்திருக்கும் sync call
print(f"இருப்பு: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # இன்னொரு sync call
print(f"திறக்கப்பட்ட order எண்: {ticket}")

mt5.run(account.disconnect())
mt5.close()
```

ஒவ்வொரு `mt5.run(...)`-உம் coroutine முடியும் வரை காத்திருந்து, அதன் முடிவைத் திருப்பும் (அல்லது ஏற்பட்ட exception-ஐ மீண்டும் எழுப்பும்). ஆகவே மற்ற code-ஐ வழக்கமான sync முறையில் எழுதலாம்.

### எப்போது பயன்படுத்தலாம் — எப்போது தவிர்க்கலாம்

- **பயன்படுத்தலாம்:** ஒருமுறை இயக்கும் script-இல், sync app-இல் கூறுகளை இணைக்கும் code-இல், அல்லது `asyncio` பயன்படுத்தாத சக ஊழியர்களுக்கு சிறிய blocking helper வழங்கும்போது.
- ஸ்ட்ரீமிங் தரவை async நிரலிலேயே `async for` மூலம் கையாளுங்கள். Sync இடைமுகம் வழியாகப் படித்தால் ஒவ்வொரு நிகழ்வு வரும் வரையும் அழைத்த நிரல் காத்திருக்க வேண்டியிருக்கும்.
- **அதிக செயல்திறன் தேவைப்படும் concurrency-க்கு பயன்படுத்த வேண்டாம்.** Async-இன் நன்மை பல call-களை ஒரே நேரத்தில் இயக்குவதுதான்; sync wrapper அவற்றை மீண்டும் வரிசையாக இயக்கும். அதிக throughput தேவைப்பட்டால் async code எழுதுங்கள்.

---

## சுருக்கம்

- SDK **async முறையில் மட்டுமே** இயங்கும் — எல்லா call-களையும் `await` செய்யுங்கள்; sync method-கள் இல்லை.
- Script-இலிருந்து `asyncio.run(main())` மூலம் இயக்குங்கள்; async app அல்லது Jupyter-இல் நேரடியாக `await` செய்யுங்கள்.
- Blocking interface தேவையா? ஒரே தனித்த call-க்கு `asyncio.run()` பயன்படுத்துங்கள்; ஒருமுறை connect செய்து பல sync call-களை இயக்க **தொடர்ந்து இயங்கும் பின்னணி loop wrapper** (`run_coroutine_threadsafe`) உருவாக்குங்கள்.
- **Streaming மற்றும் அதிக concurrency தேவைப்படும் வேலையை async முறையிலேயே** வைத்திருங்கள் — அந்தச் சூழலுக்காகத்தான் இந்த முறை உருவாக்கப்பட்டது.

## தொடர்புடைய பக்கங்கள்

- [தொடங்குதல்](GETTING_STARTED.md) — நிறுவலும் முதல் இணைப்பும்.
- [gRPC streaming](GRPC_STREAM_MANAGEMENT.md) — subscribe செய்தல், cancel செய்தல், reconnect.
- [உங்கள் முதல் திட்டம்](Your_First_Project.md) — இயக்கிப் பார்க்கக்கூடிய முழுமையான script.
