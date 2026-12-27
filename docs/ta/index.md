---
hide:
  - navigation
  - toc
---

# PyMT5 SDK ஆவணங்கள்

> ℹ️ **கணக்கு ID / அமர்வு ID**: `Connect` / `ConnectEx` வழியாக இணைக்கும்போது, MetaRPC தானாகவே terminal அமர்வுக்கான GUID-ஐ உருவாக்கி `terminalInstanceGuid` புலத்தில் அனுப்புகிறது. இணைப்பதற்கு முன் `GetId`-ஐ அழைக்கவோ `id` header-ஐ அனுப்பவோ தேவையில்லை. அடுத்த அழைப்புகள் (சந்தாக்கள் அல்லது ஆர்டர் கோரிக்கைகள் போன்றவை) இந்த அமர்வு ID-ஐ தானாகப் பயன்படுத்தும்.

!!! info "MT5 SDK-ஐ MetaRPC உடன் பயன்படுத்துங்கள்"

    MetaRPC உருவாக்குநர்களுக்கு API-களையும் ஹோஸ்ட் செய்யப்பட்ட டெர்மினல் உள்கட்டமைப்பையும் தருகிறது. கிளையண்டை Windows, macOS அல்லது Linux-இல் நீங்களே உருவாக்குகிறீர்கள்; தரகர் கணக்குகளும் வர்த்தக முடிவுகளும் உங்களிடமே இருக்கும்.

    API அமைப்பு வழிகாட்டியில் தொடங்குங்கள், உலாவியில் சோதனைப் பகுதியை முயலுங்கள், அல்லது வர்த்தக நகல் ஓட்டத்தை இணைக்கவும்.

    [API அமைப்பும் விலையும்](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API சோதனைப் பகுதியை முயலவும்](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [வர்த்தக நகலைப் பார்க்கவும்](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Python-இல் MT5 கணக்கு சுருக்கத்தைப் படிக்கவும்](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) REST வழியாக. இந்த தனி எடுத்துக்காட்டுக்கு இணைக்கப்பட்ட டெமோ டெர்மினல் வேண்டும். API விசையை உங்கள் சேவையகத்திலேயே வைத்திருங்கள்.

<details>
<summary>MT5 பயிற்சிகள் மற்றும் டெமோ வீடியோக்கள் — ஆங்கில வீடியோக்கள்</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>16 மொழிகளில் படிக்க-மட்டும் எடுத்துக்காட்டு</summary>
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
  <p class="hx-sub">MetaTrader 5 வர்த்தகத்தைத் தானியக்கமாக்க உதவும் Python SDK. உங்கள் Python நிரலிலிருந்தே gRPC அல்லது REST மூலம் இணைந்து, நேரடி விலை மாற்றங்களைப் பெறலாம், ஆர்டர்களையும் அனுப்பலாம்.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API அடுக்குகள்</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST நெறிமுறை</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">கிளவுட் டெர்மினல்</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">இயக்க சூழல்</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">தொடங்கு</div>
      <div class="hx-gcTitle">விரைவுத் தொடக்கம்</div>
      <p class="hx-gcDesc">10 நிமிடங்களில் உங்கள் முதல் திட்டத்தை உருவாக்கலாம். MT5-உடன் இணைந்து, கணக்கு இருப்பைப் பார்த்து, ஒரு வர்த்தகத்தைச் செய்துபாருங்கள்.</p>
      <div class="hx-gcCount">10 நிமிடம் · செய்முறை</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">கற்க</div>
      <div class="hx-gcTitle">தொடங்குதல்</div>
      <p class="hx-gcDesc">SDK-ஐ நிறுவி, இணைப்பை அமைத்து, அதன் மூன்று அடுக்குகளையும் அறிந்துகொள்ளுங்கள்.</p>
      <div class="hx-gcCount">நிறுவல் · கண்ணோட்டம்</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">கட்டமைப்பு</div>
      <div class="hx-gcTitle">திட்ட வரைபடம்</div>
      <p class="hx-gcDesc">MT5Account, MT5Service, MT5Sugar ஆகிய மூன்று அடுக்குகளும் எப்படி இணைந்து செயல்படுகின்றன என்பதைப் பாருங்கள்.</p>
      <div class="hx-gcCount">அமைப்பு · அடுக்குகள்</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">துணைக் கருவிகள்</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">ஒரு கணக்கின் வர்த்தகங்களை மற்ற கணக்குகளில் நகலெடுக்க PyMT5-ஐ PyCopier உடன் எப்படிப் பயன்படுத்துவது என்று பாருங்கள்.</p>
      <div class="hx-gcCount">முதன்மைக் கணக்கிலிருந்து பின்தொடரும் கணக்குகளுக்கு</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">குறிப்பு · கீழ்நிலை</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">நேரடி gRPC / protobuf அடுக்கு. ஒவ்வொரு கோரிக்கையையும் பதிலையும் நேரடியாகக் கையாளலாம்.</p>
      <div class="hx-gcCount">மூல gRPC · முழு கட்டுப்பாடு</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">குறிப்பு · நடுநிலை</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account-இன் செயல்பாடுகளை Python வகைகளுடனும் அழைக்க எளிய முறைகளுடனும் வழங்கும் அடுக்கு.</p>
      <div class="hx-gcCount">30–50% குறைவான நிரல் குறியீடு</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">குறிப்பு · உயர்நிலை</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ஒரே வரியில் அழைக்கக்கூடிய செயல்பாடுகள், ஆபத்துக்கு ஏற்ப வர்த்தக அளவைக் கணக்கிடும் வசதி, பயன்படுத்தத் தயாரான இயல்புநிலை மதிப்புகள்.</p>
      <div class="hx-gcCount">ஒரே வரியில் அழைப்பு · ஆபத்துக்கு ஏற்ப அளவு</div>
    </div>
  </a>

</div>

</div>
