# trailing stop စီမံကိရိယာ (Trailing Stop)

> စမ်းသပ် position ဖွင့်၊ ချက်ချင်း ရောက်လာတဲ့ အခြေအနေ နဲ့ ကြည့်၊ အမြတ် ထိန်းဖို့ SL ကို ဈေး နား ရွှေ့တယ်။ ရပ်နေတဲ့ position နဲ့ အရှုံး position ကို ဖြတ်တယ်။

!!! warning "သရုပ်ပြ ပဲ — တကယ် အသုံးပြု အဆင့် မဟုတ်"
    ဒီ စီမံကိရိယာ က နည်းဗျူဟာ အကြံ နဲ့ အဲဒီ အကြံ ကို အကောင်အထည်ဖော်တဲ့ API ခေါ်မှု ကို ပြတယ်။ တကယ် အသုံးပြုမယ် ဆိုရင် position အရွယ်အစား မှန်၊ slippage ထိန်း၊ မှတ်တမ်း ရေး၊ စောင့်ကြည့်မှု၊ စမ်းသပ်မှု အများကြီး လိုတယ်။ **demo အကောင့်** မှာ ပဲ မောင်းပါ။

→ ရင်းမြစ်: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## ဘာလုပ်လဲ

အမြတ် ရနေတဲ့ position နောက် မှာ ကာကွယ် SL ကို လိုက်ထားတယ်။ ဈေး ပြန်ဆုတ်ရင် အမြတ် အားလုံး ပြန်မပျောက်ဘဲ အများစု ကျန်တယ်။ လုံခြုံရေး ထွက်ပေါက် နှစ်ခု လည်း ရှိတယ် — အရှုံး ကန့်သတ်ချက် ပြတ်၊ နဲ့ အချိန်မီ အလုပ်မဖြစ်ရင် timeout။

**ကိုယ်ဖွင့်ထားတဲ့ position ပဲ** စီမံတယ် (ticket နဲ့ မှတ်တယ်)။ အကောင့် ထဲက ကျန်တာ ကို မထိဘူး။

## ဘယ်လို အလုပ်လုပ်လဲ

1. စမ်းသပ် position ၂ ခု ကို အလိုအလျောက် ဖွင့်တယ် (BUY + SELL၊ တစ်ခု လျှင် lot `0.01`)။
2. `stream_position_profits()` နဲ့ တစ်စက္ကန့် တစ်ကြိမ် server ဆီက အမြတ်/အရှုံး အပ်ဒိတ် ရောက်လာတယ်။
3. **အလိုအလျောက် ပိတ် စစ်ချက်** (အပ်ဒိတ် တိုင်း):
   - အရှုံး က `max_loss_pips` ကျော်ရင် → ချက်ချင်း ပိတ်။
   - `max_wait_minutes` အတွင်း အမြတ် က `activation_profit_pips` မရောက်ရင် → ပိတ်။
4. **လိုက်ပါ စတင်** (အမြတ် ≥ `activation_profit_pips`):
   - SL က ဈေး နောက် `trail_distance_pips` အကွာ မှာ လိုက်တယ်။
   - SL က အဆင်ပြေတဲ့ ဘက် ကို ပဲ ရွှေ့တယ်။ အန္တရာယ် ဘက် ကို ပြန်မရွှေ့ဘူး။
5. စက္ကန့် ၃၀ တစ်ကြိမ် ကျန်ချိန် ပါတဲ့ အခြေအနေ အသေးစိတ် ပြတယ်။
6. `duration_minutes` ကြာ မောင်းပြီး စုစုပေါင်း အမြတ်/အရှုံး အကျဉ်း ပြတယ်။

## ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | မူလတန်ဖိုး | အဓိပ္ပာယ် |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | stream၊ ဈေး၊ `modify_order` အတွက် အမျိုးအစား သတ်မှတ်ထားတဲ့ မျက်နှာပြင်။ |
| `sugar` | `MT5Sugar` | — | အမြင့် အကူ (`buy_market`, `close_position`, `get_symbol_info`)။ |
| `trail_distance_pips` | `float` | `20.0` | လိုက်ပါ စပြီးရင် ဈေး နဲ့ SL ကြား ထားတဲ့ အကွာ။ |
| `activation_profit_pips` | `float` | `30.0` | လိုက်ပါ မဖွင့်ခင် လိုတဲ့ အနည်းဆုံး အမြတ်။ |
| `update_interval_ms` | `int` | `1000` | position stream က အပ်ဒိတ် ဘယ်လောက်ကြာ တစ်ကြိမ် ရောက်လာလဲ (ms)။ |
| `symbols` | `list \| None` | `None` | ဒီ symbol တွေ ပဲ (`None` = အားလုံး)။ |
| `dry_run` | `bool` | `False` | order မပြင်ဘဲ ရည်ရွယ်တဲ့ လုပ်ဆောင်ချက် ကို မှတ်တမ်း ရေးတယ်။ |
| `max_wait_minutes` | `float` | `2.0` | ဒီ အချိန် အတွင်း လိုက်ပါ မစရင် အလိုအလျောက် ပိတ်။ |
| `max_loss_pips` | `float` | `50.0` | အရှုံး ဒီ ပမာဏ ကျော်ရင် အလိုအလျောက် ပိတ်။ |
| `managed_tickets` | `list \| None` | `None` | ဒီ ticket တွေ ပဲ စီမံ (`None` = position တိုင်း)။ |

`await start(duration_minutes=3.0, cancellation_event=None)` နဲ့ စတင် လည်ပတ်တယ်။

## ဥပမာ အခြေအနေ

EURUSD ကို 1.2000 မှာ BUY — လိုက်အကွာ pip 20၊ စတင် အမြတ် pip 30၊ အရှုံး အများဆုံး pip 50၊ စောင့်ချိန် အများဆုံး ၂ မိနစ်။

- **အမြတ်:** ဈေး → 1.2040 (+40p) မှာ လိုက်ပါ စတယ်၊ SL ကို 1.2020 ထားတယ်။ ဈေး → 1.2060 (+60p)၊ SL → 1.2040။ ဈေး 1.2038 ဆီ ပြန်ဆုတ် → SL 1.2040 အလုပ်လုပ် = **pip +40 ထိန်းထား**။
- **မစတင်:** ဈေး က ၂ မိနစ် pip ±10 အတွင်း အတက်အကျ (+30p မရောက်) → ရှုံးမြတ် မကွာ ဝန်းကျင် မှာ အလိုအလျောက် ပိတ်။
- **အရှုံး ကြီး:** ဈေး 1.1950 ဆီ ကျ (−50p) → အရှုံး ကန့်သတ်ချက် မှာ အလိုအလျောက် ပိတ်။

## ဘယ်လို မောင်းမလဲ

```bash
cd examples
python main.py trailing      # ဒါမှမဟုတ်: trailingstop၊ ဒါမှမဟုတ် မီနူး အချက် [11]
```

## အနည်းဆုံး သုံးပုံ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## သုံးတဲ့ API မက်သဒ်

- **MT5Service:** `stream_position_profits()` (အဓိက), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`။
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`။

## မှတ်ချက်

- SL ကို **အဆင်ပြေတဲ့ ဘက် ကို ပဲ** ရွှေ့တယ်။ အမြတ် ကို ထိန်းတယ်၊ အန္တရာယ် ကို မချဲ့ဘူး။
- pip အရွယ် ကို symbol အလိုက် တွက်တယ်။ ဂဏန်း ၃/၅ လုံး symbol မှာ pip ၁ = point ၁၀။
- stream (၁ စက္ကန့်) က နောက်ကျမှု နည်းတယ်။ `Ctrl+C` က ပယ်ဖျက် event နဲ့ ချောမွေ့စွာ ရပ်တယ်။
- `dry_run=True` က ရည်ရွယ်တဲ့ ပြင်/ပိတ် တိုင်း ကို မှတ်တမ်း ရေးပြီး အကောင့် ကို မထိဘူး။ လုပ်ပုံ ကို အန္တရာယ် နည်းအောင် ကြည့်ဖို့ သုံးပါ။

## နောက်ထပ် ကြည့်ရန်

- [နည်းဗျူဟာ — အဓိက အကျဉ်းချုပ်](../Strategies.Master.Overview.md)
- [position ပမာဏ တိုး](PositionScaler.md) · [အန္တရာယ် စီမံ](RiskManager.md)
- [gRPC stream](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
