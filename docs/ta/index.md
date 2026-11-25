---
hide:
  - navigation
  - toc
---

# PyMT5 SDK ஆவணம்

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx` வழியாக இணைக்கும்போது, MetaRPC தானாகவே ஒரு டெர்மினல் அமர்வு GUID-ஐ உருவாக்கி `terminalInstanceGuid`-இல் திருப்பி அனுப்புகிறது. இணைப்பதற்கு முன் `GetId`-ஐ அழைக்கவோ `id` தலைப்பை வழங்கவோ தேவையில்லை. அடுத்த அழைப்புகள் (சந்தாக்கள் அல்லது ஆர்டர் கோரிக்கைகள் போன்றவை) இந்த அமர்வு ID-ஐ தானாகப் பயன்படுத்தும்.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST வழியாக MetaTrader 5 வர்த்தக தானியக்கத்திற்கான முழுமையான Python SDK — எந்த Python பயன்பாட்டிலிருந்தும் இணைக்கவும், நேரடி டிக்குகளை ஸ்ட்ரீம் செய்யவும், வர்த்தகங்களை நிறைவேற்றவும்.</p>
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
      <p class="hx-gcDesc">பூஜ்ஜியத்திலிருந்து உங்கள் முதல் திட்டம் 10 நிமிடத்தில். இணைக்கவும், இருப்பை படிக்கவும், வர்த்தகம் செய்யவும்.</p>
      <div class="hx-gcCount">10 நிமிடம் · செய்முறை</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">கற்க</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">புதியவரா? நிறுவல், கட்டமைப்பு மற்றும் SDK அமைப்பின் கண்ணோட்டத்துடன் தொடங்குங்கள்.</p>
      <div class="hx-gcCount">நிறுவல் · கண்ணோட்டம்</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">கட்டமைப்பு</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">கட்டமைப்பு கண்ணோட்டம் — கீழ், நடு மற்றும் sugar அடுக்குகள் எப்படி இணைகின்றன.</p>
      <div class="hx-gcCount">அமைப்பு · அடுக்குகள்</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">சுற்றுச்சூழல்</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">கணக்குகளுக்கு இடையே ஒரு உத்தியை மிரர் செய்யுங்கள் — PyMT5, PyCopier உடன் எப்படி இணைகிறது (master → followers).</p>
      <div class="hx-gcCount">காப்பியர் · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">குறிப்பு · கீழ்நிலை</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">நேரடி gRPC / protobuf அடுக்கு. ஒவ்வொரு கோரிக்கை மற்றும் பதிலிலும் அதிகபட்ச கட்டுப்பாடு.</p>
      <div class="hx-gcCount">மூல gRPC · முழு கட்டுப்பாடு</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">குறிப்பு · நடுநிலை</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account மீது தூய்மையான ராப்பர், நேட்டிவ் Python வகைகள் மற்றும் வசதியான முறைகளுடன்.</p>
      <div class="hx-gcCount">30–50% குறைந்த குறியீடு</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">குறிப்பு · உயர்நிலை</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ஒருவரி செயல்பாடுகள், ரிஸ்க் அடிப்படையிலான அளவீடு மற்றும் ஸ்மார்ட் இயல்புநிலைகள்.</p>
      <div class="hx-gcCount">ஒருவரி · ரிஸ்க் அடிப்படையில்</div>
    </div>
  </a>

</div>

</div>
