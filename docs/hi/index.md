---
hide:
  - navigation
  - toc
---

# PyMT5 SDK दस्तावेज़

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` के ज़रिए कनेक्ट करने पर, MetaRPC स्वतः एक टर्मिनल सत्र GUID बनाता है और उसे `terminalInstanceGuid` में लौटाता है। कनेक्ट करने से पहले `GetId` कॉल करने या `id` हेडर देने की ज़रूरत नहीं है। आगे की कॉलें (जैसे सब्सक्रिप्शन या ऑर्डर अनुरोध) इस सत्र ID का स्वतः उपयोग करती हैं।

!!! info "MT5 SDK को MetaRPC के साथ इस्तेमाल करें"

    MetaRPC डेवलपरों के लिए API और होस्टेड टर्मिनल इन्फ्रास्ट्रक्चर देता है। क्लाइंट आप Windows, macOS या Linux पर बनाते हैं; ब्रोकर खाते और ट्रेडिंग फैसले आपके पास रहते हैं।

    API सेटअप गाइड से शुरू करें, ब्राउज़र में प्लेग्राउंड आज़माएँ, या ट्रेड कॉपी करने का प्रवाह जोड़ें।

    [API सेटअप और कीमतें](https://mrpc.pro/start/api?lang=hi&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API प्लेग्राउंड आज़माएँ](https://mrpc.pro/api?lang=hi&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [ट्रेड कॉपी देखें](https://mrpc.pro/start/copier?lang=hi&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Python में MT5 खाता सार पढ़ें](https://mrpc.pro/sdks/python?lang=hi&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_hi&platform=mt5#request) REST के ज़रिए। इस अलग उदाहरण के लिए जुड़ा हुआ डेमो टर्मिनल चाहिए। API कुंजी अपने सर्वर पर रखें।

<details>
<summary>MT5 ट्यूटोरियल और डेमो वीडियो</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_hi">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>16 भाषाओं में केवल-पढ़ने योग्य उदाहरण</summary>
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
  <p class="hx-sub">gRPC &amp; REST के माध्यम से MetaTrader 5 ट्रेडिंग ऑटोमेशन के लिए संपूर्ण Python SDK — किसी भी Python ऐप्लिकेशन से कनेक्ट करें, लाइव टिक स्ट्रीम करें और ट्रेड निष्पादित करें।</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API परतें</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST प्रोटोकॉल</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">क्लाउड टर्मिनल</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">रनटाइम</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">शुरू करें</div>
      <div class="hx-gcTitle">त्वरित शुरुआत</div>
      <p class="hx-gcDesc">शून्य से अपना पहला प्रोजेक्ट 10 मिनट में। कनेक्ट करें, बैलेंस पढ़ें, ट्रेड लगाएं।</p>
      <div class="hx-gcCount">10 मिनट · व्यावहारिक</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">सीखें</div>
      <div class="hx-gcTitle">शुरुआत करें</div>
      <p class="hx-gcDesc">यहाँ नए हैं? सेटअप, कॉन्फ़िगरेशन और SDK की संरचना के अवलोकन से शुरू करें।</p>
      <div class="hx-gcCount">सेटअप · अवलोकन</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">आर्किटेक्चर</div>
      <div class="hx-gcTitle">प्रोजेक्ट का नक्शा</div>
      <p class="hx-gcDesc">आर्किटेक्चर अवलोकन — निम्न, मध्य और sugar परतें कैसे मिलकर काम करती हैं।</p>
      <div class="hx-gcCount">संरचना · परतें</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">इकोसिस्टम</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">रणनीति को खातों के बीच मिरर करें — PyMT5, PyCopier के साथ कैसे जुड़ता है (master → followers)।</p>
      <div class="hx-gcCount">कॉपियर · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">संदर्भ · निम्न-स्तर</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">सीधी gRPC / protobuf परत। हर अनुरोध और प्रतिक्रिया पर अधिकतम नियंत्रण।</p>
      <div class="hx-gcCount">कच्चा gRPC · पूर्ण नियंत्रण</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">संदर्भ · मध्य-स्तर</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account पर साफ़ रैपर, नेटिव Python टाइप और सुविधाजनक मेथड के साथ।</p>
      <div class="hx-gcCount">30–50% कम कोड</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">संदर्भ · उच्च-स्तर</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">एक-पंक्ति संचालन, जोखिम-आधारित साइज़िंग और स्मार्ट डिफ़ॉल्ट।</p>
      <div class="hx-gcCount">एक-पंक्ति · जोखिम-आधारित</div>
    </div>
  </a>

</div>

</div>
