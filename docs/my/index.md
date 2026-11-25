---
hide:
  - navigation
  - toc
---

# PyMT5 SDK စာရွက်စာတမ်း

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` ဖြင့် ချိတ်ဆက်သည့်အခါ MetaRPC သည် terminal session GUID ကို အလိုအလျောက်ဖန်တီးပြီး `terminalInstanceGuid` တွင် ပြန်ပေးသည်။ ချိတ်ဆက်မီ `GetId` ကို ခေါ်ရန် သို့မဟုတ် `id` header ပေးရန် မလိုအပ်ပါ။ နောက်ဆက်တွဲ ခေါ်ဆိုမှုများ (subscription သို့မဟုတ် order တောင်းဆိုမှုများ) သည် ဤ session ID ကို အလိုအလျောက် သုံးသည်။

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST မှတစ်ဆင့် MetaTrader 5 ကုန်သွယ်မှု အလိုအလျောက်လုပ်ဆောင်ရန် ပြည့်စုံသော Python SDK — မည်သည့် Python အက်ပ်မှမဆို ချိတ်ဆက်ပါ၊ live tick များ stream လုပ်ပါ၊ အရောင်းအဝယ်များ လုပ်ဆောင်ပါ။</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API အလွှာများ</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST ပရိုတိုကော</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">cloud terminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">စတင်ရန်</div>
      <div class="hx-gcTitle">အမြန်စတင်</div>
      <p class="hx-gcDesc">သုည မှ သင့်ပထမဆုံးပရောဂျက်ကို ၁၀ မိနစ်ဖြင့်။ ချိတ်ဆက်၊ လက်ကျန်ဖတ်၊ အရောင်းအဝယ်တစ်ခုထည့်။</p>
      <div class="hx-gcCount">၁၀ မိနစ် · လက်တွေ့</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">လေ့လာရန်</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">ဒီမှာ အသစ်လား? တပ်ဆင်ခြင်း၊ ပြင်ဆင်ခြင်းနှင့် SDK ဖွဲ့စည်းပုံ ခြုံငုံသုံးသပ်ချက်ဖြင့် စတင်ပါ။</p>
      <div class="hx-gcCount">တပ်ဆင် · ခြုံငုံ</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ဗိသုကာ</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">ဗိသုကာ ခြုံငုံသုံးသပ်ချက် — low, mid နှင့် sugar အလွှာများ မည်သို့ပေါင်းစပ်သည်။</p>
      <div class="hx-gcCount">ဖွဲ့စည်းပုံ · အလွှာများ</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ဂေဟစနစ်</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">အကောင့်များကြား မဟာဗျူဟာကို mirror လုပ်ပါ — PyMT5 သည် PyCopier နှင့် မည်သို့တွဲဖက်သည် (master → followers)။</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ကိုးကား · အဆင့်နိမ့်</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">တိုက်ရိုက် gRPC / protobuf အလွှာ။ တောင်းဆိုမှုနှင့် တုံ့ပြန်မှုတိုင်းကို အမြင့်ဆုံးထိန်းချုပ်။</p>
      <div class="hx-gcCount">gRPC အကြမ်း · အပြည့်ထိန်းချုပ်</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ကိုးကား · အဆင့်လတ်</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account ပေါ်တွင် သန့်ရှင်းသော wrapper၊ native Python အမျိုးအစားများနှင့် အဆင်ပြေသော method များဖြင့်။</p>
      <div class="hx-gcCount">ကုဒ် ၃၀–၅၀% လျှော့</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ကိုးကား · အဆင့်မြင့်</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">တစ်ကြောင်းတည်း လုပ်ဆောင်ချက်များ၊ risk အခြေခံ အရွယ်တွက်ချက်မှုနှင့် smart default များ။</p>
      <div class="hx-gcCount">တစ်ကြောင်း · risk အခြေခံ</div>
    </div>
  </a>

</div>

</div>
