# ตระกูล SDK ของ MetaRPC

> PyMT5 อยู่ตรงไหนในภาพรวม — และทำงานร่วมกับ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) อย่างไร เพื่อคัดลอกกลยุทธ์ไปยังหลายบัญชี

MetaRPC มี SDK อยู่สองตระกูล ทั้งสองใช้ **owner API key เดียวกัน**, **transport แบบ gRPC-over-TLS** ไปยัง `*.mrpc.pro`, portal [mrpc.pro](https://mrpc.pro/explorer/mt5-client) เดียวกัน และขั้นตอนเริ่มใช้งาน demo แบบเดียวกัน แต่มีหน้าที่ต่างกัน

| ตระกูล | หน้าที่ | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDKs** | จัดการบัญชีเทรด **หนึ่งบัญชี** — เชื่อมต่อ อ่านข้อมูล ส่งคำสั่ง และรับ stream | `mt5.mrpc.pro:443` (MT5) | **PyMT5**, GoMT5, CSharpMT5, CppMT5, NodeMT5, RubyMT5, RustMT5 (รวมรุ่น MT4) |
| **Copier SDKs** | คัดลอกการเทรด **ระหว่าง** บัญชี (master → followers) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier), RubyCopier, NodeCopier, GoCopier, CSharpCopier, … |

**PyMT5 เป็น Terminal SDK** หากต้องการ *คัดลอก* สิ่งที่เกิดขึ้นในบัญชีหนึ่งไปยังบัญชีอื่น ให้ใช้ SDK ของ **Copier** — สำหรับ Python คือ **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`)

---

## PyMT5 กับ PyCopier เกี่ยวข้องกันอย่างไร

|  | **PyMT5** (SDK นี้) | **PyCopier** |
| --- | --- | --- |
| ขอบเขต | หนึ่งบัญชี | **คู่** master → follower |
| ทำอะไร | `quick_connect`, quotes, `buy_market_with_sltp`, streams | `start` · `list` · `pause` · `remove` copier |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| แนวคิดหลัก | ticks, positions, orders | การคำนวณขนาดตามความเสี่ยง, pause/resume, copy logs |
| รูปแบบ | **async** (`await`) | **async** (`await`) |

**สรุปในประโยคเดียว:** PyMT5 ใช้ *สร้างและติดตาม* การเทรดในบัญชี ส่วน PyCopier ใช้ *กระจาย* การเทรดไปยัง follower accounts

ทั้งคู่รองรับ `asyncio` โดยตรง จึงใช้ event loop เดียวกันได้ คุณสามารถจัดการ master ด้วย PyMT5 และเริ่ม copier ด้วย PyCopier ภายใน `async def main()` เดียวกัน

---

## วิธีที่ copier เชื่อมต่อบัญชี

copier ลงทะเบียนบัญชี **สองบัญชี** ได้แก่ `master` และ `slave` โดยแต่ละบัญชีระบุด้วย `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| Field | ความหมาย |
| ----- | ------- |
| `type` | เส้นทางบัญชี — `"MT5"`, `"MT4"`, `"CT"` (cTrader), `"TL"` (TradeLocker) รวมถึงรูปแบบ `*_MTAPI` / `*_MRPC` deployment ต้องเปิดใช้เส้นทางนั้นด้วย |
| `user` | login (int) |
| `password` | รหัสผ่านบัญชี |
| `server` | broker server / cluster |
| `id` | id ของ terminal/session ที่เชื่อมต่อแล้ว — **จำเป็นเฉพาะ `CT` / `TL`**; สำหรับ MT5 ให้เว้นว่างไว้ แล้ว copier จะเชื่อมต่อด้วย credentials หากระบุค่า ให้คงรูปแบบเดิมไว้อย่างถูกต้อง |

> PyCopier **ไม่มี helper สำหรับ GUID-bridge** (ต่างจาก SDK บางตัวในตระกูลเดียวกัน) สำหรับ MT4/MT5 copier จะเชื่อมต่อ master และ slave เองจาก `user` / `password` / `server` คุณ **ไม่ต้อง** ส่ง session handle จาก PyMT5 ให้ copier

---

## ติดตั้ง PyCopier

PyCopier ติดตั้งจาก **source** (ไม่ต้องดาวน์โหลด runtime แยก) และต้องใช้ Python **3.10 ขึ้นไป**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

จากนั้น:

```python
from pycopier import CopierService, StartRequest, Account
```

### owner key (`user_key`)

copier ยืนยันตัวตนด้วย **owner API key** ของคุณ โดยส่งผ่าน `user_key` (ซึ่งจะถูกส่งเป็น gRPC metadata header ชื่อ `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` เป็น optional และค่าเริ่มต้นคือ `user_key`
- copier **ไม่รับ `TRIAL`** — ต้องใช้ owner key จริง (อักขระ ASCII ที่พิมพ์ได้และไม่มี whitespace) หากเรียก `CopierService.start` โดยใช้ key ว่างหรือ `TRIAL` จะเกิด `ValueError` ไม่ใช่ reply ที่มี `ok=False`

---

## ตัวอย่างครบตั้งแต่ต้นจนจบ: รันกลยุทธ์บน master แล้วคัดลอกไป follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier ไม่รับ TRIAL

async def main():
    # 1 · จัดการบัญชี MASTER ด้วย PyMT5 (Terminal SDK, mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... สร้าง/ติดตามการเทรดบน master ตามปกติ เช่น:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · เริ่ม copier: MASTER -> FOLLOWER (PyCopier บน copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # หรือ "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # STRING แบบ decimal — lots หรือ multiplier
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"เริ่ม copier ไม่สำเร็จ: {rep.error}")
    print(f"copier #{rep.copier_id} กำลังทำงาน")

    # 3 · จัดการ copier
    await svc.pause(rep.copier_id, True)    # pause
    await svc.pause(rep.copier_id, False)   # resume (ไม่มี resume() แยกต่างหาก — ใช้ pause(id, False))
    # await svc.remove(rep.copier_id)       # ลบ copier
    await svc.close()

asyncio.run(main())
```

### วิธีเดียวกันโดยใช้ fluent builder (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # หรือ .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## เมธอดหลักของ copier

ทุกเมธอดเป็น **async** และคืน reply objects แบบเรียบง่าย:

| Call | ค่าที่คืน | หมายเหตุ |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | เริ่มคัดลอกจาก master → slave; timeout ประมาณ 180 วินาที |
| `await svc.list()` | `ListReply(ok, copiers, error)` | `CopierSummary` แต่ละรายการมี `id`, `type`/`user`/`server` ของ master/slave, `risk_type`, `risk_value`, `paused`, `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` คือ pause, `paused=False` คือ resume |
| `await svc.remove(copier_id)` | `SimpleReply` | ลบ copier |
| `async for log in svc.stream_trade_logs(copier_id)` | stream ของ `TradeLog` | เหตุการณ์การคัดลอกแบบสด |
| `await svc.close()` | — | ปิด client channel |

### การคำนวณขนาดตามความเสี่ยง (`risk_type`)

| `risk_type` | ความหมายของ `risk_value` |
| ----------- | ------------------ |
| `LotMultiplier` (ค่าเริ่มต้น) | คูณ lot ของ master ด้วยตัวคูณนี้ |
| `FixedLot` | เปิดจำนวน lots นี้บน follower ทุกครั้ง |
| `FixedBalanceMultiplier` | ปรับตามอัตราส่วน balance (กำหนด `fixed_master_balance` เป็นค่าตัวหาร) |

(ยังมีนโยบายคำนวณขนาดเพิ่มเติมอีกสองแบบ ซึ่งไม่ได้อธิบายไว้ที่นี่)

---

## จุดที่ควรระวัง

- **`start` / `list` / `pause` / `remove` แปลง gRPC errors เป็น reply ที่มี `ok=False`** แต่ errors จากการตั้งค่า (key ผิด/ว่าง/เป็น `TRIAL`) จะเกิดเป็น exceptions แทน — จัดการทั้งสองกรณี
- **การ dispose client ไม่ได้หยุด copier ฝั่ง server** ให้เรียก `remove()` เพื่อลบ copier จริง ๆ ส่วน `close()` ปิดเฉพาะ channel ในเครื่องของคุณ
- **การเรียก resume อาจติดข้อจำกัดการเรียกเก็บเงิน** — `pause(id, False)` อาจคืน `ok=False` พร้อม `pause_reason`
- wrapper เปิดให้ใช้เฉพาะ routes หลัก (`start` / `list` / `pause` / `remove` และ trade-log stream) ไม่ได้ครอบคลุม REST routes ทุกตัวของ service

---

### ดูเพิ่มเติม

- **[PyCopier บน GitHub](https://github.com/MetaRPC/PyCopier)** — source, ตัวอย่าง (`examples/list.py`, `examples/sizing_preview.py`) และ reference
- [เริ่มต้นใช้งาน](./GETTING_STARTED.md) · [โปรเจกต์แรกของคุณ](./Your_First_Project.md) — ฝั่ง PyMT5 (Terminal SDK)
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — owner key และ raw protos
