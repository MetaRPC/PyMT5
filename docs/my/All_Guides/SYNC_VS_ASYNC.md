# PyMT5 မှာ async (ကိုယ်တိုင် sync လုပ်နည်း)

> **PyMT5 က async ပဲ ရှိပါတယ်။** `MT5Account`၊ `MT5Service` နဲ့ `MT5Sugar` ပေါ်က မက်သဒ် တိုင်းက သင် `await` လုပ်ရတဲ့ coroutine ပါ — synchronous ဗားရှင်း မရှိပါ။ ဒီစာမျက်နှာက *ဘာကြောင့်လဲ* ကို ရှင်းပြပြီး၊ ပရောဂျက်က လိုအပ်ရင် async API ကို ကိုယ်တိုင် synchronous မျက်နှာစာနဲ့ အုပ်နည်း ကို ပြပါတယ်။

---

## ဘာကြောင့် async လဲ

SDK က terminal ကို **gRPC** နဲ့ စကားပြောပါတယ်။ အလုပ် အများစုက ကွန်ရက်ကို စောင့်နေတာပါ။ `asyncio` က ဒီပုံစံနဲ့ ကိုက်ပါတယ်။

- **stream က ဆက်တိုက် ပါ။** tick၊ အရောင်းအဝယ် ဖြစ်ရပ် နဲ့ position အမြတ် အပ်ဒိတ် က မရပ်တဲ့ stream အဖြစ် ရောက်လာပါတယ်။ async generator (`async for`) က thread တစ်ခုတည်းနဲ့ အဲဒီ stream ကို ကိုင်ပြီး ဖြစ်ရပ်တွေ ကြားမှာ တုံ့ပြန်နိုင်အောင် ထားပါတယ် — အပ်ဒိတ် တစ်ခုချင်းကို ပိတ်ပြီး ခေါ်ရင် ပရိုဂရမ် ရပ်သွားပါမယ်။
- **ခေါ်ဆိုမှု အများကြီး ထပ်နိုင်ပါတယ်။** symbol အများအပြားက ဈေး၊ order နဲ့ အကောင့် ဖတ်တာ ကို `asyncio.gather` နဲ့ တစ်ပြိုင်နက် ထုတ်နိုင်ပါတယ်။ အသွားအပြန် အချိန်တွေ ထပ်သွားပါတယ်။
- **ချိတ်ဆက်မှု တစ်ခုကို thread တစ်ခု မထားပါ။** event loop တစ်ခုက လုပ်ဆောင်နေတဲ့ ခေါ်ဆိုမှု ထောင်ချီ ကို thread pool မလိုဘဲ ခွဲပါတယ်။ bot ဒါမှမဟုတ် service အတွက် လိုချင်တဲ့ ပုံစံပါ။
- **သယ်ယူပို့ဆောင်မှု နဲ့ ကိုက်ပါတယ်။** SDK က `grpc.aio` (async gRPC) ပေါ်မှာ ရေးထားလို့ အပေါ်ကနေ အောက်အထိ လုပ်ဆောင်ပုံ တစ်မျိုးတည်း ရှိပါတယ်။

ဒါကြောင့် SDK က API နှစ်စုံ မပို့ဘဲ async တစ်မျိုးတည်းကို ရွေးပါတယ်။

```python
summary = await service.get_account_summary()   # ✅ await လုပ်
summary = service.get_account_summary()          # ❌ ဒါ coroutine object၊ ဒေတာ မဟုတ်
```

### ပုံမှန် script ကနေ async မောင်းခြင်း

framework မလိုပါ — ဝင်ပေါက် coroutine ကို `asyncio.run(...)` နဲ့ အုပ်ပါ။

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"balance: {summary.balance}, equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyter မှာ loop က ပြေးနေပြီးသားမို့ cell ထဲမှာ တိုက်ရိုက် `await` လုပ်ပါ။

---

## ကိုယ်တိုင် synchronous wrapper ရေးခြင်း

တစ်ခါတလေ synchronous ကုဒ် ကနေ ခေါ်ရမယ် — အဟောင်း codebase၊ sync ဝဘ် framework၊ ရိုးရှင်းတဲ့ REPL script၊ ဒါမှမဟုတ် ပိတ်ပြီး စောင့်တဲ့ API ပြရမယ့် library။ PyMT5 ကို ကိုယ်တိုင် အုပ်နိုင်ပါတယ်။ SDK က မတားပါ။

### ⚠️ ခေါ်ဆိုမှု တစ်ခုချင်း `asyncio.run()` ဘာလို့ မလုပ်သင့်လဲ

`asyncio.run()` က အကြိမ်တိုင်း **event loop အသစ်** တစ်ခု ဖွင့်ပြီး ပြီးရင် ပိတ်ပါတယ်။ SDK ရဲ့ gRPC channel က ဖန်တီးထားတဲ့ loop နဲ့ ချည်ထားလို့ `asyncio.run()` တစ်ခုအောက်မှာ ချိတ်ပြီး နောက် `asyncio.run()` တစ်ခုအောက်မှာ အဲဒီ `account` ကို ပြန်သုံးလို့ **မရပါ** — ဒုတိယ ခေါ်ဆိုမှုက loop အခြားတစ်ခုပေါ်မှာ ပြေးပြီး channel ပျက်ပါတယ်။

`asyncio.run()` က ချိတ်၊ အလုပ်လုပ်၊ ဖြုတ် ကို တစ်ခါတည်း လုပ်တဲ့ **ကိုယ်ထဲမှာ ပြည့်စုံတဲ့** coroutine တစ်ခု အတွက်ပဲ သင့်ပါတယ်။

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
    return asyncio.run(_run())   # ချိတ် + ဖတ် + ဖြုတ်၊ တစ်ခါတည်း

balance = get_balance_once()
```

### ✅ ပြန်သုံးနိုင်တဲ့ ပုံစံ: နောက်ခံ thread ထဲက မပျက်တဲ့ loop

တစ်ခါ ချိတ်ပြီး **အကြိမ်များစွာ** synchronous ခေါ်ဆိုချင်ရင် daemon thread ထဲမှာ event loop တစ်ခုတည်း မောင်းပြီး coroutine တွေကို `run_coroutine_threadsafe` နဲ့ ပို့ပါ။ ချိတ်ဆက်မှု အပါအဝင် အားလုံး အဲဒီ loop တစ်ခုပေါ်မှာ ပြေးလို့ channel မှန်နေပါတယ်။

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """နောက်ခံ loop တစ်ခု နဲ့ sync ကုဒ် ကနေ async PyMT5 API ကို မောင်းတယ်။"""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """coroutine ကို နောက်ခံ loop ဆီ ပို့ပြီး ရလဒ် ထွက်တဲ့အထိ စောင့်တယ်။"""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- သုံးပုံ: အပြင်က sync ပုံ၊ SDK က အောက်မှာ async ရှိနေ ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # နောက်ခံ loop ပေါ် ချိတ်
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # ပိတ်စောင့်တဲ့ ခေါ်မှု
print(f"balance: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # နောက်ထပ် ပိတ်စောင့်တဲ့ ခေါ်မှု
print(f"ဖွင့်ပြီး #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

`mt5.run(...)` တစ်ခုစီက coroutine ပြီးသည်အထိ ပိတ်စောင့်ပြီး တန်ဖိုး ပြန်ပေးပါတယ် (ဒါမှမဟုတ် ခြွင်းချက် ကို ပြန်ပစ်ပါတယ်)။ ကျန်တဲ့ ကုဒ်က သာမန် synchronous ဖြစ်နိုင်ပါတယ်။

### ဘယ်အချိန် တန်သလဲ — ဘယ်အချိန် မတန်သလဲ

- **တန်ပါတယ်:** တစ်ခါတည်း script၊ synchronous အက်ပ် ထဲက ကော်ကပ် ကုဒ်၊ ဒါမှမဟုတ် `asyncio` မသုံးတဲ့ လုပ်ဖော်ကိုင်ဖက် ကို ပိတ်ပြီး စောင့်တဲ့ helper အသေး ပေးချင်ရင်။
- **stream အတွက် ကျော်ပါ။** stream က `async for` generator ပါ။ sync မျက်နှာစာ ထဲ ထိုးထည့်ရင် ဖြစ်ရပ်တိုင်းမှာ ခေါ်သူ ပိတ်သွားပြီး ရည်ရွယ်ချက် ပျက်ပါတယ်။ stream ကို async ကုဒ် ထဲမှာ သုံးပါ။
- **မြန်နှုန်း အရေးကြီးတဲ့ တစ်ပြိုင်နက် အလုပ် အတွက် ကျော်ပါ။** async ရဲ့ အကျိုးက ခေါ်ဆိုမှုတွေ ထပ်ခြင်းပါ။ sync wrapper က ပြန်ပြီး တစ်ခုချင်း စီပါတယ်။ စီးဆင်းမှု လိုရင် async ရေးပါ။

---

## အနှစ်ချုပ်

- SDK က **async ပဲ** — အားလုံး `await` လုပ်ပါ။ ခေါ်စရာ sync မက်သဒ် မရှိပါ။
- script ကနေ **`asyncio.run(main())`** နဲ့ မောင်းပါ။ async အက်ပ် ဒါမှမဟုတ် Jupyter ထဲမှာ တိုက်ရိုက် `await` လုပ်ပါ။
- ပိတ်ပြီး စောင့်တဲ့ မျက်နှာစာ လိုရင် ကိုယ်တိုင် ရေးပါ။ ကိုယ်ထဲမှာ ပြည့်စုံတဲ့ ခေါ်ဆိုမှု တစ်ခု အတွက် `asyncio.run()`၊ ဒါမှမဟုတ် တစ်ခါ ချိတ်ပြီး sync ခေါ်ဆိုမှု အများကြီး လုပ်ဖို့ **နောက်ခံ loop wrapper** (`run_coroutine_threadsafe`)။
- **stream နဲ့ တစ်ပြိုင်နက် အလုပ် အများကြီး ကို async ထဲမှာ ထားပါ** — ဒီ ပုံစံက အဲဒီအတွက်ပါ။

## နောက်ထပ် ကြည့်ရန်

- [စတင်အသုံးပြုခြင်း](GETTING_STARTED.md) — တပ်ဆင်ပြီး ပထမဆုံး ချိတ်ဆက်မှု။
- [gRPC stream](GRPC_STREAM_MANAGEMENT.md) — subscribe၊ ပယ်ဖျက်ခြင်း၊ ပြန်ချိတ်ဆက်ခြင်း။
- [ပထမဆုံး ပရောဂျက်](Your_First_Project.md) — မောင်းလို့ရတဲ့ script အပြည့်။
