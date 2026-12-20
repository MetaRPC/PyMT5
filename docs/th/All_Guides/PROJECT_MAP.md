# 🗺️ แผนผังโปรเจกต์ PyMT5

> ภาพรวมทั้งโปรเจกต์ในรูปแบบแผนผังพร้อมคำอธิบายและลิงก์ **ลิงก์จะชี้ไปยังหน้าภาพรวมของแต่ละส่วนเท่านั้น ไม่ชี้ไปยังหน้าเมธอดรายตัว** — เปิดหน้าภาพรวมเพื่อดูเมธอดภายในส่วนนั้น

---

## 🧱 สถาปัตยกรรมสามชั้น

PyMT5 ประกอบด้วยสามชั้นที่แยกจากกัน โค้ดของคุณสามารถเริ่มใช้งานได้จากทุกชั้น

| Layer | Source | ทำหน้าที่อะไร | Overview |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | เมธอดใช้งานสะดวกที่ต่อยอดจาก Service: คำนวณขนาดตามความเสี่ยง ปรับราคา/ปริมาณให้ตรงรูปแบบ มี helper สำหรับระยะ offset เป็น point และปิด/ยกเลิกหลายรายการพร้อมกัน | [ภาพรวม MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | facade แบบมีชนิดข้อมูลชัดเจน: ใช้ signature ที่เข้าใจง่ายและคืนข้อมูล Python ที่พร้อมใช้งาน (ไม่ใช่ proto ดิบ) เป็นชั้นที่โค้ดส่วนใหญ่ใช้ | [ภาพรวม MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | gRPC ระดับ low-level: proto request/reply, การเชื่อมต่อ/session, auto-reconnect และ streaming ส่วนอื่นทั้งหมดสร้างต่อยอดจากชั้นนี้ | [ภาพรวม MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
โค้ดของคุณ  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC gateway → MT5 terminal
```

---

## 🌳 โครงสร้าง repository

- **`PyMT5/`** — โฟลเดอร์รากของ repository (มีตัวอย่าง/โปรเจกต์สาธิต ส่วน SDK อยู่ในแพ็กเกจ `pymt5` ที่ import ได้)
  - **`src/pymt5/`** — แพ็กเกจที่คุณ `import`
    - `mt5_service.py` — ซอร์สของ **Layer 2** → [ภาพรวม MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — ซอร์สของ **Layer 3** → [ภาพรวม MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — gRPC ชั้น low-level
    - `mt5_account.py` — ซอร์สของ **Layer 1** → [ภาพรวม MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py` และ helper สำหรับการเชื่อมต่อกับ retry
    - `*_pb2.py` / `*_pb2_grpc.py` — gRPC / protobuf stubs ที่สร้างขึ้นอัตโนมัติ (สัญญาข้อมูลดิบ)
  - **`examples/`** — ตัวอย่างที่เรียกใช้ได้ (เมนูเรียงตามหมายเลข) เปิดจาก `main.py`
    - `main.py` — เมนูโต้ตอบ / CLI runner → [เริ่มต้นใช้งาน](GETTING_STARTED.md)
    - **`0_common/`** — helper ที่ใช้ร่วมกัน (`demo_helpers.py`, `progress_bar.py`) และ `settings.json` (ข้อมูลเข้าสู่ระบบ MT5 ของคุณ) · protobuf inspector (16) → [คู่มือ Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [ภาพรวม MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [ภาพรวม MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [ภาพรวม MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [ภาพรวม Strategies](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode Sandbox](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — เว็บไซต์เอกสารนี้ (ดูแผนผังด้านล่าง)
  - **`tests/`** — unit tests
  - `mkdocs.yml` — การตั้งค่าเว็บไซต์เอกสาร · `.github/workflows/` — CI

---

## 📚 โครงสร้างเอกสาร

- **`docs/`**
  - [หน้าแรก](../index.md) — หน้าเริ่มต้น
  - **`All_Guides/`** — คู่มือต่าง ๆ (เริ่มต้นใช้งาน, Your First Project, Glossary, Sync vs Async, gRPC Streaming, ENUMs, Return Codes ฯลฯ); ดูได้จากเมนูด้านซ้ายหรือ [เว็บไซต์เอกสาร](https://metarpc.github.io/PyMT5/)
  - **`MT5Account/`** — เอกสาร gRPC ระดับ low-level → [ภาพรวม](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(ภายในมีหน้ารายเมธอด)*
  - **`MT5Service/`** — เอกสาร typed facade → [ภาพรวม](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(ภายในมีหน้ารายเมธอด)*
  - **`MT5Sugar/`** — เอกสาร API ที่ใช้งานสะดวก → [ภาพรวม](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(ภายในมีหน้ารายเมธอด)*
  - **`Strategies/`** — orchestrator ทั้งห้ารายการ → [ภาพรวม](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(ภายในมีหน้าแยกตามกลยุทธ์)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — ไฟล์ประกอบและธีม

> โฟลเดอร์ `MT5Account/`, `MT5Service/`, `MT5Sugar/` และ `Strategies/` มีหน้าแยกตามเมธอด/กลยุทธ์ แผนผังนี้ตั้งใจลิงก์ไปยัง **หน้าภาพรวม** เท่านั้น เพราะแต่ละหน้าภาพรวมทำหน้าที่เป็นสารบัญสำหรับหน้าเนื้อหารายละเอียดของส่วนนั้น

---

## 🎯 ควรใช้ชั้นไหน?

- **แอปเทรดส่วนใหญ่ → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/).** การคำนวณขนาดตามความเสี่ยงและการปรับค่าอัตโนมัติช่วยป้องกันการถูกปฏิเสธคำสั่งเพราะราคาไม่ตรงกับ quote หรือปริมาณไม่ถูกต้อง
- **การส่งคำสั่งแบบกำหนดเอง → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/).** ใช้ typed calls เมื่อคุณจัดการการคำนวณขนาดและการปรับค่าเอง
- **การควบคุมระดับ protocol → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/).** ใช้โครงสร้าง proto ดิบและ streams
