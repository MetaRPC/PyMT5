# အန္တရာယ် စီမံကိရိယာ (Risk Manager)

> ချက်ချင်း ရောက်လာတဲ့ အကောင့် စောင့်ကြည့်။ လက်ရှိ အခြေအနေ ကို ကြည့်ပြီး အန္တရာယ် ကန့်သတ်ချက် တစ်ခုခု ကျော်တာနဲ့ **အားလုံး ပိတ်တယ်** — ကျဆင်းမှု၊ နေ့စဉ် အရှုံး၊ margin level၊ position အရေအတွက်။

!!! warning "သရုပ်ပြ ပဲ — တကယ် အသုံးပြု အဆင့် မဟုတ်"
    ဒီ စီမံကိရိယာ က နည်းဗျူဟာ အကြံ နဲ့ အဲဒီ အကြံ ကို အကောင်အထည်ဖော်တဲ့ API ခေါ်မှု ကို ပြတယ်။ တကယ် အသုံးပြုမယ် ဆိုရင် အန္တရာယ် စီမံခန့်ခွဲမှု အပြည့်၊ အမှား ကိုင်တွယ်၊ မှတ်တမ်း ရေး၊ စောင့်ကြည့်မှု၊ စမ်းသပ်မှု အများကြီး လိုတယ်။ **demo အကောင့်** မှာ ပဲ မောင်းပါ။

→ ရင်းမြစ်: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## ဘာလုပ်လဲ

အစ balance မှတ်ပြီး **ဖွင့်ထားတဲ့ position အားလုံး** ရဲ့ လက်ရှိ အခြေအနေ ကို ချက်ချင်း ရောက်လာတဲ့ stream နဲ့ စောင့်ကြည့်တယ်။ သတ်မှတ် အဆင့် ကျော်ရင် position တိုင်း ကို တစ်ပြိုင်တည်း ပိတ်တယ်။ ကျဆင်းမှု မထိန်းနိုင်တာ၊ margin မလုံတာ၊ leverage များတာ ကနေ အကောင့် ကို ကာတယ်။ တခြား စီမံကိရိယာ တွေ လို နည်းဗျူဟာ တစ်ခု တည်း မကြည့်ဘဲ အကောင့် တစ်ခုလုံး ကို ကြည့်တယ်။

## ဘယ်လို အလုပ်လုပ်လဲ

1. demo အတွက် စမ်းသပ် position ၂ ခု ဖွင့်တယ် (BUY + SELL၊ lot `0.01`)။
2. အစ အကောင့် balance မှတ်တယ်။
3. `stream_position_profits()` နဲ့ position အားလုံး အတွက် server ဆီက အမြတ်/အရှုံး အပ်ဒိတ် ရောက်လာတယ်။
4. စက္ကန့် ၁၀ ဝန်းကျင် တစ်ကြိမ် ပြတယ် — လက်ရှိ ကျဆင်းမှု၊ နေ့စဉ် အမြတ်/အရှုံး %၊ margin level၊ ဖွင့်ထားတဲ့ position အရေအတွက်၊ စုစုပေါင်း အမြတ်/အရှုံး။
5. **အလိုအလျောက် ကာကွယ်မှု** — ကန့်သတ်ချက် တစ်ခုခု ကျော်ရင် position အားလုံး ပိတ်တယ်။
   - ကျဆင်းမှု > `max_drawdown_percent`။
   - နေ့စဉ် အရှုံး > `max_daily_loss_percent`။
   - margin level < `min_margin_level`။
   - ဖွင့်ထားတဲ့ position > `max_positions`။
6. ချိုးဖောက်မှု နဲ့ ပိတ်မှု တိုင်း ကို မှတ်တမ်း ရေးပြီး နောက်ဆုံး အန္တရာယ် အစီရင်ခံစာ ပြတယ်။ ထွက်တဲ့အခါ စမ်းသပ် position ကို ရှင်းတယ်။

## ပါရာမီတာ

ဖန်တီးတဲ့ အခါ `service` ယူတယ်။ `RiskLimits` က မထည့်လည်း ရတယ်။

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` အကွက်:

| အကွက် | အမျိုးအစား | မူလတန်ဖိုး | အဓိပ္ပာယ် |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | equity က အစ balance ကနေ ဒီ ရာခိုင်နှုန်း ကျရင် အားလုံး ပိတ်။ |
| `max_daily_loss_percent` | `float` | `5.0` | ဒီနေ့ အရှုံး ဒီ ရာခိုင်နှုန်း ကျော်ရင် အားလုံး ပိတ်။ |
| `min_margin_level` | `float` | `150.0` | margin level ဒီ အောက် ကျရင် အားလုံး ပိတ် (%)။ |
| `max_positions` | `int` | `10` | ဖွင့်ထားတဲ့ position ဒီ ထက် များရင် အားလုံး ပိတ်။ |
| `max_risk_per_trade_percent` | `float` | `2.0` | နောင် အရောင်းအဝယ် တစ်ခုချင်း အရွယ် အတွက် ချန်ထား။ |

`await start(duration_minutes=3.0)` နဲ့ စောင့်ကြည့်မှု စတယ်။ (မီနူး အချက် က module ရဲ့ `run_risk_manager_example()` ကို ခေါ်တယ်။)

## ဥပမာ အခြေအနေ

- **ကျဆင်းမှု:** အစ $10,000၊ ကန့်သတ် 10%။ equity → $8,900 (−11%) → position ၃ ခု လုံး ပိတ်။
- **နေ့စဉ် အရှုံး:** ကန့်သတ် 5% ($500)။ ဒီနေ့ −$550 (−5.5%) → အားလုံး ပိတ်။
- **margin မလုံ မဖြစ်အောင်:** margin level 140% < 150% → သုံးလို့ရတဲ့ margin ပြန်ရအောင် ပိတ်။
- **position ကန့်သတ်:** ဖွင့်ထား 12 > 10 → အားလုံး ပိတ်။

## ဘယ်လို မောင်းမလဲ

```bash
cd examples
python main.py risk          # ဒါမှမဟုတ်: riskmanager၊ ဒါမှမဟုတ် မီနူး အချက် [14]
```

## အနည်းဆုံး သုံးပုံ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits က စီမံကိရိယာ module ထဲ (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # ကန့်သတ် ပိုချောင်
        max_daily_loss_percent=3.0,  # နေ့စဉ် ကန့်သတ် ပိုတင်း
        min_margin_level=200.0,      # margin buffer ပိုမြင့်
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## သုံးတဲ့ API မက်သဒ်

- **MT5Service:** `stream_position_profits()` (အဓိက), `get_opened_orders()`, `get_account_summary()`, `close_order()` (ကျော်ရင် အစုလိုက် ပိတ်၊ `OrderCloseRequest` နဲ့)။
- **MT5Sugar:** `buy_market()` / `sell_market()` — စမ်းသပ် position ဖွင့်တဲ့ demo အကူ မှာ ပဲ သုံးတယ် (စီမံကိရိယာ ကိုယ်တိုင် က `service` ပဲ ယူတယ်)။

## မှတ်ချက်

- ဒါ က အကောင့် တစ်ခုလုံး ကာကွယ်မှု။ **ဖွင့်ထားတဲ့ position တိုင်း** ကို လုပ်တယ်၊ ကိုယ်ဖွင့်ထားတာ ပဲ မဟုတ်။ demo ထွက်ချိန် ကိုယ်ပိုင် စမ်းသပ် အရောင်းအဝယ် ရှင်းတာ က လွဲတယ်။
- အဆင့် ကို stream အပ်ဒိတ် တိုင်း စစ်တယ်။ ကျော်တာနဲ့ ချက်ချင်း နီးပါး ပိတ်တယ်။
- ကိုယ်ပိုင် မောင်းချက် ထဲ တခြား စီမံကိရိယာ နဲ့ တွဲပြီး အပို ကာကွယ်မှု ထည့်ပါ။

## နောက်ထပ် ကြည့်ရန်

- [နည်းဗျူဟာ — အဓိက အကျဉ်းချုပ်](../Strategies.Master.Overview.md)
- [trailing stop](TrailingStop.md) · [position ပမာဏ တိုး](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
