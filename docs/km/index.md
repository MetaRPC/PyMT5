---
hide:
  - navigation
  - toc
---

# ឯកសារ PyMT5 SDK

> ℹ️ **Account ID / Session ID**: ពេលតភ្ជាប់តាមរយៈ `Connect` / `ConnectEx` MetaRPC បង្កើត GUID នៃសម័យស្ថានីយដោយស្វ័យប្រវត្តិ ហើយត្រឡប់វាក្នុង `terminalInstanceGuid`។ មិនចាំបាច់ហៅ `GetId` ឬផ្តល់ header `id` មុនពេលតភ្ជាប់ឡើយ។ ការហៅបន្ទាប់ (ដូចជាការជាវ ឬសំណើ order) ប្រើ ID សម័យនេះដោយស្វ័យប្រវត្តិ។

!!! info "ប្រើ SDK របស់ MT5 ជាមួយ MetaRPC"

    MetaRPC ផ្តល់ API និងហេដ្ឋារចនាសម្ព័ន្ធទែមីណាល់ដែលបង្ហោះសម្រាប់អ្នកអភិវឌ្ឍន៍។ អ្នកបង្កើតកម្មវិធីភ្ញៀវនៅលើ Windows, macOS ឬ Linux។ គណនីឈ្មួញកណ្តាល និងការសម្រេចជួញដូរនៅតែជារបស់អ្នក។

    ចាប់ផ្តើមពីមគ្គុទ្ទេសក៍រៀបចំ API សាកល្បងកន្លែងសាកល្បងក្នុងកម្មវិធីរុករក ឬភ្ជាប់លំហូរចម្លងការជួញដូរ។

    [ការរៀបចំ API និងតម្លៃ](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [សាកល្បងកន្លែងសាកល្បងរបស់ API](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [មើលការចម្លងការជួញដូរ](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[អានសង្ខេបគណនី MT5 ជា Python](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) តាម REST។ ឧទាហរណ៍ដាច់ដោយឡែកនេះត្រូវការទែមីណាល់សាកល្បងដែលបានភ្ជាប់រួច។ ទុកសោ API នៅលើម៉ាស៊ីនមេរបស់អ្នក។

<details>
<summary>មេរៀន និងវីដេអូបង្ហាញ MT5 — វីដេអូជាភាសាអង់គ្លេស</summary>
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
<summary>ឧទាហរណ៍អានតែប៉ុណ្ណោះជា ១៦ ភាសា</summary>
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
  <p class="hx-sub">Python SDK ពេញលេញសម្រាប់ស្វ័យប្រវត្តិកម្មនៃការជួញដូរ MetaTrader 5 តាមរយៈ gRPC &amp; REST — តភ្ជាប់ stream tick ភ្លាម និងដាក់ order ពីកម្មវិធី Python ណាមួយ។</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">ស្រទាប់ API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ ពិធីការ REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">ស្ថានីយ cloud</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ចាប់ផ្តើម</div>
      <div class="hx-gcTitle">ចាប់ផ្តើមរហ័ស</div>
      <p class="hx-gcDesc">គម្រោងដំបូងរបស់អ្នកពីសូន្យក្នុង ១០ នាទី។ តភ្ជាប់ អានសមតុល្យ ដាក់ order។</p>
      <div class="hx-gcCount">១០ នាទី · អនុវត្ត</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">រៀន</div>
      <div class="hx-gcTitle">ចាប់ផ្តើម</div>
      <p class="hx-gcDesc">ថ្មីនៅទីនេះ? ចាប់ផ្តើមជាមួយការដំឡើង ការកំណត់ និងទិដ្ឋភាពរួមនៃរចនាសម្ព័ន្ធ SDK។</p>
      <div class="hx-gcCount">ដំឡើង · ទិដ្ឋភាពរួម</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ស្ថាបត្យកម្ម</div>
      <div class="hx-gcTitle">ផែនទីគម្រោង</div>
      <p class="hx-gcDesc">ទិដ្ឋភាពរួមនៃស្ថាបត្យកម្ម — ស្រទាប់ទាប កណ្តាល និង sugar ភ្ជាប់គ្នាយ៉ាងណា។</p>
      <div class="hx-gcCount">រចនាសម្ព័ន្ធ · ស្រទាប់</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ប្រព័ន្ធអេកូ</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">ឆ្លុះយុទ្ធសាស្ត្ររវាងគណនី — PyMT5 ផ្គូផ្គងនឹង PyCopier យ៉ាងណា (master → followers)។</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ឯកសារយោង · កម្រិតទាប</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">ស្រទាប់ gRPC / protobuf ដោយផ្ទាល់។ ការគ្រប់គ្រងអតិបរមាលើរាល់សំណើ និងការឆ្លើយតប។</p>
      <div class="hx-gcCount">gRPC ដើម · គ្រប់គ្រងពេញលេញ</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ឯកសារយោង · កម្រិតកណ្តាល</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">wrapper ស្អាតលើ MT5Account ជាមួយប្រភេទ Python ដើម និងវិធីងាយស្រួល។</p>
      <div class="hx-gcCount">កូដតិច ៣០–៥០%</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ឯកសារយោង · កម្រិតខ្ពស់</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ប្រតិបត្តិការមួយជួរ ការកំណត់ទំហំតាមហានិភ័យ និងលំនាំដើមដែលគិតរួច សម្រាប់យុទ្ធសាស្ត្ររហ័ស។</p>
      <div class="hx-gcCount">មួយជួរ · តាមហានិភ័យ</div>
    </div>
  </a>

</div>

</div>
