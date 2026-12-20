# เริ่มต้นใช้งาน PyMT5

> **การตั้งค่าและภาพรวมฉบับย่อ** - เริ่มใช้ PyMT5 (Python สำหรับ MetaTrader 5) เพื่อทำระบบซื้อขายอัตโนมัติได้ภายในไม่กี่นาที

---

## 🎯 PyMT5 คืออะไร?

**PyMT5** เป็นไลบรารี client สำหรับ Python ที่มีความเสถียรระดับ production และตรวจสอบชนิดข้อมูลได้ ใช้เชื่อมต่อกับ terminal **MetaTrader 5** ผ่าน **gRPC** ประสิทธิภาพสูง โดยไม่ต้องพึ่ง wrapper ของ C++ DLL ที่ซับซ้อน และช่วยให้ส่งคำสั่งซื้อขายผ่านโค้ดได้โดยตรงและเชื่อถือได้

ไลบรารีแบ่งเป็น **สามเลเยอร์** ซึ่งเลือกใช้ร่วมกันได้อย่างอิสระ:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC และ protobuf แบบ raw ควบคุมการทำงานได้เต็มที่
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — object ที่มีชนิดข้อมูลชัดเจนและอาร์กิวเมนต์ที่เรียบง่าย
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — helper ที่เรียกใช้ได้ในบรรทัดเดียว

ดู [แผนผังโปรเจกต์](PROJECT_MAP.md) เพื่อทำความเข้าใจว่าแต่ละเลเยอร์ทำงานร่วมกันอย่างไร

### 🌟 ข้อดีหลัก

- **ปริมาณงานสูง**: ใช้ gRPC streaming โดยตรง รับ tick ราคาและส่งคำสั่งซื้อขายได้ในระดับต่ำกว่ามิลลิวินาที
- **สถาปัตยกรรมสามเลเยอร์**: gRPC ระดับล่าง (`MT5Account`), เมธอด wrapper ที่มีชนิดข้อมูล (`MT5Service`) และเมธอดอำนวยความสะดวกระดับสูง (`MT5Sugar`)
- **การเชื่อมต่อที่ทนทาน**: เชื่อมต่อใหม่อัตโนมัติ ใช้ exponential backoff และกู้คืน channel ได้อย่างโปร่งใส
- **ครอบคลุมครบถ้วน**: API ของ terminal MT5 ครบทั้งบัญชี ข้อมูลตลาด การซื้อขาย และ streaming แบบเรียลไทม์ในสามเลเยอร์

---

## 📦 การติดตั้งและดาวน์โหลด

ใช้ PyMT5 ได้สองวิธี — ใช้ **โปรเจกต์ที่เราเตรียมไว้** หรือดาวน์โหลด **เฉพาะ protobuf stub** แล้วสร้าง client ของคุณเอง

### 1 · ใช้โปรเจกต์ของเรา (แนะนำ)

โปรเจกต์นี้รวมทุกส่วนที่เราสร้างไว้ ได้แก่ สามเลเยอร์ (`MT5Sugar` / `MT5Service` / `MT5Account`), typed wrapper และ stub ที่ generate แล้ว โดยเชื่อมต่อกันพร้อมใช้งาน SDK สามเลเยอร์มาพร้อม **repository** อยู่แล้ว เพียง clone repository แล้วติดตั้ง client ระดับล่างจาก `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # ติดตั้ง MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # เรียกใช้งานครั้งแรกโดยอ่านข้อมูลอย่างเดียว
```

วิธีนี้จะติดตั้ง `MT5Account` (ระดับล่าง) จากแพ็กเกจ `MetaRpcMT5` พร้อมกับ `MT5Service` และ `MT5Sugar` (เลเยอร์ระดับกลางและสูงใน `src/pymt5/`) รวมถึงตัวอย่างที่เรียกใช้ได้ใน `examples/`

> 🎓 **เพิ่งเริ่มใช่ไหม? ให้เริ่มจาก repository ทั้งชุด (คำสั่ง `git clone` ด้านบน)** วิธีนี้เหมาะที่สุด เพราะคุณจะได้ใช้ทั้ง **สามเลเยอร์** ควบคู่กัน (`MT5Account` → `MT5Service` → `MT5Sugar`) พร้อม **ตัวอย่างที่เขียนแยกตามแต่ละเลเยอร์** ซึ่งเรียกใช้และอ่านโค้ดได้ แนะนำให้ทำความคุ้นเคยกับ SDK ด้วยวิธีนี้ก่อน แล้วค่อยพิจารณาสร้าง client เองจาก proto ดิบ (ตัวเลือกที่ 2 ด้านล่าง)

> ใช้รูปแบบ import ได้ทั้งสองแบบ: `from MetaRpcMT5 import MT5Account` และ `from pymt5 import MT5Account, MT5Service, MT5Sugar`

### 2 · ดาวน์โหลดเฉพาะ proto แล้วสร้าง client เอง (raw gRPC)

**สำหรับผู้ใช้ขั้นสูง — หลังจากทำความเข้าใจ SDK แล้ว** ข้ามเลเยอร์ของเราและเรียก gateway โดยตรงผ่าน stub ที่ generate แล้ว ไฟล์ stub อยู่ในโฟลเดอร์ **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` และ helper ต่าง ๆ)

**ดาวน์โหลดเฉพาะโฟลเดอร์ `package/`** (ไม่ต้องดาวน์โหลด repository ทั้งหมด) ตัวอย่างเช่น:

```bash
# A) วิธีเร็วที่สุด — ดาวน์โหลดเฉพาะโฟลเดอร์ย่อย (ไม่มีประวัติ git)
npx degit MetaRPC/PyMT5/package package

# B) ใช้ git โดยตรง — sparse-checkout เฉพาะ package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

จากนั้นติดตั้ง runtime ของ gRPC และ protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

ไฟล์ต้นฉบับ **`.proto`** (ใช้ generate stub ใหม่สำหรับภาษาโปรแกรมหรือเวอร์ชันอื่น) อยู่ที่ **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*

> ⚠️ **stub ไม่ได้ทำงานแยกเดี่ยว — ต้องดาวน์โหลดโฟลเดอร์ `package/MetaRpcMT5/` ทั้งหมด ห้ามเลือกเฉพาะบางไฟล์** เพราะไฟล์ `*_pb2.py` แต่ละไฟล์ import ไฟล์อื่นในโฟลเดอร์เดียวกันและโฟลเดอร์ย่อย `helpers/` วิธีนี้ให้คุณใช้ **raw gRPC โดยไม่มี SDK สามเลเยอร์** — ดู [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)

---

## 🔑 API Key และการยืนยันตัวตน

การเชื่อมต่อ production endpoint ของ MetaRPC (`mt5.mrpc.pro:443`) ต้องใช้ API key:

1. **สมัครสมาชิก**: สร้างบัญชีฟรีที่ [https://mrpc.pro/signup](https://mrpc.pro/signup)
2. **สร้าง API Key**: เปิดแดชบอร์ด MetaRPC Portal ที่ [https://mrpc.pro/my](https://mrpc.pro/my) แล้วไปที่ **API Keys** เพื่อสร้างและคัดลอก API token ส่วนตัว
3. **ตั้งค่าการเชื่อมต่อ**: ใส่ API key / token พร้อมที่อยู่ server (`mt5.mrpc.pro:443`) ในการตั้งค่าการเชื่อมต่อ หรือกำหนดตัวแปรสภาพแวดล้อม `MRPC_API_KEY` แทนการเขียน key ไว้ในโค้ด

> 💡 **`TRIAL` / ไม่ต้องใช้ key** ยังไม่มีบัญชีใช่ไหม? ส่งค่า `TRIAL` ตรง ๆ เป็น key เพื่อทดลองเชื่อมต่อได้ ส่วนการใช้งานปกติให้ใช้ key ของคุณเอง ซึ่งสมัครได้ฟรี

คุณต้องมีบัญชี **demo** ของ MT5 ด้วย (login / password / server เช่น `MetaQuotes-Demo`) — ดูวิธีสร้างบัญชีใน [MT5 สำหรับผู้เริ่มต้น](MT5_For_Beginners.md) (สร้างได้ในคลิกเดียวด้วยเงิน $1 หรือสร้างฟรีผ่าน terminal MT5)

### 🆔 Session ID ถูกจัดการให้อัตโนมัติ

คุณไม่ต้องเรียก `GetId` หรือส่ง header `id` เอง เมื่อใช้ `Connect` / `ConnectEx` server จะสร้าง GUID ของ session terminal (`terminalInstanceGuid`) แล้ว SDK จะใส่ค่านี้พร้อมกับ `APIKey` ให้กับ request และ stream ถัดไปทั้งหมดโดยอัตโนมัติ

---

## 🔌 เชื่อมต่อและอ่านข้อมูลบัญชี

ใช้ low-level client เพื่อเชื่อมต่อและอ่านข้อมูลได้ดังนี้:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"ยอดเงินคงเหลือ: {summary.account_balance}, มูลค่า Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 ทดลองส่งคำสั่งซื้อขายครั้งแรก (demo)

ห่อ account ด้วย **Sugar** เพื่อส่งคำสั่งซื้อขายในบรรทัดเดียวบนบัญชี demo:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # position demo ขนาดเล็ก
print("เปิด position แล้ว #", ticket)
await sugar.close_position(ticket)
```

หาก broker ปฏิเสธคำสั่ง trading helper จะ raise exception — ให้ครอบด้วย `try/except` ดูรายละเอียดที่ [รหัสผลลัพธ์และรูปแบบ error](RETURN_CODES_REFERENCE.md)

---

## 🪜 เรียกใช้เลเยอร์ที่ต่ำลง

Sugar ครอบ Service และ Service ครอบ Account — เรียกใช้เลเยอร์ที่ต่ำกว่าได้เมื่อต้องการฟังก์ชันที่เลเยอร์สูงกว่าไม่มีให้:

```python
service = sugar.service          # MT5Service — ออบเจ็กต์ที่ระบุชนิดข้อมูล
account = service.get_account()  # MT5Account — protobuf แบบ raw

quote = await service.get_symbol_tick("EURUSD")   # tick แบบมีชนิดข้อมูล → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # ข้อมูล *Data แบบ raw protobuf
```

---

## 🗺️ เส้นทางอ่านเอกสาร

หากต้องการใช้ PyMT5 ได้อย่างเต็มที่ แนะนำให้อ่านตามลำดับนี้:

1. **[โปรเจกต์แรกของคุณ](Your_First_Project.md)** - สร้างและเรียกใช้โปรเจกต์ที่ทำงานได้ภายใน 10 นาที
2. **[แผนผังโปรเจกต์](PROJECT_MAP.md)** - ทำความเข้าใจสถาปัตยกรรมสามเลเยอร์และลำดับการทำงานร่วมกัน
3. **[อภิธานศัพท์](GLOSSARY.md)** - คำศัพท์สำคัญเกี่ยวกับ MetaTrader 5 และการซื้อขายอัลกอริทึม
4. **[MT5 สำหรับผู้เริ่มต้น](MT5_For_Beginners.md)** - คู่มือตั้งค่า terminal และสร้างบัญชี demo ทีละขั้นตอน
5. **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - สมัครรับ tick, trade, DOM และการอัปเดต position
6. **[รหัสผลลัพธ์](RETURN_CODES_REFERENCE.md)** - ข้อมูลอ้างอิงรหัสผลลัพธ์จาก broker และ gateway ทั้งหมด
7. **[ระบบนิเวศ SDK](SDK_Ecosystem.md)** - วิธีใช้ PyMT5 ร่วมกับ **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) เพื่อคัดลอกการซื้อขายระหว่างบัญชี
