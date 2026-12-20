# 🗺️ PyMT5 ပရောဂျက် မြေပုံ

> ပရောဂျက် တစ်ခုလုံးကို မှတ်ချက်နဲ့ လင့်ခ် ပါတဲ့ သစ်ပင် တစ်ပင်အဖြစ် ပြထားပါတယ်။ **လင့်ခ်တွေက အပိုင်း *အကျဉ်းချုပ်* ကိုပဲ ညွှန်ပါတယ်။ မက်သဒ် တစ်ခုချင်း စာမျက်နှာကို မညွှန်ပါ** — မက်သဒ်တွေကို ဆင်းကြည့်ချင်ရင် အကျဉ်းချုပ် ကို ဖွင့်ပါ။

---

## 🧱 အလွှာ သုံးခု

PyMT5 ကို သီးခြား အလွှာ သုံးခုနဲ့ ရေးထားပါတယ်။ သင့်ကုဒ်က ဘယ်အဆင့်ကမဆို ဝင်နိုင်ပါတယ်။

| အလွှာ | ရင်းမြစ် | ဘာလုပ်သလဲ | အကျဉ်းချုပ် |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | Service အပေါ်က အဆင်ပြေ လုပ်ဆောင်ချက်: အန္တရာယ် အလိုက် အရွယ်တွက်ခြင်း၊ ဈေးနှုန်း/volume ညှိခြင်း၊ point အကွာအဝေး အကူ၊ အစုလိုက် ပိတ်ခြင်း/ပယ်ဖျက်ခြင်း။ | [MT5Sugar အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | အမျိုးအစား သတ်မှတ်ထားတဲ့ မျက်နှာစာ: အဆင်သင့် Python ဒေတာ ပြန်ပေးတဲ့ သန့်ရှင်းတဲ့ လက်မှတ် (proto အကြမ်း မဟုတ်)။ ကုဒ် အများစုက ဒါကို သုံးပါတယ်။ | [MT5Service အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | အနိမ့်အဆင့် gRPC: proto တောင်းဆို/အဖြေ၊ ချိတ်ဆက်မှု/session၊ အလိုအလျောက် ပြန်ချိတ်၊ stream။ ကျန်တာ အားလုံး ဒါအပေါ်မှာ ရေးထားပါတယ်။ | [MT5Account အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
Your code  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 ရီပို တစ်ပင်

- **`PyMT5/`** — ရီပို အမြစ် (examples/demo ပရောဂျက်။ SDK ကိုယ်တိုင်က `import` လုပ်လို့ရတဲ့ `pymt5` package ပါ)
  - **`src/pymt5/`** — သင် `import` လုပ်တဲ့ package
    - `mt5_service.py` — **အလွှာ 2** ရင်းမြစ် → [MT5Service အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **အလွှာ 3** ရင်းမြစ် → [MT5Sugar အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — အနိမ့်အဆင့် gRPC အလွှာ
    - `mt5_account.py` — **အလွှာ 1** ရင်းမြစ် → [MT5Account အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`၊ ချိတ်ဆက်မှု နဲ့ ပြန်ကြိုးစား helper
    - `*_pb2.py` / `*_pb2_grpc.py` — ထုတ်ထားတဲ့ gRPC / protobuf stub (စာချုပ် အကြမ်း)
  - **`examples/`** — `main.py` ကနေ မောင်းတဲ့ နံပါတ် မီနူး ပါတဲ့ demo
    - `main.py` — အပြန်အလှန် မီနူး / CLI မောင်းသူ → [စတင်အသုံးပြုခြင်း](GETTING_STARTED.md)
    - **`0_common/`** — မျှသုံး helper (`demo_helpers.py`၊ `progress_bar.py`) + `settings.json` (သင့် MT5 အကောင့် အချက်အလက်) · protobuf inspector (16) → [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — ဒီ စာရွက်စာတမ်း ဆိုက် (အောက်က မြေပုံ ကို ကြည့်ပါ)
  - **`tests/`** — unit test
  - `mkdocs.yml` — docs ဆိုက် ပြင်ဆင်ချက် · `.github/workflows/` — CI

---

## 📚 စာရွက်စာတမ်း သစ်ပင်

- **`docs/`**
  - [ပင်မစာမျက်နှာ](../index.md) — ဆင်းသက် စာမျက်နှာ
  - **`All_Guides/`** — လမ်းညွှန်တွေ (စတင်အသုံးပြုခြင်း၊ ပထမဆုံး ပရောဂျက်၊ ဝေါဟာရ၊ Sync နဲ့ Async၊ gRPC stream၊ ENUM၊ return code၊ …)။ ဘယ်ဘက် nav မှာ ဒါမှမဟုတ် [docs ဆိုက်](https://metarpc.github.io/PyMT5/) မှာ ကြည့်ပါ
  - **`MT5Account/`** — အနိမ့်အဆင့် gRPC စာရွက်စာတမ်း → [အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(အတွင်းမှာ မက်သဒ် တစ်ခုချင်း စာမျက်နှာ)*
  - **`MT5Service/`** — အမျိုးအစား သတ်မှတ်ထားတဲ့ မျက်နှာစာ စာရွက်စာတမ်း → [အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(အတွင်းမှာ မက်သဒ် တစ်ခုချင်း စာမျက်နှာ)*
  - **`MT5Sugar/`** — အဆင်ပြေ API စာရွက်စာတမ်း → [အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(အတွင်းမှာ မက်သဒ် တစ်ခုချင်း စာမျက်နှာ)*
  - **`Strategies/`** — orchestrator ငါးခု → [အကျဉ်းချုပ်](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(အတွင်းမှာ ဗျူဟာ တစ်ခုချင်း စာမျက်နှာ)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — ပုံ/ဖိုင် နဲ့ theme

> `MT5Account/`၊ `MT5Service/`၊ `MT5Sugar/` နဲ့ `Strategies/` ဖိုလ်ဒါတွေထဲမှာ မက်သဒ် / ဗျူဟာ တစ်ခုချင်း စာမျက်နှာ ရှိပါတယ်။ ဒီ မြေပုံက သူတို့ရဲ့ **အကျဉ်းချုပ်** ကိုပဲ လင့်ခ် ထားပါတယ် — အကျဉ်းချုပ် တစ်ခုစီက ကိုယ့် အသေးစိတ် စာမျက်နှာတွေရဲ့ အညွှန်းပါ။

---

## 🎯 ဘယ်အလွှာကို သုံးမလဲ

- **အရောင်းအဝယ် အက်ပ် အများစု → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)။** အန္တရာယ် အလိုက် အရွယ်တွက်ခြင်း နဲ့ အလိုအလျောက် ညှိခြင်း က ဈေးလွဲ နဲ့ volume မမှန်လို့ ပယ်ခံရတာ ကနေ ကာကွယ်ပေးပါတယ်။
- **ကိုယ်ပိုင် အကောင်အထည် → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)။** အရွယ်/ညှိမှု ကို ကိုယ်တိုင် ထိန်းချင်ရင် အမျိုးအစား သတ်မှတ်ထားတဲ့ ခေါ်ဆိုမှု။
- **ပရိုတိုကော အဆင့် ထိန်းချုပ်မှု → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)။** proto ဖွဲ့စည်းပုံ အကြမ်း နဲ့ stream။
