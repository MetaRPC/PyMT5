---
hide:
  - navigation
  - toc
---

# ເອກະສານ PyMT5 SDK

> ℹ️ **Account ID / Session ID**: ເມື່ອເຊື່ອມຕໍ່ຜ່ານ `Connect` / `ConnectEx` MetaRPC ຈະສ້າງ GUID ຂອງເຊສຊັນເທີມິນອນໂດຍອັດຕະໂນມັດ ແລະສົ່ງກັບໃນ `terminalInstanceGuid`. ບໍ່ຈຳເປັນຕ້ອງເອີ້ນ `GetId` ຫຼືໃຫ້ header `id` ກ່ອນເຊື່ອມຕໍ່. ການເອີ້ນຕໍ່ໆໄປ (ເຊັ່ນ ການສະໝັກຮັບ ຫຼືຄຳສັ່ງຊື້ຂາຍ) ຈະໃຊ້ ID ເຊສຊັນນີ້ໂດຍອັດຕະໂນມັດ.

!!! info "ໃຊ້ SDK ຂອງ MT5 ຮ່ວມກັບ MetaRPC"

    MetaRPC ໃຫ້ API ແລະໂຄງສ້າງເທີມິນອນທີ່ໂຮສໃຫ້ນັກພັດທະນາ. ທ່ານສ້າງໂປຣແກຣມລູກຂ່າຍຢູ່ Windows, macOS ຫຼື Linux; ບັນຊີໂບຣກເກີ ແລະການຕັດສິນໃຈເທຣດຍັງເປັນຂອງທ່ານ.

    ເລີ່ມຈາກຄູ່ມືຕັ້ງຄ່າ API, ລອງພື້ນທີ່ທົດລອງໃນບຣາວເຊີ, ຫຼືເຊື່ອມຂະບວນການສຳເນົາຄຳສັ່ງ.

    [ການຕັ້ງຄ່າ API ແລະລາຄາ](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [ລອງພື້ນທີ່ທົດລອງຂອງ API](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [ເບິ່ງການສຳເນົາຄຳສັ່ງ](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[ອ່ານສະຫຼຸບບັນຊີ MT5 ດ້ວຍ Python](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) ຜ່ານ REST. ຕົວຢ່າງແຍກນີ້ຕ້ອງການເທີມິນອນດີໂມທີ່ເຊື່ອມຕໍ່ແລ້ວ. ເກັບຄີ API ໄວ້ໃນເຊີບເວີຂອງທ່ານ.

<details>
<summary>ບົດສອນ ແລະ ວິດີໂອສາທິດ MT5 — ວິດີໂອພາສາອັງກິດ</summary>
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
<summary>ຕົວຢ່າງອ່ານຢ່າງດຽວ 16 ພາສາ</summary>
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
  <p class="hx-sub">Python SDK ຄົບຖ້ວນສຳລັບການເທຣດອັດຕະໂນມັດ MetaTrader 5 ຜ່ານ gRPC &amp; REST — ເຊື່ອມຕໍ່, ສະຕຣີມ tick ສົດ ແລະດຳເນີນການເທຣດຈາກແອັບ Python ໃດກໍໄດ້.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">ຊັ້ນ API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ ໂປຣໂຕຄໍ REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">ເທີມິນອນຄລາວ</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">runtime</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ເລີ່ມຕົ້ນ</div>
      <div class="hx-gcTitle">ເລີ່ມໄວ</div>
      <p class="hx-gcDesc">ໂປຣເຈັກທຳອິດຂອງທ່ານຈາກສູນໃນ 10 ນາທີ. ເຊື່ອມຕໍ່, ອ່ານຍອດເງິນ, ວາງຄຳສັ່ງເທຣດ.</p>
      <div class="hx-gcCount">10 ນາທີ · ລົງມື</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ຮຽນຮູ້</div>
      <div class="hx-gcTitle">ເລີ່ມຕົ້ນໃຊ້</div>
      <p class="hx-gcDesc">ມາໃໝ່ບໍ? ເລີ່ມຈາກການຕິດຕັ້ງ, ການຕັ້ງຄ່າ ແລະພາບລວມໂຄງສ້າງ SDK.</p>
      <div class="hx-gcCount">ຕິດຕັ້ງ · ພາບລວມ</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ສະຖາປັດຕະຍະກຳ</div>
      <div class="hx-gcTitle">ແຜນຜັງໂປຣເຈັກ</div>
      <p class="hx-gcDesc">ພາບລວມສະຖາປັດຕະຍະກຳ — ຊັ້ນຕ່ຳ, ກາງ ແລະ sugar ປະກອບກັນແນວໃດ.</p>
      <div class="hx-gcCount">ໂຄງສ້າງ · ຊັ້ນ</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ລະບົບນິເວດ</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">ສະທ້ອນຍຸດທະສາດລະຫວ່າງບັນຊີ — PyMT5 ຈັບຄູ່ກັບ PyCopier ແນວໃດ (master → followers).</p>
      <div class="hx-gcCount">copier · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ອ້າງອີງ · ຊັ້ນຕ່ຳ</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">ຊັ້ນ gRPC / protobuf ໂດຍກົງ. ຄວບຄຸມສູງສຸດທຸກຄຳຮ້ອງຂໍ ແລະການຕອບກັບ.</p>
      <div class="hx-gcCount">gRPC ດິບ · ຄວບຄຸມເຕັມ</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ອ້າງອີງ · ຊັ້ນກາງ</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">wrapper ສະອາດເທິງ MT5Account ດ້ວຍຊະນິດ Python ພື້ນເມືອງ ແລະເມັດທອດສະດວກ.</p>
      <div class="hx-gcCount">ໂຄດໜ້ອຍລົງ 30–50%</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ອ້າງອີງ · ຊັ້ນສູງ</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">ການດຳເນີນງານແຖວດຽວ, ການກຳນົດຂະໜາດຕາມຄວາມສ່ຽງ ແລະຄ່າເລີ່ມຕົ້ນອັດສະລິຍະ.</p>
      <div class="hx-gcCount">ແຖວດຽວ · ຕາມຄວາມສ່ຽງ</div>
    </div>
  </a>

</div>

</div>
