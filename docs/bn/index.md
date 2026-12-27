---
hide:
  - navigation
  - toc
---

# PyMT5 SDK ডকুমেন্টেশন

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` দিয়ে সংযোগ করলে MetaRPC স্বয়ংক্রিয়ভাবে একটি terminal session GUID তৈরি করে `terminalInstanceGuid`-এ ফেরত দেয়। সংযোগের আগে `GetId` কল করা বা `id` header পাঠানোর দরকার নেই। পরবর্তী call-গুলো (যেমন subscription বা order request) নিজেরাই এই session ID ব্যবহার করে।

!!! info "MT5 SDK MetaRPC-এর সাথে ব্যবহার করুন"

    MetaRPC ডেভেলপারদের জন্য API এবং হোস্ট করা টার্মিনাল অবকাঠামো দেয়। ক্লায়েন্ট আপনি Windows, macOS বা Linux-এ বানান; ব্রোকার অ্যাকাউন্ট ও ট্রেডিং সিদ্ধান্ত আপনারই থাকে।

    API সেটআপ গাইড দিয়ে শুরু করুন, ব্রাউজারে প্লেগ্রাউন্ড চেষ্টা করুন, অথবা ট্রেড কপি করার প্রবাহ যুক্ত করুন।

    [API সেটআপ ও মূল্য](https://mrpc.pro/start/api?lang=bn&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API প্লেগ্রাউন্ড চেষ্টা করুন](https://mrpc.pro/api?lang=bn&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [ট্রেড কপি দেখুন](https://mrpc.pro/start/copier?lang=bn&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Python-এ MT5 অ্যাকাউন্ট সারাংশ পড়ুন](https://mrpc.pro/sdks/python?lang=bn&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_bn&platform=mt5#request) REST দিয়ে। এই আলাদা উদাহরণের জন্য সংযুক্ত একটি ডেমো টার্মিনাল লাগে। API কী নিজের সার্ভারে রাখুন।

<details>
<summary>MT5 টিউটোরিয়াল ও ডেমো ভিডিও</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_bn">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>১৬টি ভাষায় শুধু-পড়ার উদাহরণ</summary>
<p>
<a lang="en" dir="auto" href="https://mrpc.pro/sdks/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_en&amp;platform=mt5#request">English</a> ·
<a lang="es" dir="auto" href="https://mrpc.pro/sdks/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_es&amp;platform=mt5#request">Español</a> ·
<a lang="pt" dir="auto" href="https://mrpc.pro/sdks/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_pt&amp;platform=mt5#request">Português</a> ·
<a lang="fr" dir="auto" href="https://mrpc.pro/sdks/python?lang=fr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_fr&amp;platform=mt5#request">Français</a> ·
<a lang="ru" dir="auto" href="https://mrpc.pro/sdks/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ru&amp;platform=mt5#request">Русский</a> ·
<a lang="zh" dir="auto" href="https://mrpc.pro/sdks/python?lang=zh&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_zh&amp;platform=mt5#request">中文</a> ·
<a lang="ja" dir="auto" href="https://mrpc.pro/sdks/python?lang=ja&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ja&amp;platform=mt5#request">日本語</a> ·
<a lang="ko" dir="auto" href="https://mrpc.pro/sdks/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ko&amp;platform=mt5#request">한국어</a> ·
<a lang="vi" dir="auto" href="https://mrpc.pro/sdks/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_vi&amp;platform=mt5#request">Tiếng Việt</a> ·
<a lang="id" dir="auto" href="https://mrpc.pro/sdks/python?lang=id&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_id&amp;platform=mt5#request">Bahasa Indonesia</a> ·
<a lang="th" dir="auto" href="https://mrpc.pro/sdks/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_th&amp;platform=mt5#request">ไทย</a> ·
<a lang="tr" dir="auto" href="https://mrpc.pro/sdks/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_tr&amp;platform=mt5#request">Türkçe</a> ·
<a lang="ar" dir="auto" href="https://mrpc.pro/sdks/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ar&amp;platform=mt5#request">العربية</a> ·
<a lang="hi" dir="auto" href="https://mrpc.pro/sdks/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_hi&amp;platform=mt5#request">हिन्दी</a> ·
<a lang="bn" dir="auto" href="https://mrpc.pro/sdks/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_bn&amp;platform=mt5#request">বাংলা</a> ·
<a lang="ur" dir="auto" href="https://mrpc.pro/sdks/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ur&amp;platform=mt5#request">اردو</a>
</p>
</details>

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
