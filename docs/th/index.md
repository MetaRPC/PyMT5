---
hide:
  - navigation
  - toc
---

# เอกสาร PyMT5 SDK

> ℹ️ **Account ID / Session ID**: เมื่อเชื่อมต่อผ่าน `Connect` / `ConnectEx` MetaRPC จะสร้าง GUID เซสชันของเทอร์มินัลโดยอัตโนมัติและส่งคืนใน `terminalInstanceGuid` ไม่จำเป็นต้องเรียก `GetId` หรือส่งเฮดเดอร์ `id` ก่อนเชื่อมต่อ การเรียกครั้งต่อ ๆ ไป (เช่น การสมัครรับข้อมูลหรือคำสั่งซื้อขาย) จะใช้ ID เซสชันนี้โดยอัตโนมัติ

!!! info "ใช้ SDK ของ MT5 ร่วมกับ MetaRPC"

    MetaRPC มี API และโครงสร้างเทอร์มินัลที่โฮสต์ให้สำหรับนักพัฒนา คุณสร้างไคลเอนต์บน Windows, macOS หรือ Linux ส่วนบัญชีโบรกเกอร์และการตัดสินใจเทรดยังเป็นของคุณ

    เริ่มจากคู่มือตั้งค่า API ลองพื้นที่ทดลองในเบราว์เซอร์ หรือเชื่อมขั้นตอนคัดลอกคำสั่ง

    [ตั้งค่า API และราคา](https://mrpc.pro/start/api?lang=th&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [ลองพื้นที่ทดลองของ API](https://mrpc.pro/api?lang=th&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [ดูการคัดลอกคำสั่ง](https://mrpc.pro/start/copier?lang=th&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[อ่านสรุปบัญชี MT5 ด้วย Python](https://mrpc.pro/sdks/python?lang=th&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_th&platform=mt5#request) ผ่าน REST ตัวอย่างแยกนี้ต้องมีเทอร์มินัลเดโมที่เชื่อมต่อแล้ว เก็บคีย์ API ไว้บนเซิร์ฟเวอร์ของคุณ

<details>
<summary>บทแนะนำและวิดีโอสาธิต MT5</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_th">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>ตัวอย่างแบบอ่านอย่างเดียว 16 ภาษา</summary>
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
  <p class="hx-sub">Python SDK ครบวงจรสำหรับการเทรดอัตโนมัติบน MetaTrader 5 ผ่าน gRPC &amp; REST — เชื่อมต่อ สตรีมราคาสด และดำเนินการเทรดจากแอป Python ใดก็ได้</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">เลเยอร์ API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ โปรโตคอล REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">เทอร์มินัลคลาวด์</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">รันไทม์</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">เริ่มต้น</div>
      <div class="hx-gcTitle">เริ่มอย่างรวดเร็ว</div>
      <p class="hx-gcDesc">โปรเจกต์แรกของคุณจากศูนย์ใน 10 นาที เชื่อมต่อ อ่านยอดเงิน และวางคำสั่งเทรด</p>
      <div class="hx-gcCount">10 นาที · ลงมือทำ</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">เรียนรู้</div>
      <div class="hx-gcTitle">เริ่มต้นใช้งาน</div>
      <p class="hx-gcDesc">เพิ่งมาที่นี่? เริ่มจากการติดตั้ง การตั้งค่า และภาพรวมโครงสร้างของ SDK</p>
      <div class="hx-gcCount">ติดตั้ง · ภาพรวม</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">สถาปัตยกรรม</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">ภาพรวมสถาปัตยกรรม — เลเยอร์ระดับล่าง กลาง และ sugar ทำงานร่วมกันอย่างไร</p>
      <div class="hx-gcCount">โครงสร้าง · เลเยอร์</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">ระบบนิเวศ</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">มิเรอร์กลยุทธ์ข้ามบัญชี — PyMT5 จับคู่กับ PyCopier อย่างไร (master → followers)</p>
      <div class="hx-gcCount">ตัวคัดลอก · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">อ้างอิง · ระดับล่าง</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">เลเยอร์ gRPC / protobuf โดยตรง ควบคุมทุก request และการตอบกลับได้สูงสุด</p>
      <div class="hx-gcCount">gRPC ดิบ · ควบคุมเต็มที่</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">อ้างอิง · ระดับกลาง</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">แรปเปอร์ที่สะอาดบน MT5Account พร้อมชนิดข้อมูล Python ดั้งเดิมและเมธอดที่สะดวก</p>
      <div class="hx-gcCount">โค้ดน้อยลง 30–50%</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">อ้างอิง · ระดับสูง</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">การทำงานบรรทัดเดียว การกำหนดขนาดตามความเสี่ยง และค่าเริ่มต้นอัจฉริยะ</p>
      <div class="hx-gcCount">บรรทัดเดียว · ตามความเสี่ยง</div>
    </div>
  </a>

</div>

</div>
