# กลยุทธ์ — ภาพรวมหลัก

> หน้านี้ช่วยให้เริ่มต้นได้อย่างรวดเร็ว: PyMT5 SDK มี orchestrator อะไรบ้าง ควรเลือกตัวไหน เรียกใช้อย่างไร และมีลิงก์ไปยังรายละเอียดของทุกกลยุทธ์

---

!!! warning "ใช้เพื่อการศึกษาและสาธิตเท่านั้น"
    orchestrator ทุกตัวในหน้านี้เป็น **ตัวอย่างสำหรับสาธิต** API ของ PyMT5 และใช้เป็นแม่แบบสำหรับสร้างกลยุทธ์ของคุณเอง ตัวอย่างเหล่านี้ **ยังไม่พร้อมใช้ในระบบจริง**: การวิเคราะห์ตลาดทำอย่างเรียบง่าย มาตรการควบคุมความเสี่ยงมีจำกัด และ ตรรกะการส่งคำสั่งยังเป็นพื้นฐาน (ไม่มีการจัดการ slippage หรือการตรวจจับสภาวะตลาดที่ไม่เอื้ออำนวย)

    **ใช้เฉพาะบัญชี demo เท่านั้น** ก่อนใช้งานจริง ให้ทำความเข้าใจโค้ดทุกบรรทัด ทำ backtest และ forward-test บนบัญชี demo เป็นเวลานาน เพิ่มระบบจัดการความเสี่ยงจริง รวมถึง monitoring และ alerting การเทรดมีความเสี่ยงที่จะขาดทุนสูง คุณต้องรับผิดชอบต่อการตัดสินใจของตนเอง

---

## Orchestrator ที่มีให้

ตัวอย่างทั้งห้าอยู่ใน [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) และเรียกใช้ได้จากเมนูแบบโต้ตอบ (`examples/main.py`)

| # | กลยุทธ์ | ทำอะไร | เหมาะกับ | คำสั่งเรียกใช้ |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | เลื่อน stop-loss ตามหลังสถานะที่กำไร และปิดสถานะอัตโนมัติเมื่อการเทรดหยุดนิ่งหรือขาดทุน | ปล่อยให้กำไรเติบโตพร้อมควบคุมความเสี่ยง | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | เพิ่ม volume ตามระดับราคา — แบบ pyramiding หรือ averaging — ภายใต้เพดาน volume | เพิ่มขนาดสถานะทีละขั้น | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | วาง grid ของ pending order และตั้งระดับใหม่เมื่อ order ถูกเปิดใช้งาน | ตลาดที่แกว่งตัวในกรอบ | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | ดูแลความเสี่ยงทั้งบัญชี และปิดทุกสถานะเมื่อเกินขีดจำกัด | ปกป้องบัญชี | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | รักษาสัดส่วนการจัดสรรของหลาย symbol ให้ตรงตามเป้าหมาย | พอร์ตที่มีหลาย symbol | `python main.py rebalancer` |

## เลือกตามเป้าหมาย

- **ปกป้องสถานะที่กำลังทำกำไร** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **เพิ่มขนาดสถานะทีละขั้น** → [Position Scaler](Orchestrators/PositionScaler.md)
- **เทรดในกรอบราคาอัตโนมัติ** → [Grid Trader](Orchestrators/GridTrader.md)
- **บังคับใช้ขีดจำกัดความเสี่ยงระดับบัญชี** → [Risk Manager](Orchestrators/RiskManager.md)
- **ถือหลาย symbol ในสัดส่วนคงที่** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Orchestrator ทำงานร่วมกับ SDK อย่างไร

Orchestrator อยู่เหนือ API ทั้งสามชั้น โดยเป็น Python class ทั่วไปที่สั่งงาน `MT5Service` และ `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, รับ position P&L stream, ตัดสินใจ และส่งคำสั่งเทรด
        ▼
MT5Sugar      helper ระดับ high-level  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade         (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    gRPC ระดับ low-level
```

Orchestrator แต่ละตัวทำงานแบบ **async** ติดตามสถานะผ่าน streaming method (ส่วนใหญ่ใช้ `stream_position_profits()`) และปิดการทำงานอย่างเรียบร้อยเมื่อกด `Ctrl+C` ผ่าน cancellation event ดูรายละเอียดรูปแบบ streaming ได้ที่ [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md)

## รูปแบบการเรียกใช้ทั่วไป

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) เชื่อมต่อ
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) ตั้งค่าและเรียกใช้ orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) ยกเลิกการเชื่อมต่อ
    await account.disconnect()

asyncio.run(main())
```

วิธีทดลองที่เร็วที่สุดคือใช้เมนู:

```bash
cd examples
python main.py              # เมนูแบบโต้ตอบ
python main.py trailing     # หรือเรียกใช้โดยตรง: trailing / scaler / grid / risk / rebalancer
```

## พฤติกรรมที่ใช้ร่วมกัน

- **ปลอดภัยสำหรับ demo:** แต่ละตัวอย่างเปิดสถานะทดสอบขนาดเล็กของตัวเอง และปิด **เฉพาะสถานะเหล่านั้น** เมื่อจบการทำงาน
- **Pips กับ points:** คำนวณขนาด pip ตาม symbol (สำหรับ symbol แบบ 3/5 หลัก 1 pip = 10 points)
- **Dry run:** orchestrator ส่วนใหญ่รองรับ `dry_run=True` เพื่อบันทึกการเทรดที่ตั้งใจจะทำ โดยไม่ส่งคำสั่งไปยังบัญชี
- **หยุดอย่างเรียบร้อย:** `Ctrl+C` จะยกเลิก stream และ cleanup pending order/position

---

## เอกสารที่เกี่ยวข้อง

- [MT5Account — ภาพรวมหลัก](../MT5Account/MT5Account.Master.Overview.md) — gRPC API ระดับ low-level
- [MT5Service](../MT5Service/MT5Service.Overview.md) — เมธอดของ wrapper ที่ระบุชนิดข้อมูล
- [MT5Sugar — ภาพรวมหลัก](../MT5Sugar/MT5Sugar.Master.Overview.md) — helper ระดับ high-level
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subscriptions และ cancellation
- [Sync กับ Async](../All_Guides/SYNC_VS_ASYNC.md) — รูปแบบการทำงานแบบ async
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — เขียนกลยุทธ์ของคุณเอง

## ไปยังหัวข้อ

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
