---
hide:
  - navigation
  - toc
---

# ເອກະສານ PyMT5 SDK

> ℹ️ **Account ID / Session ID**: ເມື່ອເຊື່ອມຕໍ່ຜ່ານ `Connect` / `ConnectEx` MetaRPC ຈະສ້າງ GUID ຂອງເຊສຊັນເທີມິນອນໂດຍອັດຕະໂນມັດ ແລະສົ່ງກັບໃນ `terminalInstanceGuid`. ບໍ່ຈຳເປັນຕ້ອງເອີ້ນ `GetId` ຫຼືໃຫ້ header `id` ກ່ອນເຊື່ອມຕໍ່. ການເອີ້ນຕໍ່ໆໄປ (ເຊັ່ນ ການສະໝັກຮັບ ຫຼືຄຳສັ່ງຊື້ຂາຍ) ຈະໃຊ້ ID ເຊສຊັນນີ້ໂດຍອັດຕະໂນມັດ.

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
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">ມາໃໝ່ບໍ? ເລີ່ມຈາກການຕິດຕັ້ງ, ການຕັ້ງຄ່າ ແລະພາບລວມໂຄງສ້າງ SDK.</p>
      <div class="hx-gcCount">ຕິດຕັ້ງ · ພາບລວມ</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ສະຖາປັດຕະຍະກຳ</div>
      <div class="hx-gcTitle">Project Map</div>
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
