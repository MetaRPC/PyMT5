# grid အရောင်းအဝယ် စီမံကိရိယာ (Grid Trader)

> လက်ရှိ ဈေး ပတ်လည် မှာ ပုံသေ ဈေး အဆင့် နဲ့ စောင့်နေတဲ့ `BUY_STOP` / `SELL_STOP` order တွေ တင်တယ်။ order အလုပ်လုပ်ပြီး ပိတ်တဲ့အခါ အဲဒီ အဆင့် မှာ order အသစ် ပြန်တင်တယ်။ မောင်းချိန် တစ်ခုလုံး grid မပျက်အောင် ထိန်းတယ်။

!!! warning "သရုပ်ပြ ပဲ — တကယ် အသုံးပြု အဆင့် မဟုတ်"
    ဒီ စီမံကိရိယာ က နည်းဗျူဟာ အကြံ နဲ့ အဲဒီ အကြံ ကို အကောင်အထည်ဖော်တဲ့ API ခေါ်မှု ကို ပြတယ်။ တကယ် အသုံးပြုမယ် ဆိုရင် position အရွယ်အစား မှန်၊ slippage ထိန်း၊ မှတ်တမ်း ရေး၊ စောင့်ကြည့်မှု၊ စမ်းသပ်မှု အများကြီး လိုတယ်။ **demo အကောင့်** မှာ ပဲ မောင်းပါ။

→ ရင်းမြစ်: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## ဘာလုပ်လဲ

အလယ် ဈေး အပေါ် အောက် မှာ ပုံသေ pip အဆင့် နဲ့ စောင့်နေတဲ့ order grid တင်တယ်။ order တိုင်း မှာ နောက် အဆင့် ကို TP ထားတယ်။ အလုပ်လုပ်ပြီး TP မှာ ပိတ်သွားရင် အဲဒီ အဆင့် မှာ order အသစ် ပြန်တင်တယ်။ grid ဆက်အလုပ်လုပ်တယ်။ ဘေးတိုက်၊ အတက်အကျ ဈေးကွက် အတွက် သင့်တယ်။

## ဘယ်လို အလုပ်လုပ်လဲ

1. လက်ရှိ ဈေး ဖတ်ပြီး ပတ်လည် grid အဆင့် တွေ တွက်တယ် (အလယ်)။
2. စောင့်နေတဲ့ order တင်တယ် — နှစ်ဖက် grid အတွက် အပေါ် `BUY_STOP`၊ အောက် `SELL_STOP`။
3. `stream_opened_tickets()` နဲ့ order/position ticket ကို အချိန်ပိုင်း စစ်တယ်။
4. အဆင့် တစ်ခု ရဲ့ order အလုပ်လုပ်ပြီး TP နဲ့ ပိတ်ရင် အဲဒီ အဆင့် မှာ order အသစ် တင်တယ်။
5. `duration_minutes` ကြာ grid ပုံစံ ကို ထိန်းတယ်။ ရပ်တဲ့အခါ စောင့်နေတဲ့ order အားလုံး ပယ်တယ်။

### ပုံစံ နှစ်ခု

- **နှစ်ဖက်** (`HEDGING`): အပေါ် `BUY_STOP` + အောက် `SELL_STOP`။ ဘယ်ဘက် အတက်အကျ ဖြစ်ဖြစ် အမြတ် ရနိုင်တယ်။
- **တစ်ဖက်** (`DIRECTIONAL`): `BUY_STOP` ပဲ သို့မဟုတ် `SELL_STOP` ပဲ။ ရှင်းတဲ့ လမ်းကြောင်း လိုက်တယ်။ လှုပ်ရှားမှု နည်းတယ်။

## ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | မူလတန်ဖိုး | အဓိပ္ပာယ် |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | order တင်၊ ticket stream၊ ဈေး။ |
| `sugar` | `MT5Sugar` | — | point နဲ့ ဂဏန်း အရေအတွက် အတွက် `get_symbol_info()`။ |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` သို့မဟုတ် `DIRECTIONAL`။ |
| `grid_step_pips` | `float` | `20.0` | အဆင့် ကြား အကွာ။ |
| `levels_above` | `int` | `3` | အလယ် အပေါ် အဆင့် အရေအတွက်။ |
| `levels_below` | `int` | `3` | အလယ် အောက် အဆင့် အရေအတွက်။ |
| `volume_per_level` | `float` | `0.01` | order တစ်ခုချင်း ပမာဏ။ |
| `take_profit_pips` | `float \| None` | `None` | TP အကွာ (`None` ဆိုရင် `grid_step_pips` သုံး)။ |
| `update_interval_ms` | `int` | `1000` | အချိန်ပိုင်း စစ် ကြားအချိန် (ms)။ |
| `dry_run` | `bool` | `False` | တကယ့် order မတင်ဘဲ စမ်းတယ်။ |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` နဲ့ စတင် လည်ပတ်တယ်။

## ဥပမာ grid

EURUSD၊ အလယ် 1.2000၊ အဆင့် pip 20၊ အပေါ် ၃ / အောက် ၃ (နှစ်ဖက်)။

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020 က BUY အလုပ်လုပ်ပြီး TP (1.2040) မှာ ပိတ်ရင် 1.2020 မှာ `BUY_STOP` အသစ် တင်တယ်။

## ဘယ်လို မောင်းမလဲ

```bash
cd examples
python main.py grid          # ဒါမှမဟုတ်: gridtrading၊ ဒါမှမဟုတ် မီနူး အချက် [13]
```

## အနည်းဆုံး သုံးပုံ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType က စီမံကိရိယာ module ထဲ (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## သုံးတဲ့ API မက်သဒ်

- **MT5Service:** `stream_opened_tickets()` (အဓိက၊ အချိန်ပိုင်း စစ်), `place_order()`, `close_order()`, `get_symbol_tick()`။
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`။

## မှတ်ချက်

- **ဘေးတိုက်** ဈေးကွက် မှာ အကောင်းဆုံး။ တစ်ဖက်တည်း လမ်းကြောင်း ပြင်းရင် မှားတဲ့ ဘက် က စောင့်နေတဲ့ order တွေ ဆက်အလုပ်လုပ်မယ်။ အဲဒီအခါ `DIRECTIONAL` သုံးပါ။
- `OrderSendRequest` နဲ့ `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` သုံးတယ်။ စောင့်နေတဲ့ order ကို `close_order()` နဲ့ ပယ်တယ်။
- ticket ခြေရာ က **အချိန်ပိုင်း စစ်ချက်** (`stream_opened_tickets()`)။ ဖြစ်ရပ် အခြေခံ `stream_trade_updates()` မဟုတ်။
- ချောမွေ့စွာ ရပ်တဲ့အခါ grid တင်ထားတဲ့ စောင့်နေတဲ့ order တိုင်း ကို ပယ်တယ်။

## နောက်ထပ် ကြည့်ရန်

- [နည်းဗျူဟာ — အဓိက အကျဉ်းချုပ်](../Strategies.Master.Overview.md)
- [trailing stop](TrailingStop.md) · [အစု အချိုး ပြန်ညှိ](PortfolioRebalancer.md)
- [gRPC stream](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
