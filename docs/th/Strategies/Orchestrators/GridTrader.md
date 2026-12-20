# Orchestrator สำหรับเทรดแบบ Grid

> วางเครือข่าย pending stop order โดยกำหนดช่วงห่างของราคาให้คงที่เหนือและใต้ราคาปัจจุบัน จากนั้นตั้ง order ใหม่ในระดับเดิมทุกครั้งที่ order ถูก trigger และปิดลง เพื่อให้ grid ทำงานต่อเนื่องตลอดช่วงที่เรียกใช้

!!! warning "ใช้สาธิตเท่านั้น — ยังไม่พร้อมใช้งานจริง"
    orchestrator นี้แสดงแนวคิดของกลยุทธ์และ การเรียก API ที่เกี่ยวข้อง การนำไปใช้งานจริงต้องมีการกำหนดขนาด position อย่างเหมาะสม การควบคุม slippage, logging, monitoring และการทดสอบอย่างละเอียด ให้รันบน **บัญชี demo** เท่านั้น

→ ที่มา: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## ทำงานอย่างไร

สร้าง grid ของ pending order โดยเว้นระยะเป็น pip คงที่เหนือและใต้ราคากลาง และตั้ง take-profit ของแต่ละ order ไว้ที่ระดับถัดไป เมื่อ order ที่ถูก trigger ปิดที่ TP ระบบจะวาง order ใหม่กลับไปยังระดับเดิม เพื่อให้ grid ทำงานต่อ เหมาะกับตลาดที่แกว่งตัวในกรอบ

## ลำดับการทำงาน

1. อ่านราคาปัจจุบันแล้วคำนวณระดับ grid รอบราคานั้น (ราคากลาง)
2. วาง pending order — ใช้ `BUY_STOP` ด้านบนและ `SELL_STOP` ด้านล่างสำหรับ grid แบบ hedging
3. ตรวจสอบ ticket ของ order/position ผ่าน `stream_opened_tickets()` เป็นระยะ
4. เมื่อ order ในระดับหนึ่งถูก trigger และปิดด้วย TP ระบบจะวาง order ใหม่กลับไปยังระดับนั้น
5. คง grid ไว้ตลอด `duration_minutes` จากนั้นยกเลิก pending order ทั้งหมดเมื่อปิดการทำงาน

### โหมดการทำงาน 2 แบบ

- **Hedging** (สองทิศทาง): `BUY_STOP` ด้านบน + `SELL_STOP` ด้านล่าง — มุ่งทำกำไรจากการแกว่งตัวได้ทั้งสองทิศทาง
- **Directional** (ทิศทางเดียว): ใช้เฉพาะ `BUY_STOP` หรือ `SELL_STOP` — ตามแนวโน้มที่ชัดเจนและมีกิจกรรมน้อยกว่า

## พารามิเตอร์

| พารามิเตอร์ | ชนิด | ค่าเริ่มต้น | ความหมาย |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ใช้วาง order, รับ ticket stream และอ่านราคา |
| `sugar` | `MT5Sugar` | — | ใช้ `get_symbol_info()` อ่าน point/digits |
| `grid_type` | `GridType` | `HEDGING` | เลือก `HEDGING` หรือ `DIRECTIONAL` |
| `grid_step_pips` | `float` | `20.0` | ระยะห่างระหว่างระดับ |
| `levels_above` | `int` | `3` | จำนวนระดับเหนือราคากลาง |
| `levels_below` | `int` | `3` | จำนวนระดับใต้ราคากลาง |
| `volume_per_level` | `float` | `0.01` | volume ของแต่ละ order |
| `take_profit_pips` | `float \| None` | `None` | ระยะ TP (`None` → ใช้ `grid_step_pips`) |
| `update_interval_ms` | `int` | `1000` | ช่วงเวลาระหว่างการตรวจสอบ (ms) |
| `dry_run` | `bool` | `False` | จำลองการทำงานโดยไม่วาง order จริง |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` ใช้เริ่ม loop การทำงาน

## ตัวอย่าง grid

EURUSD, ราคากลาง 1.2000, ระยะห่าง 20 pips, 3 ระดับด้านบน / 3 ระดับด้านล่าง (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

เมื่อ BUY ที่ 1.2020 ถูก trigger และปิดที่ TP (1.2040) ระบบจะวาง `BUY_STOP` รายการใหม่กลับไปที่ 1.2020

## วิธีเรียกใช้

```bash
cd examples
python main.py grid          # หรือ: gridtrading หรือเลือกเมนูลำดับ [13]
```

## ตัวอย่างการใช้งานแบบสั้น

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType อยู่ในโมดูล orchestrator (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## เมธอด API ที่ใช้

- **MT5Service:** `stream_opened_tickets()` (method หลักสำหรับ polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## หมายเหตุ

- ทำงานได้ดีที่สุดในตลาดที่ **แกว่งตัวในกรอบ** หากเกิดแนวโน้มทางเดียวอย่างรุนแรง ราคาอาจชน stop ฝั่งที่ไม่เหมาะซ้ำ ๆ (กรณีนั้นให้ใช้ `DIRECTIONAL`)
- ใช้ `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` กับ `OrderSendRequest`; ยกเลิก pending order ผ่าน `close_order()`
- ติดตาม ticket แบบ **polling** ด้วย `stream_opened_tickets()` ไม่ได้ใช้ event-based `stream_trade_updates()`
- เมื่อปิดการทำงานอย่างเรียบร้อย ระบบจะยกเลิก pending order ทุกตัวที่ grid สร้างไว้

## ดูเพิ่มเติม

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
