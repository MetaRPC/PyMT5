# PyMT5 နဲ့ စတင်အသုံးပြုခြင်း

> **အမြန် ပြင်ဆင်ခြင်း နဲ့ အကျဉ်းချုပ်** - PyMT5 (MetaTrader 5 အတွက် Python) နဲ့ မိနစ်ပိုင်းအတွင်း အရောင်းအဝယ် ကို အလိုအလျောက် လုပ်ပါ။

---

## 🎯 PyMT5 ဆိုတာ ဘာလဲ

**PyMT5** က **MetaTrader 5** terminal နဲ့ မြန်ဆန်တဲ့ **gRPC** ကနေ ဆက်သွယ်တဲ့၊ အမျိုးအစား မှန်ကန်မှု စစ်ထားတဲ့၊ ပရော်ဖက်ရှင်နယ် အဆင့် Python client library ပါ။ ရှုပ်ထွေးတဲ့ C++ DLL wrapper မလိုတော့ဘဲ တိုက်ရိုက်၊ စိတ်ချရတဲ့ ပရိုဂရမ် အရောင်းအဝယ် ပေးပါတယ်။

လွတ်လပ်စွာ ရောသုံးနိုင်တဲ့ **အလွှာ သုံးခု** နဲ့ စီထားပါတယ်။

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC အကြမ်း၊ protobuf အဝင်/အထွက်၊ ထိန်းချုပ်မှု အပြည့်။
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — အမျိုးအစား သတ်မှတ်ထားတဲ့ object၊ ရိုးရှင်းတဲ့ argument။
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — တစ်ကြောင်းတည်း helper။

ဘယ်လို ကိုက်ညီသလဲ ဆိုတာ [ပရောဂျက် မြေပုံ](PROJECT_MAP.md) မှာ ကြည့်ပါ။

### 🌟 အဓိက အားသာချက်

-  **မြင့်မားတဲ့ စီးဆင်းမှု**: ဈေး tick နဲ့ အရောင်းအဝယ် ကို millisecond အောက် အမြန်နှုန်းနဲ့ ပို့တဲ့ gRPC stream။
-  **အလွှာ သုံးခု ဖွဲ့စည်းပုံ**: အနိမ့်အဆင့် gRPC (`MT5Account`)၊ အမျိုးအစား သတ်မှတ်ထားတဲ့ wrapper မက်သဒ် (`MT5Service`)၊ အဆင့်မြင့် အဆင်ပြေ လုပ်ဆောင်ချက် (`MT5Sugar`)။
-  **ခံနိုင်ရည်ရှိတဲ့ ချိတ်ဆက်မှု**: အလိုအလျောက် ပြန်ချိတ်၊ exponential backoff၊ channel ကို ကိုယ်တိုင် ပြန်ကောင်းအောင် လုပ်ပေးခြင်း။
-  **လွှမ်းခြုံမှု အပြည့်**: MT5 terminal API အစုံ — အကောင့်၊ ဈေးကွက် ဒေတာ၊ အရောင်းအဝယ်၊ ချက်ချင်း ရောက်လာတဲ့ stream — အလွှာ သုံးခုလုံးမှာ။

---

## 📦 တပ်ဆင်ခြင်း နဲ့ ဒေါင်းလုဒ်

PyMT5 သုံးနည်း နှစ်မျိုး — **အဆင်သင့် ပရောဂျက်** ကို ယူပါ၊ ဒါမှမဟုတ် **protobuf stub ပဲ** ယူပြီး ကိုယ့် client ကို ရေးပါ။

### 1 · အဆင်သင့် ပရောဂျက် ကို ယူပါ (အကြံပြု)

ရေးထားပြီးသား အစုံ: အလွှာ သုံးခု (`MT5Sugar` / `MT5Service` / `MT5Account`)၊ အမျိုးအစား သတ်မှတ်ထားတဲ့ wrapper၊ ထုတ်ထားတဲ့ stub — အားလုံး ချိတ်ထားပြီး။ အလွှာ သုံးခု SDK က **ရီပို နဲ့ အတူ** လာပါတယ်။ clone လုပ်ပြီး `package/` ကနေ အနိမ့်အဆင့် client ကို တပ်ပါ။

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # MetaRpcMT5 တပ်တယ် (MT5Account + protobuf stub)
python examples/read_account.py     # ပထမ အကြိမ် ဖတ်ရုံ
```

ဒါက တပ်ထားတဲ့ `MetaRpcMT5` package ကနေ `MT5Account` (အနိမ့်အဆင့်) **အပြင်** `MT5Service` နဲ့ `MT5Sugar` (`src/pymt5/` ထဲက အလယ်/အမြင့် အလွှာ) နဲ့ မောင်းလို့ရတဲ့ `examples/` ကို ပေးပါတယ်။

> 🎓 **ဒီမှာ အသစ်လား။ ရီပို အပြည့် (`git clone` အပေါ်က) ကနေ စပါ။** ဝင်ဖို့ အကောင်းဆုံး လမ်းပါ။ **အလွှာ သုံးခု** ကို ဘေးချင်းကပ် ရပါတယ် (`MT5Account` → `MT5Service` → `MT5Sugar`)၊ အလွှာ တစ်ခုစီပေါ်မှာ ရေးထားတဲ့ **ဥပမာ** တွေကို မောင်းပြီး ဖတ်နိုင်ပါတယ်။ SDK ကို ဒီနည်းနဲ့ အရင် လေ့လာပါ — ကျွမ်းကျင်မှ proto အကြမ်း ကနေ ကိုယ်ပိုင် client ရေးဖို့ (အောက်က ရွေးချယ်မှု 2) စဉ်းစားပါ။

> import စာလုံးနှစ်မျိုးလုံး အလုပ်လုပ်ပါတယ်: `from MetaRpcMT5 import MT5Account` နဲ့ `from pymt5 import MT5Account, MT5Service, MT5Sugar`။

### 2 · proto ပဲ ယူပြီး ကိုယ်တိုင် ရေးပါ (gRPC အကြမ်း)

**SDK ကို သိပြီးမှ — အဆင့်မြင့် အသုံး။** ဒီ အလွှာတွေကို ကျော်ပြီး ထုတ်ထားတဲ့ stub ကနေ gateway ကို တိုက်ရိုက် စကားပြောပါ။ stub တွေက **`package/MetaRpcMT5/`** ဖိုလ်ဒါ ထဲမှာ ပါတယ် (`mt5_term_api_*_pb2.py`၊ `*_pb2_grpc.py` နဲ့ helper)။

**`package/` ဖိုလ်ဒါ ပဲ ဒေါင်းလုဒ် လုပ်ပါ** (ရီပို တစ်ခုလုံး မဟုတ်) — ဥပမာ:

```bash
# A) အမြန်ဆုံး — ဖိုလ်ဒါခွဲ ပဲ ယူ (git မှတ်တမ်း မပါ)
npx degit MetaRPC/PyMT5/package package

# B) git အစစ် — package/ ပဲ sparse-checkout
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

ပြီးရင် gRPC + protobuf runtime ကို ဘေးမှာ တပ်ပါ။

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

**`.proto`** ရင်းမြစ် အကြမ်း (ဘာသာစကား တခြား ဒါမှမဟုတ် ဗားရှင်း တခြား အတွက် stub ပြန်ထုတ်ဖို့) က **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos* မှာ ရှိပါတယ်။

> ⚠️ **stub က တစ်ခုတည်း ရပ်လို့ မရပါ — `package/MetaRpcMT5/` ဖိုလ်ဒါ တစ်ခုလုံး ယူပါ၊ ဖိုင် တစ်ခုချင်း မယူပါနဲ့။** `*_pb2.py` တစ်ခုစီက ညီအစ်ကို ဖိုင်တွေ နဲ့ `helpers/` ဖိုလ်ဒါခွဲ ကို import လုပ်ပါတယ်။ ဒီ လမ်းက **အလွှာ 3 ခု SDK မပါတဲ့ gRPC အကြမ်း** ပေးပါတယ် — [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md) ကို ကြည့်ပါ။

---

## 🔑 API Key နဲ့ အထောက်အထား စစ်ဆေးခြင်း

MetaRPC ထုတ်လုပ်မှု endpoint (`mt5.mrpc.pro:443`) ကို ချိတ်ဖို့ API key လိုပါတယ်။

1. **အကောင့် ဖွင့်ပါ**: [https://mrpc.pro/signup](https://mrpc.pro/signup) မှာ အခမဲ့ အကောင့် လုပ်ပါ။
2. **API Key ထုတ်ပါ**: [https://mrpc.pro/my](https://mrpc.pro/my) က MetaRPC Portal ဒက်ရှ်ဘုတ် မှာ **API Keys** ကို သွားပြီး ကိုယ်ပိုင် API token ကို ထုတ်၊ ကူးပါ။
3. **ချိတ်ဆက်မှု ပြင်ဆင်ပါ**: API key / token ကို server လိပ်စာ (`mt5.mrpc.pro:443`) နဲ့အတူ ချိတ်ဆက်မှု အပြင်အဆင် ထဲ ထည့်ပါ — ဒါမှမဟုတ် ကုဒ်ထဲ မရေးဘဲ `MRPC_API_KEY` ပတ်ဝန်းကျင် ကိန်းရှင် ထားပါ။

> 💡 **`TRIAL` / key မပါ။** အကောင့် မရှိသေးဘူးလား။ ပထမဆုံး ကြည့်ဖို့ key နေရာမှာ `TRIAL` တန်ဖိုး အတိုင်း ထည့်ပါ။ ပုံမှန် သုံးဖို့ အကောင့်ဖွင့်ရင် အခမဲ့ ရတဲ့ ကိုယ့် key ကို သုံးပါ။

MT5 **demo** အကောင့် လည်း လိုပါတယ် (login / စကားဝှက် / server၊ ဥပမာ `MetaQuotes-Demo`) — တစ်ခု လုပ်နည်း (တစ်ချက်နှိပ် $1၊ ဒါမှမဟုတ် MT5 terminal ကနေ အခမဲ့) က [MT5 စတင်သူများ အတွက်](MT5_For_Beginners.md) မှာ ရှိပါတယ်။

### 🆔 Session ID က အလိုအလျောက် ပါ

`GetId` ကို ခေါ်စရာ မလိုပါ။ `id` header လည်း ပေးစရာ မလိုပါ။ `Connect` / `ConnectEx` မှာ server က terminal session GUID (`terminalInstanceGuid`) ထုတ်ပြီး SDK က နောက်ပိုင်း တောင်းဆိုမှု နဲ့ stream တိုင်းမှာ သင့် `APIKey` နဲ့အတူ အလိုအလျောက် တပ်ပေးပါတယ်။

---

## 🔌 ချိတ်ဆက်ပြီး အကောင့်ကို ဖတ်ခြင်း

ချိတ်ပြီး ဖတ်ဖို့ အနိမ့်အဆင့် client တစ်ခုတည်း လုံလောက်ပါတယ်။

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"balance: {summary.account_balance}, equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 ပထမဆုံး အရောင်းအဝယ် (demo)

demo အကောင့်ပေါ်မှာ တစ်ကြောင်းတည်း အရောင်းအဝယ် အတွက် အကောင့် ကို **Sugar** နဲ့ အုပ်ပါ။

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # demo position အသေး
print("ဖွင့်ပြီး #", ticket)
await sugar.close_position(ticket)
```

အရောင်းအဝယ် helper က broker ပယ်ရင် ခြွင်းချက် ပစ်ပါတယ် — `try/except` နဲ့ အုပ်ပါ။ [return code နဲ့ အမှား ပုံစံ](RETURN_CODES_REFERENCE.md) ကို ကြည့်ပါ။

---

## 🪜 အလွှာတစ်ဆင့် ချခြင်း

Sugar က Service ကို အုပ်ပြီး Service က Account ကို အုပ်ပါတယ်။ အပေါ်အလွှာက မဖော်တဲ့ အရာ လိုရင် အောက်အလွှာ ကို ဆင်းပါ။

```python
service = sugar.service          # MT5Service — အမျိုးအစား သတ်ထားတဲ့ object
account = service.get_account()  # MT5Account — protobuf အကြမ်း

quote = await service.get_symbol_tick("EURUSD")   # အမျိုးအစား သတ်ထားတဲ့ tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # protobuf အကြမ်း *Data
```

---

## 🗺️ စာရွက်စာတမ်း လမ်းကြောင်း

PyMT5 ကို အကျိုးအပြည့် ယူဖို့ ဒီ ဖတ်စဉ် ကို လိုက်ပါ။

1.  **[ပထမဆုံး ပရောဂျက်](Your_First_Project.md)** - မိနစ် ၁၀ အတွင်း အလုပ်လုပ်တဲ့ ပရောဂျက် တစ်ခု ရေးပြီး မောင်းပါ။
2.  **[ပရောဂျက် မြေပုံ](PROJECT_MAP.md)** - ဖွဲ့စည်းပုံ အလွှာ 3 ခု နဲ့ အပြန်အလှန် စီးဆင်းပုံ။
3.  **[ဝေါဟာရ](GLOSSARY.md)** - MetaTrader 5 နဲ့ အလိုအလျောက် အရောင်းအဝယ် ဝေါဟာရ အဓိက။
4.  **[MT5 စတင်သူများ အတွက်](MT5_For_Beginners.md)** - terminal ပြင်ဆင်နည်း နဲ့ demo အကောင့် လမ်းညွှန် အဆင့်လိုက်။
5.  **[gRPC stream](GRPC_STREAM_MANAGEMENT.md)** - tick၊ အရောင်းအဝယ်၊ DOM၊ position အပ်ဒိတ် ကို subscribe လုပ်ပါ။
6.  **[return code](RETURN_CODES_REFERENCE.md)** - broker နဲ့ gateway return code ကိုးကားချက် အစုံ။
7.  **[SDK မိသားစု](SDK_Ecosystem.md)** - PyMT5 က **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) နဲ့ တွဲပြီး အကောင့်တွေ အကြား အရောင်းအဝယ် ကို ဘယ်လို ပုံတူကူးသလဲ။
