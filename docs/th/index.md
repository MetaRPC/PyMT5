---
hide:
  - navigation
  - toc
---

# เอกสาร PyMT5 SDK

> ℹ️ **Account ID / Session ID**: เมื่อเชื่อมต่อผ่าน `Connect` / `ConnectEx` MetaRPC จะสร้าง GUID เซสชันของเทอร์มินัลโดยอัตโนมัติและส่งคืนใน `terminalInstanceGuid` ไม่จำเป็นต้องเรียก `GetId` หรือส่งเฮดเดอร์ `id` ก่อนเชื่อมต่อ การเรียกครั้งต่อ ๆ ไป (เช่น การสมัครรับข้อมูลหรือคำสั่งซื้อขาย) จะใช้ ID เซสชันนี้โดยอัตโนมัติ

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
