# Async ក្នុង PyMT5 (និងរបៀបធ្វើឱ្យ sync ដោយខ្លួនឯង)

> **PyMT5 មានតែ async។** រាល់វិធីលើ `MT5Account`, `MT5Service` និង `MT5Sugar` គឺជា coroutine ដែលអ្នក `await` — គ្មានកំណែ synchronous។ ទំព័រនេះពន្យល់ *ហេតុអ្វី* ហើយបង្ហាញរបៀបរុំ API async ក្នុងចំណុចប្រទាក់ synchronous ដោយខ្លួនឯង បើគម្រោងត្រូវការ។

---

## ហេតុអ្វី async?

SDK ភ្ជាប់ទៅ terminal តាម **gRPC** ហើយការងារស្ទើរតែទាំងអស់គឺការរង់ចាំបណ្តាញ។ `asyncio` សមនឹងការងារបែបនេះ៖

- **Streaming បន្តរហូត។** Tick, ព្រឹត្តិការណ៍ពាណិជ្ជកម្ម និងបច្ចុប្បន្នភាពប្រាក់ចំណេញទីតាំងមកជា stream ដែលមិនចប់។ async generator (`async for`) ឱ្យ thread តែមួយដោះស្រាយ stream នោះ ហើយនៅតែឆ្លើយតបរវាងព្រឹត្តិការណ៍ — ការហៅដែលរង់ចាំនៅរាល់បច្ចុប្បន្នភាពនឹងបង្កកកម្មវិធី។
- **ការហៅច្រើនត្រួតគ្នា។** តម្លៃ, ពាក្យបញ្ជា និងការអានគណនីឆ្លងនិមិត្តសញ្ញាជាច្រើនអាចផ្ញើក្នុងពេលតែមួយជាមួយ `asyncio.gather` ជំនួសម្តងមួយៗ ដូច្នេះពេលរង់ចាំបណ្តាញត្រួតគ្នា។
- **គ្មាន thread ក្នុងមួយតភ្ជាប់។** event loop តែមួយចែករំលែកការហៅរាប់ពាន់ដែលកំពុងធ្វើ ដោយគ្មាន thread pool — អ្វីដែល bot ឬសេវាត្រូវការ។
- **សមនឹងស្រទាប់ដឹកជញ្ជូន។** `grpc.aio` (gRPC async) គឺជាអ្វីដែល SDK សង់លើ ដូច្នេះមានគំរូប្រតិបត្តិតែមួយពីលើដល់ក្រោម។

ដូច្នេះ SDK ជ្រើសគំរូតែមួយ — async — ជំនួសការរក្សា API ពីរប្រភេទស្របគ្នា។

```python
summary = await service.get_account_summary()   # ✅ await it
summary = service.get_account_summary()          # ❌ this is a coroutine object, not data
```

### រត់ async ពីស្គ្រីបធម្មតា

មិនត្រូវការ framework ទេ — រុំ coroutine ច្រកចូលក្នុង `asyncio.run(...)`៖

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Balance: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

ក្នុង Jupyter loop កំពុងរត់រួច ដូច្នេះអ្នក `await` ផ្ទាល់ក្នុង cell។

---

## សង់ wrapper synchronous ដោយខ្លួនឯង

ពេលខ្លះអ្នក *ត្រូវ* ហៅពីកូដ synchronous — codebase ចាស់, framework វេប sync, ស្គ្រីប REPL សាមញ្ញ ឬបណ្ណាល័យដែលត្រូវបង្ហាញ API ដែលរង់ចាំឱ្យចប់។ អ្នកអាចរុំ PyMT5 ដោយខ្លួនឯង។ SDK មិនហាមទេ។

### ⚠️ ហេតុអ្វីមិនគ្រាន់តែ `asyncio.run()` ក្នុងមួយការហៅ

`asyncio.run()` បង្កើត **event loop ថ្មី** រាល់ដង ហើយបិទវាក្រោយមក។ channel gRPC របស់ SDK ចងភ្ជាប់នឹង loop ដែលវាត្រូវបានបង្កើត ដូច្នេះអ្នក **មិនអាច** ភ្ជាប់ក្រោម `asyncio.run()` មួយ ហើយប្រើ `account` នោះឡើងវិញក្រោម `asyncio.run()` ក្រោយ — ការហៅទីពីររត់លើ loop ផ្សេង ហើយ channel ខូច។

`asyncio.run()` ល្អតែសម្រាប់ **ការងារមួយជុំ** ដែលភ្ជាប់, ធ្វើការ និងផ្តាច់ទាំងអស់ក្នុងម្តង៖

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

### ✅ លំនាំប្រើឡើងវិញ៖ loop អចិន្ត្រៃយ៍ក្នុង thread ផ្ទៃខាងក្រោយ

ដើម្បីភ្ជាប់ម្តង ហើយធ្វើការហៅ synchronous **ច្រើន** សូមរត់ event loop តែមួយក្នុង daemon thread ហើយដាក់ coroutine ទៅវាដោយ `run_coroutine_threadsafe`។ អ្វីៗទាំងអស់ — រួមទាំងការភ្ជាប់ — រត់លើ loop នោះ ដូច្នេះ channel នៅត្រឹមត្រូវ៖

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Drive the async PyMT5 API from synchronous code via one background loop."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Submit a coroutine to the background loop and block for its result."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- usage: looks synchronous, SDK stays async underneath ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect ON the background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking call
print(f"Balance: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # another blocking call
print(f"Opened #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

`mt5.run(...)` នីមួយៗរង់ចាំរហូតដល់ coroutine ចប់ ហើយត្រឡប់តម្លៃរបស់វា (ឬបោះ exception ឡើងវិញ) ដូច្នេះកូដដែលនៅសល់អាចជា synchronous ធម្មតា។

### ពេលណាគួរ — និងពេលណាមិនគួរ

- **គួរ៖** ស្គ្រីបម្តងម្កាល, កូដភ្ជាប់ក្នុងកម្មវិធី synchronous ឬបង្ហាញជំនួយតូចដែលរង់ចាំឱ្យចប់ សម្រាប់មិត្តរួមការងារដែលមិនប្រើ `asyncio`។
- **រំលងសម្រាប់ streaming។** Stream គឺជា generator `async for`។ បង្ខំវាតាម facade sync មានន័យថាអ្នកហៅរង់ចាំនៅរាល់ព្រឹត្តិការណ៍ ដែលបាត់ប្រយោជន៍នៃ stream។ ប្រើ stream ក្នុងកូដ async។
- **រំលង បើត្រូវការល្បឿនពីការហៅស្របគ្នា។** អត្ថប្រយោជន៍របស់ async គឺការហៅត្រួតគ្នា។ wrapper sync ធ្វើឱ្យវាម្តងមួយៗវិញ។ បើត្រូវការការហៅច្រើនក្នុងពេលតែមួយ សរសេរ async។

---

## សង្ខេប

- SDK **មានតែ async** — `await` អ្វីៗទាំងអស់។ គ្មានវិធី sync ឱ្យហៅ។
- រត់ពីស្គ្រីបដោយ **`asyncio.run(main())`**។ `await` ផ្ទាល់ក្នុងកម្មវិធី async ឬ Jupyter។
- ត្រូវការចំណុចប្រទាក់ដែលរង់ចាំឱ្យចប់? សង់ដោយខ្លួនឯង៖ `asyncio.run()` សម្រាប់ការងារមួយជុំ ឬ **wrapper loop ផ្ទៃខាងក្រោយអចិន្ត្រៃយ៍** (`run_coroutine_threadsafe`) ដើម្បីភ្ជាប់ម្តង ហើយធ្វើការហៅ sync ច្រើន។
- ទុក **streaming និងការងារស្របគ្នាច្រើនក្នុង async** — នោះជាអ្វីដែលគំរូនេះធ្វើបានល្អ។

## មើលផងដែរ

- [ចាប់ផ្តើម](GETTING_STARTED.md) — ដំឡើង និងការតភ្ជាប់ដំបូង។
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — ការជាវ, ការលុបចោល, ការភ្ជាប់ឡើងវិញ។
- [គម្រោងដំបូងរបស់អ្នក](Your_First_Project.md) — ស្គ្រីបពេញដែលរត់បាន។
