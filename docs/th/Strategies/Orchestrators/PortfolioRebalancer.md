# Orchestrator สำหรับปรับสมดุล Portfolio

> รักษาสัดส่วนของ portfolio ที่มีหลาย symbol ให้ตรงตามเป้าหมาย โดยคำนวณขนาด position จาก equity ของบัญชี ติดตามสัดส่วนของแต่ละ symbol และส่งคำสั่งปรับสัดส่วนกลับเมื่อเบี่ยงเบนเกิน threshold

!!! warning "ใช้สาธิตเท่านั้น — ยังไม่พร้อมใช้งานจริง"
    orchestrator นี้แสดงแนวคิดของกลยุทธ์และ การเรียก API ที่เกี่ยวข้อง การนำไปใช้งานจริงต้องกำหนดขนาด position อย่างเหมาะสม ควบคุม slippage บันทึก log และติดตามสถานะ รวมถึงทดสอบอย่างละเอียด ให้รันบน **บัญชี demo** เท่านั้น

→ ที่มา: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## ทำงานอย่างไร

รักษาสัดส่วนการจัดสรรเป้าหมายของหลาย symbol (เช่น EURUSD 40% / GBPUSD 30% / USDJPY 30%) โดยคำนวณ volume ที่เหมาะสมของแต่ละเป้าหมายจาก equity ปัจจุบัน แล้วเปิด position และติดตามสัดส่วนของแต่ละ symbol เทียบกับ equity เมื่อสัดส่วนเบี่ยงเบนเกิน `rebalance_threshold` ระบบจะส่งคำสั่งเพื่อปรับให้กลับมาตามเป้าหมาย

## ลำดับการทำงาน

1. อ่าน equity ของบัญชี แล้วคำนวณ volume ของแต่ละ symbol ตามเปอร์เซ็นต์เป้าหมาย
   *(เช่น equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. เปิด position ใน portfolio (หนึ่งรายการต่อหนึ่งเป้าหมาย)
3. รับ P&L stream ผ่าน `stream_position_profits()` แล้วคำนวณสัดส่วนปัจจุบันของแต่ละ symbol ใหม่
4. เมื่อสัดส่วนของ symbol ใดเบี่ยงเบนเกิน `rebalance_threshold` ระบบจะปรับ portfolio โดยลดสัดส่วนของ symbol ที่มีน้ำหนักเกิน และเพิ่มสัดส่วนของ symbol ที่มีน้ำหนักต่ำกว่าเป้าหมาย
5. ทำงานตาม `duration_minutes` แล้วปิด position ทั้งหมดใน portfolio เมื่อจบ

## พารามิเตอร์

| พารามิเตอร์ | ชนิด | ค่าเริ่มต้น | ความหมาย |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ใช้รับ stream และอ่านราคา |
| `sugar` | `MT5Sugar` | — | ใช้อ่านข้อมูลบัญชี position และ symbol รวมถึงเปิด/ปิด position |
| `targets` | `list[PortfolioTarget]` | — | สัดส่วนเป้าหมาย (ดูรายละเอียดด้านล่าง) |
| `rebalance_threshold` | `float` | `5.0` | เปอร์เซ็นต์การเบี่ยงเบนขั้นต่ำที่จะเริ่ม rebalance |
| `check_interval_ms` | `int` | `5000` | ความถี่ในการตรวจสอบสัดส่วนอีกครั้ง (ms) |
| `dry_run` | `bool` | `False` | บันทึกการ rebalance โดยไม่ส่งคำสั่งจริง |

ฟิลด์ของ `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` หรือ `"SELL"`)

`await start(duration_minutes=3.0, cancellation_event=None)` ใช้เริ่ม loop การทำงาน

## ตัวอย่างสถานการณ์

กำหนดเป้าหมาย EURUSD 40% / GBPUSD 30% / USDJPY 30% หลังราคาเปลี่ยนแปลง: EURUSD เพิ่มเป็น 50% (+10%) ส่วน GBPUSD และ USDJPY ลดเหลืออย่างละ 25% (−5%) ระบบ rebalance โดยลด EURUSD และเพิ่ม GBPUSD กับ USDJPY จนกลับมาเป็น 40/30/30

## วิธีเรียกใช้

```bash
cd examples
python main.py rebalancer    # หรือ: portfolio หรือเลือกเมนูลำดับ [15]
```

## ตัวอย่างการใช้งานแบบสั้น

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget อยู่ในโมดูล orchestrator (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## เมธอด API ที่ใช้

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (ปิด position ผ่าน `OrderCloseRequest`)
- **MT5Sugar:** ใช้ `get_account_info()`, `get_open_positions()`, `buy_market()` และ `sell_market()`

## หมายเหตุ

- คำนวณ volume จาก equity และเปอร์เซ็นต์เป้าหมาย ดังนั้น position ในบัญชี demo อาจมีขนาดค่อนข้างใหญ่ (มักอยู่ที่ 0.5–1.0 lot ต่อรายการ) โดยมี safety cap ที่ 5.0 lots
- ตัวอย่างนี้ **ใช้กับบัญชี DEMO ได้** โดยประเมิน margin แบบง่าย (≈ $6,000 ต่อ lot) และไม่เรียก `order_check()` / `order_calc_margin()`
- ระบบจะปิด position ทั้งหมดใน portfolio โดยอัตโนมัติเมื่อจบการทำงาน

## ดูเพิ่มเติม

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
