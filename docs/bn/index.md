---
hide:
  - navigation
  - toc
---

# PyMT5 SDK ডকুমেন্টেশন

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` দিয়ে সংযোগ করলে MetaRPC স্বয়ংক্রিয়ভাবে একটি terminal session GUID তৈরি করে `terminalInstanceGuid`-এ ফেরত দেয়। সংযোগের আগে `GetId` কল করা বা `id` header পাঠানোর দরকার নেই। পরবর্তী call-গুলো (যেমন subscription বা order request) নিজেরাই এই session ID ব্যবহার করে।

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC ও REST-এর মাধ্যমে MetaTrader 5-এ স্বয়ংক্রিয় ট্রেডিংয়ের পূর্ণাঙ্গ Python SDK — যেকোনো Python application থেকে সংযোগ করুন, live tick stream করুন এবং trade execute করুন।</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API স্তর</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST Protocol</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">Cloud Terminal</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">Runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">শুরু করুন</div>
      <div class="hx-gcTitle">দ্রুত শুরু</div>
      <p class="hx-gcDesc">মাত্র ১০ মিনিটে শুরু থেকে আপনার প্রথম project তৈরি করুন। সংযোগ করুন, balance দেখুন এবং trade দিন।</p>
      <div class="hx-gcCount">১০ মিনিট · হাতে-কলমে</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">শিখুন</div>
      <div class="hx-gcTitle">শুরু করার নির্দেশিকা</div>
      <p class="hx-gcDesc">নতুন ব্যবহারকারী? Setup ও configuration দিয়ে শুরু করুন, তারপর SDK কীভাবে সাজানো হয়েছে তা দেখে নিন।</p>
      <div class="hx-gcCount">setup · পরিচিতি</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">আর্কিটেকচার</div>
      <div class="hx-gcTitle">প্রজেক্টের কাঠামো</div>
      <p class="hx-gcDesc">আর্কিটেকচারের সারসংক্ষেপ — low-level, mid-level ও sugar layer কীভাবে একসঙ্গে কাজ করে তা দেখুন।</p>
      <div class="hx-gcCount">কাঠামো · layer</div>
    </div>
  </a>

  <a href="All_Guides/SDK_ইকোসিস্টেম/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ইকোসিস্টেম</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">একাধিক account-এ একই strategy অনুসরণ করান — PyMT5 কীভাবে PyCopier-এর সঙ্গে কাজ করে (master → follower)।</p>
      <div class="hx-gcCount">copier · master → follower</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">রেফারেন্স · Low-level</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">সরাসরি gRPC / protobuf layer। প্রতিটি request ও response-এর ওপর সর্বোচ্চ নিয়ন্ত্রণ।</p>
      <div class="hx-gcCount">raw gRPC · পূর্ণ নিয়ন্ত্রণ</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">রেফারেন্স · Mid-level</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">native Python type ও সুবিধাজনক method-সহ MT5Account-এর সরল wrapper।</p>
      <div class="hx-gcCount">৩০–৫০% কম code</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">রেফারেন্স · High-level</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">এক লাইনের operation, risk অনুযায়ী position size এবং দ্রুত strategy চালানোর উপযোগী default।</p>
      <div class="hx-gcCount">এক লাইনের operation · risk অনুযায়ী size</div>
    </div>
  </a>

</div>

</div>
