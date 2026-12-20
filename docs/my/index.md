---
hide:
  - navigation
  - toc
---

# PyMT5 SDK စာရွက်စာတမ်း

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` နဲ့ ချိတ်တဲ့အခါ MetaRPC က terminal session GUID ကို အလိုအလျောက် လုပ်ပြီး `terminalInstanceGuid` မှာ ပြန်ပေးတယ်။ မချိတ်ခင် `GetId` ခေါ်စရာ၊ `id` header ပေးစရာ မလို။ နောက် ခေါ်မှုတွေ (စာရင်းသွင်းမှု ဒါမှမဟုတ် order တောင်းဆိုမှု) က ဒီ session ID ကို အလိုအလျောက် သုံးတယ်။

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC နဲ့ REST ကနေ MetaTrader 5 အရောင်းအဝယ် ကို အလိုအလျောက် လုပ်ဖို့ Python SDK အပြည့်အစုံ။ ဘယ် Python အက်ပ် ကမဆို ချိတ်၊ live tick ကို stream လုပ်၊ အရောင်းအဝယ် လုပ်။</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API အလွှာ</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST protocol</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">cloud terminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">စတင်ရန်</div>
      <div class="hx-gcTitle">အမြန် စတင်ခြင်း</div>
      <p class="hx-gcDesc">ပထမဆုံး ပရောဂျက် ကို အစ ကနေ ၁၀ မိနစ်။ ချိတ်၊ balance ဖတ်၊ order တင်။</p>
      <div class="hx-gcCount">၁၀ မိနစ် · လက်တွေ့</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">လေ့လာရန်</div>
      <div class="hx-gcTitle">စတင်အသုံးပြုခြင်း</div>
      <p class="hx-gcDesc">ဒီမှာ အသစ်လား။ တပ်ဆင်တာ၊ ပြင်ဆင်တာ၊ SDK ကို ဘယ်လို စီထားလဲ ဆိုတာ ကနေ စပါ။</p>
      <div class="hx-gcCount">တပ်ဆင် · အကျဉ်းချုပ်</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">အလွှာ</div>
      <div class="hx-gcTitle">ပရောဂျက် မြေပုံ</div>
      <p class="hx-gcDesc">အလွှာ အကျဉ်းချုပ်။ အနိမ့်၊ အလယ်၊ sugar အလွှာ တွေ ဘယ်လို တွဲလဲ။</p>
      <div class="hx-gcCount">အလွှာ · စီထားပုံ</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ဂေဟစနစ်</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">အကောင့် အများ ကြား နည်းဗျူဟာ ကို mirror လုပ်။ PyMT5 က PyCopier နဲ့ ဘယ်လို တွဲလဲ (master → followers)။</p>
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
      <p class="hx-gcDesc">တိုက်ရိုက် gRPC / protobuf အလွှာ။ တောင်းဆိုမှု နဲ့ တုံ့ပြန်မှု တိုင်း ကို အပြည့် ထိန်း။</p>
      <div class="hx-gcCount">gRPC အကြမ်း · အပြည့် ထိန်း</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ကိုးကား · အဆင့်လတ်</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account ပေါ် က wrapper။ Python အမျိုးအစား နဲ့ အဆင်ပြေ မက်သဒ် ပါ။</p>
      <div class="hx-gcCount">ကုဒ် ၃၀–၅၀% လျှော့</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ကိုးကား · အဆင့်မြင့်</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">တစ်ကြောင်းတည်း လုပ်ဆောင်ချက်၊ risk အလိုက် ပမာဏ၊ အဆင်သင့် မူလတန်ဖိုး။</p>
      <div class="hx-gcCount">တစ်ကြောင်း · risk အလိုက်</div>
    </div>
  </a>

</div>

</div>
