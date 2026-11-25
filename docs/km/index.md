---
hide:
  - navigation
  - toc
---

# ឯកសារ PyMT5 SDK

> ℹ️ **Account ID / Session ID**: ពេលតភ្ជាប់តាមរយៈ `Connect` / `ConnectEx` MetaRPC បង្កើត GUID នៃសម័យស្ថានីយដោយស្វ័យប្រវត្តិ ហើយបញ្ជូនវាត្រឡប់ក្នុង `terminalInstanceGuid`។ មិនចាំបាច់ហៅ `GetId` ឬផ្តល់ header `id` មុនពេលតភ្ជាប់ឡើយ។ ការហៅបន្តបន្ទាប់ (ដូចជាការជាវ ឬសំណើបញ្ជាទិញ) ប្រើ ID សម័យនេះដោយស្វ័យប្រវត្តិ។

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Python SDK ពេញលេញសម្រាប់ស្វ័យប្រវត្តិកម្មនៃការជួញដូរ MetaTrader 5 តាមរយៈ gRPC &amp; REST — តភ្ជាប់ ស្ទ្រីម tick ផ្ទាល់ និងប្រតិបត្តិការជួញដូរពីកម្មវិធី Python ណាមួយ។</p>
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
      <p class="hx-gcDesc">គម្រោងដំបូងរបស់អ្នកពីសូន្យក្នុង ១០ នាទី។ តភ្ជាប់ អានសមតុល្យ ដាក់ការជួញដូរ។</p>
      <div class="hx-gcCount">១០ នាទី · អនុវត្ត</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">រៀន</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">ថ្មីនៅទីនេះ? ចាប់ផ្តើមជាមួយការដំឡើង ការកំណត់ និងទិដ្ឋភាពរួមនៃរចនាសម្ព័ន្ធ SDK។</p>
      <div class="hx-gcCount">ដំឡើង · ទិដ្ឋភាពរួម</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ស្ថាបត្យកម្ម</div>
      <div class="hx-gcTitle">Project Map</div>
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
      <p class="hx-gcDesc">wrapper ស្អាតនៅលើ MT5Account ជាមួយប្រភេទ Python ដើម និងវិធីសាស្ត្រងាយស្រួល។</p>
      <div class="hx-gcCount">កូដតិច ៣០–៥០%</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ឯកសារយោង · កម្រិតខ្ពស់</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ប្រតិបត្តិការមួយជួរ ការកំណត់ទំហំតាមហានិភ័យ និងលំនាំដើមឆ្លាតវៃ។</p>
      <div class="hx-gcCount">មួយជួរ · តាមហានិភ័យ</div>
    </div>
  </a>

</div>

</div>
