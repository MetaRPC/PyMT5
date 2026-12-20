---
hide:
  - navigation
  - toc
---

# PyMT5 SDK दस्तावेज़

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` के ज़रिए कनेक्ट करने पर, MetaRPC स्वतः एक टर्मिनल सत्र GUID बनाता है और उसे `terminalInstanceGuid` में लौटाता है। कनेक्ट करने से पहले `GetId` कॉल करने या `id` हेडर देने की ज़रूरत नहीं है। आगे की कॉलें (जैसे सब्सक्रिप्शन या ऑर्डर अनुरोध) इस सत्र ID का स्वतः उपयोग करती हैं।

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
