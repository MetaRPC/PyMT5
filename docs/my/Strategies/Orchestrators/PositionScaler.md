# position ပမာဏ တိုး စီမံကိရိယာ (Position Scaler)

> ရှိပြီးသား position ကို သတ်မှတ် ဈေး အဆင့် တွေ မှာ ပမာဏ ထပ်တိုးတယ် — အမြတ် ရနေတာ ကို ထပ်တိုး၊ သို့မဟုတ် အရှုံး ဖြစ်နေတာ ကို ပျမ်းမျှ — စုစုပေါင်း ပမာဏ ကန့်သတ်ချက် ကို မကျော်ဘူး။

!!! warning "သရုပ်ပြ ပဲ — တကယ် အသုံးပြု အဆင့် မဟုတ်"
    ဒီ စီမံကိရိယာ က နည်းဗျူဟာ အကြံ နဲ့ အဲဒီ အကြံ ကို အကောင်အထည်ဖော်တဲ့ API ခေါ်မှု ကို ပြတယ်။ တကယ် အသုံးပြုမယ် ဆိုရင် position အရွယ်အစား မှန်၊ slippage ထိန်း၊ မှတ်တမ်း ရေး၊ စောင့်ကြည့်မှု၊ စမ်းသပ်မှု အများကြီး လိုတယ်။ **demo အကောင့်** မှာ ပဲ မောင်းပါ။

→ ရင်းမြစ်: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## ဘာလုပ်လဲ

အခြေ position တစ်ခု ကို အဆင့်ဆင့် တိုးတယ်။ ဈေး က သတ်မှတ် အဆင့် ကို ရောက်တိုင်း ပမာဏ တစ်စိတ် ထပ်တိုးပြီး အဲဒီ အဆင့် အလုပ်လုပ်ပြီးကြောင်း မှတ်တယ်။ အဆင့် တစ်ခု ကို နှစ်ခါ မတိုးဘူး။ စုစုပေါင်း ပမာဏ ကို `max_total_volume` အောက် အမြဲ ချုပ်တယ်။

## ဘယ်လို အလုပ်လုပ်လဲ

1. အခြေ position ရွေးတယ် (မပေးရင် စမ်းသပ် position ဖွင့်တယ်)။ `stream_position_profits()` နဲ့ server ဆီက အမြတ်/အရှုံး အပ်ဒိတ် ရောက်လာတယ်။
2. အပ်ဒိတ် တိုင်း မှာ အမြတ်/အရှုံး ကို pip နဲ့ တိုင်းပြီး `scale_levels_pips` နဲ့ ယှဉ်တယ်။
3. အဆင့် ရောက်ရင် အခြေ ပမာဏ ရဲ့ `scale_volume_percent` ကို ထပ်တိုးတယ်။ ပေါင်းပြီး ပမာဏ က `max_total_volume` အောက် မှာ ရှိပြီး margin လုံလောက်မှ။
4. အဆင့် တစ်ခု ကို တစ်ကြိမ် ပဲ အလုပ်လုပ်တယ်။ ချက်ချင်း ရောက်လာတဲ့ တိုးတက်မှု ပြကွက် နဲ့ အချိန်အပိုင်းအခြား အခြေအနေ က စုစုပေါင်း ပမာဏ နဲ့ တိုး အရေအတွက် ပြတယ်။

### ပုံစံ နှစ်ခု

- **အမြတ် ဘက် ထပ်တိုး** (`PYRAMIDING`၊ လမ်းကြောင်း လိုက်): အမြတ် ရနေတဲ့ position ကို pip `+30/+60/+90` မှာ ထပ်တိုးတယ်။ အန္တရာယ် နည်းတယ်။ တကယ့် လမ်းကြောင်း လိုတယ်။
- **အရှုံး ပျမ်းမျှ** (`AVERAGING`၊ ပျမ်းမျှ ဆီ ပြန်): အရှုံး ဖြစ်နေတဲ့ position ကို pip `−30/−60/−90` မှာ ထပ်တိုးတယ်။ အန္တရာယ် ပိုများတယ် — ကန့်သတ်ချက် တင်းကျပ်ပါ။

## ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | မူလတန်ဖိုး | အဓိပ္ပာယ် |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | stream၊ ဈေး၊ အကောင့် အကျဉ်း။ |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`၊ margin နဲ့ symbol အကူ၊ `close_position`။ |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` သို့မဟုတ် `AVERAGING`။ |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | ပမာဏ ထပ်တိုးမယ့် pip အဆင့်။ |
| `scale_volume_percent` | `float` | `50.0` | အဆင့် တစ်ခု မှာ အခြေ ပမာဏ ရဲ့ ရာခိုင်နှုန်း ဘယ်လောက် ထပ်တိုးမလဲ။ |
| `max_total_volume` | `float` | `0.50` | ပေါင်း ပမာဏ မကျော်ရ ကန့်သတ် (lot)။ |
| `update_interval_ms` | `int` | `1000` | position stream ကြားအချိန် (ms)။ |
| `dry_run` | `bool` | `False` | တကယ် မလုပ်ဘဲ ထပ်တိုး ကို စမ်းပြတယ်။ |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` နဲ့ စတင် လည်ပတ်တယ်။ `base_ticket` မပေးရင် demo က ကိုယ်ပိုင် စမ်းသပ် position ဖွင့်တယ်။

## ဥပမာ အခြေအနေ (အမြတ် ဘက် ထပ်တိုး)

EURUSD ကို 1.2000 မှာ BUY၊ အခြေ ပမာဏ `0.10`၊ အဆင့် `+30/+60/+90`၊ အဆင့် တစ်ခု မှာ 50% (`0.05`) ထပ်တိုး၊ ကန့်သတ် `0.30`။

- ဈေး → 1.2030 (+30p) → 0.05 ထပ်တိုး → စုစုပေါင်း 0.15
- ဈေး → 1.2060 (+60p) → 0.05 ထပ်တိုး → စုစုပေါင်း 0.20
- ဈေး → 1.2090 (+90p) → 0.05 ထပ်တိုး → စုစုပေါင်း 0.25

## ဘယ်လို မောင်းမလဲ

```bash
cd examples
python main.py scaler        # ဒါမှမဟုတ်: positionscaler၊ ဒါမှမဟုတ် မီနူး အချက် [12]
```

## အနည်းဆုံး သုံးပုံ

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType က စီမံကိရိယာ module ထဲ (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## သုံးတဲ့ API မက်သဒ်

- **MT5Service:** `stream_position_profits()` (အဓိက), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`။
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`။

## မှတ်ချက်

- `max_total_volume` ကို အမြဲ လိုက်နာတယ်။ ထပ်မတိုးခင် သုံးလို့ရတဲ့ margin ကို စစ်တယ်။
- **အရှုံး ပျမ်းမျှ** က အရှုံး ဘက် ထပ်တိုးတယ်။ အန္တရာယ် ပိုများတဲ့ ပုံစံ။ `max_total_volume` ကို တင်းကျပ်ထားပါ။
- demo က စမ်းသပ် position အသေး ၂ ခု ဖွင့်တယ်။ ပထမ ကို အခြေ၊ ဒုတိယ ကို အရန် ထားတယ်။ ထွက်တဲ့အခါ **ကိုယ်ပိုင်** စမ်းသပ် position ပဲ ပိတ်တယ်။

## နောက်ထပ် ကြည့်ရန်

- [နည်းဗျူဟာ — အဓိက အကျဉ်းချုပ်](../Strategies.Master.Overview.md)
- [trailing stop](TrailingStop.md) · [အန္တရာယ် စီမံ](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
