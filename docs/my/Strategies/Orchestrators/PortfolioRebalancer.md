# အစု အချိုး ပြန်ညှိ စီမံကိရိယာ (Portfolio Rebalancer)

> symbol အများ အစု ကို ပစ်မှတ် အလေးချိန် မှာ ထိန်းတယ်။ အကောင့် equity ကနေ position အရွယ် တွက်၊ symbol တစ်ခုချင်း အချိုး ကို ကြည့်၊ အဆင့် ကျော်အောင် ရွေ့ရင် ပစ်မှတ် ဆီ ပြန်ရောက်အောင် အရောင်းအဝယ် လုပ်တယ်။

!!! warning "သရုပ်ပြ ပဲ — တကယ် အသုံးပြု အဆင့် မဟုတ်"
    ဒီ စီမံကိရိယာ က နည်းဗျူဟာ အကြံ နဲ့ အဲဒီ အကြံ ကို အကောင်အထည်ဖော်တဲ့ API ခေါ်မှု ကို ပြတယ်။ တကယ် အသုံးပြုမယ် ဆိုရင် position အရွယ်အစား မှန်၊ slippage ထိန်း၊ မှတ်တမ်း ရေး၊ စောင့်ကြည့်မှု၊ စမ်းသပ်မှု အများကြီး လိုတယ်။ **demo အကောင့်** မှာ ပဲ မောင်းပါ။

→ ရင်းမြစ်: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## ဘာလုပ်လဲ

symbol အများ မှာ ပစ်မှတ် ခွဲဝေမှု ကို ထိန်းတယ် (ဥပမာ EURUSD 40% / GBPUSD 30% / USDJPY 30%)။ လက်ရှိ equity ကနေ ပစ်မှတ် တစ်ခုချင်း အတွက် ပမာဏ မှန် ကို တွက်ပြီး position ဖွင့်တယ်။ ပြီးရင် symbol တစ်ခုချင်း ရဲ့ equity အချိုး ကို စောင့်ကြည့်တယ်။ symbol တစ်ခု က `rebalance_threshold` ကျော်အောင် ရွေ့ရင် ပစ်မှတ် ပြန်ရောက်အောင် အရောင်းအဝယ် လုပ်တယ်။

## ဘယ်လို အလုပ်လုပ်လဲ

1. အကောင့် equity ဖတ်ပြီး ပစ်မှတ် ရာခိုင်နှုန်း ကနေ symbol တစ်ခုချင်း ပမာဏ တွက်တယ်။
   *(ဥပမာ equity $9,600 → EURUSD 40% ≈ lot 0.64၊ GBPUSD 30% ≈ lot 0.48)*
2. အစု position တွေ ဖွင့်တယ် (ပစ်မှတ် တစ်ခု ကို တစ်ခု)။
3. `stream_position_profits()` နဲ့ server ဆီက အမြတ်/အရှုံး အပ်ဒိတ် ရောက်လာပြီး symbol တစ်ခုချင်း ရဲ့ လက်ရှိ အချိုး ကို ပြန်တွက်တယ်။
4. symbol တစ်ခုခု ရဲ့ သွေဖည်မှု က `rebalance_threshold` ကျော်ရင် ပြန်ညှိတယ် — အချိုး ပိုနေတဲ့ symbol ကို လျှော့၊ နည်းနေတဲ့ symbol ကို တိုး။
5. `duration_minutes` ကြာ မောင်းပြီး ထွက်တဲ့အခါ အစု position အားလုံး ပိတ်တယ်။

## ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | မူလတန်ဖိုး | အဓိပ္ပာယ် |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | stream နဲ့ ဈေး။ |
| `sugar` | `MT5Sugar` | — | အကောင့် အချက်၊ position၊ symbol အချက်၊ ဖွင့်/ပိတ်။ |
| `targets` | `list[PortfolioTarget]` | — | ပစ်မှတ် ခွဲဝေမှု (အောက် မှာ)။ |
| `rebalance_threshold` | `float` | `5.0` | ပြန်ညှိဖို့ လိုတဲ့ အနည်းဆုံး သွေဖည် ရာခိုင်နှုန်း။ |
| `check_interval_ms` | `int` | `5000` | ခွဲဝေမှု ကို ဘယ်လောက်ကြာ တစ်ကြိမ် ပြန်စစ်မလဲ (ms)။ |
| `dry_run` | `bool` | `False` | ပြန်ညှိ ကို မှတ်တမ်း ရေးပြီး မလုပ်ဘူး။ |

`PortfolioTarget` အကွက် — `symbol: str`၊ `target_percent: float` (0–100)၊ `direction: str` (`"BUY"` သို့မဟုတ် `"SELL"`)။

`await start(duration_minutes=3.0, cancellation_event=None)` နဲ့ စတင် လည်ပတ်တယ်။

## ဥပမာ အခြေအနေ

ပစ်မှတ် EURUSD 40% / GBPUSD 30% / USDJPY 30%။ ဈေး ရွေ့ပြီးနောက် EURUSD က 50% (+10%)၊ GBPUSD နဲ့ USDJPY က 25% စီ (−5%)။ ပြန်ညှိ → EURUSD လျှော့၊ GBPUSD နဲ့ USDJPY တိုး → 40/30/30 ပြန်ရောက်။

## ဘယ်လို မောင်းမလဲ

```bash
cd examples
python main.py rebalancer    # ဒါမှမဟုတ်: portfolio၊ ဒါမှမဟုတ် မီနူး အချက် [15]
```

## အနည်းဆုံး သုံးပုံ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget က စီမံကိရိယာ module ထဲ (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## သုံးတဲ့ API မက်သဒ်

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (position ပိတ်၊ `OrderCloseRequest` နဲ့)။
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`။

## မှတ်ချက်

- ပမာဏ ကို equity နဲ့ ပစ်မှတ် ရာခိုင်နှုန်း ကနေ တွက်လို့ demo position က အတော် ကြီးနိုင်တယ် (တစ်ခု လျှင် lot 0.5–1.0 ဝန်းကျင်)။ လုံခြုံရေး ကန့်သတ် lot 5.0 ရှိတယ်။
- demo က **DEMO နဲ့ ကိုက်တယ်**။ margin ခန့်မှန်း ရိုးရိုး (lot တစ်ခု လျှင် ≈ $6,000) သုံးပြီး `order_check()` / `order_calc_margin()` ကို မခေါ်ဘူး။
- မောင်းပြီးရင် အစု position အားလုံး ကို အလိုအလျောက် ပိတ်တယ်။

## နောက်ထပ် ကြည့်ရန်

- [နည်းဗျူဟာ — အဓိက အကျဉ်းချုပ်](../Strategies.Master.Overview.md)
- [grid အရောင်းအဝယ်](GridTrader.md) · [အန္တရာယ် စီမံ](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
