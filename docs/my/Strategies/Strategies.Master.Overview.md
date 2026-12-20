# နည်းဗျူဟာ — အဓိက အကျဉ်းချုပ်

> ဘယ် စီမံကိရိယာ တွေ PyMT5 SDK နဲ့ လာလဲ၊ ဘယ်လို ရွေးမလဲ၊ ဘယ်လို မောင်းမလဲ၊ နည်းဗျူဟာ စာမျက်နှာ တိုင်း ဆီ လင့်ခ် — မြန်မြန် ရှာဖို့ စာမျက်နှာ တစ်ခု။

---

!!! warning "ပညာရေး နဲ့ သရုပ်ပြ အတွက် ပဲ"
    ဒီ ထဲက စီမံကိရိယာ တိုင်း က PyMT5 API ကို ပြတဲ့ **သရုပ်ပြ ဥပမာ** ဖြစ်ပြီး၊ ကိုယ်ပိုင် နည်းဗျူဟာ ရေးဖို့ ပုံစံ အဖြစ် သုံးလို့ရတယ်။ တကယ် အသုံးပြု အဆင့် အရောင်းအဝယ် စနစ် **မဟုတ်**။ ဈေးကွက် သုံးသပ်မှု က ရိုးရိုး၊ အန္တရာယ် ထိန်းချုပ်မှု က နည်း၊ အကောင်အထည်ဖော် ပုံ က အခြေခံ — slippage မကိုင်၊ ဆိုးတဲ့ အခြေအနေ မစစ်။

    **demo အကောင့် နဲ့ ပဲ သုံးပါ။** တကယ် အရောင်းအဝယ် မလုပ်ခင် စာကြောင်း တိုင်း နားလည်ပါ၊ အတိတ် ဒေတာ နဲ့ စမ်းသပ်ပါ၊ demo မှာ အချိန်ကြာကြာ ရှေ့ဆက် စမ်းသပ်ပါ၊ တကယ့် အန္တရာယ် စီမံခန့်ခွဲမှု ထည့်ပါ၊ စောင့်ကြည့်မှု နဲ့ သတိပေးမှု ထည့်ပါ။ အရောင်းအဝယ် မှာ အရှုံး ကြီးနိုင်တယ်။ ဆုံးဖြတ်ချက် က သင့် တာဝန် ပါ။

---

## စီမံကိရိယာ

ငါးခု လုံး [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) ထဲ ရှိပြီး အပြန်အလှန် မီနူး (`examples/main.py`) ကနေ မောင်းတယ်။

| # | နည်းဗျူဟာ | ဘာလုပ်လဲ | ဘယ်အခါ သင့်တော် | မောင်း |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | အမြတ် ရနေတဲ့ အရောင်းအဝယ် နောက်က SL ကို လိုက်ရွှေ့တယ်။ ရပ်နေတဲ့ အရောင်းအဝယ် နဲ့ အရှုံး အရောင်းအဝယ် ကို အလိုအလျောက် ပိတ်တယ်။ | အမြတ် ကို အန္တရာယ် နည်းအောင် ဆက်ထား | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | အဆင့် တွေ မှာ ပမာဏ ထပ်တိုးတယ် — အမြတ် ဘက် ထပ်တိုး သို့မဟုတ် အရှုံး ပျမ်းမျှ — စုစုပေါင်း ပမာဏ ကန့်သတ်ချက် အောက် မှာ။ | လှုပ်ရှားမှု ထဲ အဆင့်ဆင့် ဝင် | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | စောင့်နေတဲ့ order grid။ order ပြည့်သွားရင် အဆင့် ကို order အသစ် ပြန်တင်တယ်။ | ဘေးတိုက် / အတက်အကျ ဈေးကွက် | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | အကောင့် တစ်ခုလုံး ကို စောင့်တယ်။ ကန့်သတ်ချက် ကျော်ရင် အားလုံး ပိတ်တယ်။ | အကောင့် ကာကွယ် | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | symbol အများ အချိုး ကို ပစ်မှတ် အလေးချိန် မှာ ထိန်းတယ်။ | symbol အများ အစု | `python main.py rebalancer` |

## ရည်ရွယ်ချက် နဲ့ ရွေး

- **ဖွင့်ထားတဲ့ အမြတ် position ကို ကာပါ** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **position ကို အဆင့်ဆင့် ကြီးအောင် တိုးပါ** → [Position Scaler](Orchestrators/PositionScaler.md)
- **ဘေးတိုက် အကွာအဝေး ကို အလိုအလျောက် အရောင်းအဝယ် လုပ်ပါ** → [Grid Trader](Orchestrators/GridTrader.md)
- **အကောင့် အဆင့် အန္တရာယ် ကန့်သတ်ချက် ထားပါ** → [Risk Manager](Orchestrators/RiskManager.md)
- **symbol အများ ကို ပုံသေ အလေးချိန် နဲ့ ကိုင်ပါ** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## စီမံကိရိယာ က SDK ထဲ ဘယ်နေရာ

စီမံကိရိယာ တွေ က အလွှာ သုံးခု API အပေါ် မှာ ရှိတယ် — `MT5Sugar` (အမြင့်)၊ `MT5Service` (ကြားခံ အလွှာ)၊ `MT5Account` (အနိမ့်အဆင့်)။ ရိုးရိုး Python class တွေ ဖြစ်ပြီး `MT5Service` နဲ့ `MT5Sugar` ကို မောင်းတယ်။

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, streams position P&L, decides, trades
        ▼
MT5Sugar      high-level helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

စီမံကိရိယာ တိုင်း က **async** ပါ။ position ကို stream မက်သဒ် နဲ့ စောင့်ကြည့်တယ် (အများအားဖြင့် `stream_position_profits()`)။ server ဆီက အမြတ်/အရှုံး အပ်ဒိတ် ရောက်လာတယ်။ `Ctrl+C` မှာ ပယ်ဖျက် event နဲ့ ချောမွေ့စွာ ရပ်တယ်။ stream ပုံစံ အတွက် [gRPC stream](../All_Guides/GRPC_STREAM_MANAGEMENT.md) ကြည့်ပါ။

## ပုံမှန် မောင်းပုံ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) ချိတ်ဆက်
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) ပြင်ဆင်ပြီး စီမံကိရိယာ မောင်း
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) ချိတ်ဆက်မှု ဖြုတ်
    await account.disconnect()

asyncio.run(main())
```

အမြန်ဆုံး စမ်းဖို့ မီနူး သုံးပါ။

```bash
cd examples
python main.py              # အပြန်အလှန် မီနူး
python main.py trailing     # ဒါမှမဟုတ် တစ်ခု တိုက်ရိုက် မောင်း: trailing / scaler / grid / risk / rebalancer
```

## တူညီတဲ့ လုပ်ပုံ

- **demo အတွက် အန္တရာယ် နည်း:** demo တိုင်း က ကိုယ်ပိုင် စမ်းသပ် position အသေး ဖွင့်ပြီး ထွက်တဲ့အခါ **အဲဒီ တွေ ပဲ** ပိတ်တယ်။
- **pip နဲ့ point:** pip အရွယ် ကို symbol အလိုက် တွက်တယ် (ဂဏန်း ၃/၅ လုံး symbol မှာ pip ၁ = point ၁၀)။
- **စမ်း မောင်း:** စီမံကိရိယာ အများစု က `dry_run=True` လက်ခံတယ်။ ရည်ရွယ်တဲ့ အရောင်းအဝယ် ကို မှတ်တမ်း ရေးပြီး အကောင့် ကို မထိဘူး။
- **ချောမွေ့စွာ ရပ်:** `Ctrl+C` က stream ကို ပယ်ဖျက်ပြီး စောင့်နေတဲ့ order နဲ့ position ကို ရှင်းတယ်။

---

## ဆက်စပ် စာရွက်စာတမ်း

- [MT5Account — အဓိက အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md) — အနိမ့်အဆင့် gRPC API။
- [MT5Service](../MT5Service/MT5Service.Overview.md) — အမျိုးအစား သတ်မှတ်ထားတဲ့ အလယ်အဆင့် မက်သဒ်။
- [MT5Sugar — အဓိက အကျဉ်းချုပ်](../MT5Sugar/MT5Sugar.Master.Overview.md) — အမြင့် အကူ မက်သဒ်။
- [gRPC stream](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — စာရင်းသွင်းမှု နဲ့ ပယ်ဖျက်မှု။
- [Sync နဲ့ Async](../All_Guides/SYNC_VS_ASYNC.md) — async ပုံစံ။
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — ကိုယ်ပိုင် နည်းဗျူဟာ ရေးပါ။

## အမြန် သွားရန်

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
