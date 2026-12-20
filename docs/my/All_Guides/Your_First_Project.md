# ၁၀ မိနစ်အတွင်း ပထမဆုံး ပရောဂျက် (Python)

> **လက်တွေ့ အမြန် စတင်ခြင်း** - PyMT5 script အသေးစုံ တစ်ခု ရေးပါ: ချိတ်၊ ဈေး ဖတ်၊ အန္တရာယ် အလိုက် အရွယ်နဲ့ အရောင်းအဝယ်၊ အစီရင်ခံ။

---

## အဆင့် ၀: API Key ရယူခြင်း

MetaRPC endpoint (`mt5.mrpc.pro:443`) ကို ချိတ်ဖို့ API key ရယူပါ။

1. [https://mrpc.pro/signup](https://mrpc.pro/signup) မှာ အခမဲ့ မှတ်ပုံတင်ပါ။
2. [https://mrpc.pro/my](https://mrpc.pro/my) ဒက်ရှ်ဘုတ် မှာ API token ထုတ်ပါ။
3. token ကို လက်မှာ ထားပါ — `MRPC_API_KEY` ပတ်ဝန်းကျင် ကိန်းရှင် နဲ့ ပေးပါ (ဒါမှမဟုတ် ပထမဆုံး key မပါ ကြည့်ဖို့ `TRIAL` တန်ဖိုး အတိုင်း ထည့်ပါ)။

script မမောင်းခင် shell ထဲမှာ ကိန်းရှင် ထားပါ။

```bash
# macOS / Linux အတွက် (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows အတွက် (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

MT5 **demo** အကောင့် လည်း လိုပါတယ် (login / စကားဝှက် / server၊ ဥပမာ `MetaQuotes-Demo`) — တစ်ခု လုပ်နည်း က [MT5 စတင်သူများ အတွက်](MT5_For_Beginners.md) မှာ ရှိပါတယ်။

---

## အဆင့် ၁: ပရောဂျက် ပြင်ဆင်ခြင်း

အလွှာ သုံးခု SDK (`MT5Account` → `MT5Service` → `MT5Sugar`) က ရီပို နဲ့ အတူ လာပါတယ်။ clone လုပ်ပြီး အနိမ့်အဆင့် client ကို တပ်ပါ။

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

ရီပို အမြစ်မှာ `main.py` လုပ်ပါ။ ခေါ်ဆိုမှု တိုင်း async ဖြစ်လို့ script တစ်ခုလုံး `asyncio.run(...)` ထဲမှာ မောင်းပါတယ်။

---

## အဆင့် ၂: ချိတ်ဆက်ခြင်း

PyMT5 က လွတ်လပ်စွာ ရောသုံးနိုင်တဲ့ **အလွှာ သုံးခု** နဲ့ စီထားပါတယ် — အနိမ့်အဆင့် `MT5Account` (gRPC အကြမ်း)၊ အလယ်အဆင့် `MT5Service` (အမျိုးအစား သတ်မှတ်ထားတဲ့ object)၊ အမြင့်အဆင့် `MT5Sugar` (တစ်ကြောင်းတည်း helper)။ ဒီ ပရောဂျက်က အဆင်ပြေတဲ့ **Sugar** အလွှာ ကို မောင်းပါတယ်။ အဲဒါက ကျန်နှစ်ခု ကို အုပ်ထားပါတယ်။

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # အနိမ့်အဆင့် client ဆောက် (session id က အလိုအလျောက် ထွက်ပြီး ကပ်)
    account = MT5Account(
        user=591129415,                  # ကိုယ့် MT5 login
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC gateway လိပ်စာ
    )

    # Service + Sugar နဲ့ အုပ်၊ helper တိုင်း အတွက် default symbol ထည့်
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # broker/cluster အမည် နဲ့ ချိတ် (အပေါ်က အထောက်အထား သုံး)
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("ချိတ်ပြီးလား?", sugar.is_connected())
```

> လျှို့ဝှက်ချက် ကို ကုဒ်ထဲ မရေးချင်ဘူးလား။ `user` / `password` ကို ပတ်ဝန်းကျင် ကိန်းရှင် ကနေ ဖတ်ပါ။ API key ကို `MRPC_API_KEY` နဲ့ ပေးပါ (ဒါမှမဟုတ် key မပါ အမြန် စမ်းဖို့ `TRIAL`)။ [စတင်အသုံးပြုခြင်း → API Key](GETTING_STARTED.md) ကို ကြည့်ပါ။

---

## အဆင့် ၃: ဈေးကွက်ကို ကြည့်ခြင်း

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

`get_price_info()` က `.bid`၊ `.ask`၊ `.spread` (ask − bid၊ ဈေး ယူနစ်) နဲ့ `.time` ပါတဲ့ `PriceInfo` ကို ပြန်ပေးပါတယ်။

---

## အဆင့် ၄: အန္တရာယ် အလိုက် အရွယ်နဲ့ အရောင်းအဝယ်

position အရွယ် ကို SDK က တွက်ခိုင်းပါ — လက်ကျန် ရဲ့ ၁% ကို pip ၂၀ stop ပေါ်မှာ အန္တရာယ် ထား၊ pip ၄၀ ပစ်မှတ်။

```python
    # အရောင်းအဝယ် အရွယ်: balance ရဲ့ 1% ကို pip 20 stop ပေါ် အန္တရာယ်
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # broker ဆီ ဘာမှ မပို့ခင် ကြိုစစ်
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"အရောင်းအဝယ် မလုပ်နိုင်ဘူး: {reason}")

    # SL/TP ကို pip နဲ့ ပြထားတဲ့ ဈေးကွက် BUY
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"ဖွင့်ပြီး #{ticket}၊ lot {lots}")
```

`can_open_position()` က `(can_open, reason)` tuple ပြန်ပေးပါတယ်။ `buy_market_with_pips()` က **position ticket** ကို ပြန်ပေးပါတယ်။

---

## အဆင့် ၅: စီမံပြီး အစီရင်ခံခြင်း

```python
    print("ဖွင့်ထားတဲ့ position:", await sugar.count_open_positions())
    print("ရေပေါ် အမြတ်/အရှုံး:", await sugar.get_total_profit())

    # demo အတွက် ရှင်း — ဖွင့်ထားတာ အကုန် ပိတ်
    await sugar.close_all_positions()

    # နေ့စဉ် အကျဉ်း၊ position မှတ်တမ်း ကနေ တိုက်ရိုက်
    stats = await sugar.get_daily_stats()
    print(f"ဒီနေ့: deal {stats.deals_count} ခု, အသားတင် {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` က ပိတ်လိုက်တဲ့ position အရေအတွက် ကို ပြန်ပေးပါတယ်။ `get_daily_stats()` က `.deals_count`၊ `.profit`၊ `.volume`၊ `.commission` နဲ့ `.swap` ပါတဲ့ `DailyStats` ကို ပြန်ပေးပါတယ်။

---

## အဆင့် ၆: မောင်းခြင်း

```bash
python main.py
```

ချိတ်ဆက်မှု အလံ၊ ချက်ချင်း ရောက်လာတဲ့ ဈေး၊ ဖွင့်ထားတဲ့ ticket၊ နေ့စဉ် အနှစ်ချုပ် ကို မြင်ရပါမယ်။ ဥပမာ:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 နောက်ထပ် ဘယ်သွားမလဲ

ဂုဏ်ယူပါတယ်။ ချိတ် → ဈေး → အရောင်းအဝယ် → အစီရင်ခံ စက်ဝိုင်း တစ်ခုလုံး ကို ရေးပြီးပါပြီ။ နောက်တစ်ဆင့်:

- ချက်ချင်း ရောက်လာတဲ့ ဈေး ကို stream လုပ်ပါ → **[gRPC stream](GRPC_STREAM_MANAGEMENT.md)**။
- ဗျူဟာ စက်ဝိုင်း → **[Strategies အကျဉ်းချုပ်](../Strategies/Strategies.Master.Overview.md)**။
- helper တိုင်း → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)** (မက်သဒ် ၆၂ + ဂုဏ်သတ္တိ ၇)။
- terminal API အပြည့် → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (မက်သဒ် ၄၃)။
