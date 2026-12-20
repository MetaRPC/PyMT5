---
hide:
  - navigation
  - toc
---

# PyMT5 SDK ஆவணங்கள்

> ℹ️ **கணக்கு ID / அமர்வு ID**: `Connect` / `ConnectEx` வழியாக இணைக்கும்போது, MetaRPC தானாகவே terminal அமர்வுக்கான GUID-ஐ உருவாக்கி `terminalInstanceGuid` புலத்தில் அனுப்புகிறது. இணைப்பதற்கு முன் `GetId`-ஐ அழைக்கவோ `id` header-ஐ அனுப்பவோ தேவையில்லை. அடுத்த அழைப்புகள் (சந்தாக்கள் அல்லது ஆர்டர் கோரிக்கைகள் போன்றவை) இந்த அமர்வு ID-ஐ தானாகப் பயன்படுத்தும்.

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
