## order_history — วิธีทำงาน

---

## 📌 ภาพรวม

ตัวอย่างนี้แสดงวิธีใช้เมธอด asynchronous ระดับ low-level `order_history()` เพื่อดึง **ข้อมูลการเทรดย้อนหลังในช่วงเวลาที่กำหนด** และทำ **การวิเคราะห์รายการเทรดตามต้องการ** ในฝั่ง client

ในตัวอย่างนี้ใช้เมธอดเป็นแหล่งข้อมูลดิบสำหรับคำนวณ:

* จำนวนรายการเทรดที่มีกำไร
* จำนวนรายการเทรดที่ขาดทุน
* อัตราการชนะ
* กำไรและขาดทุนรวม

ตรรกะสำหรับวิเคราะห์ทั้งหมดอยู่ในโค้ดของผู้ใช้

---

## ลายเซ็นเมธอด

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

ประเด็นสำคัญ:

* เมธอดนี้ทำงานแบบ asynchronous และเรียกด้วย `await`
* `from_dt` / `to_dt` กำหนดช่วงเวลาที่ต้องการดึงประวัติ
* `items_per_page=0` ปิด pagination และส่งกลับข้อมูลทั้งหมดในครั้งเดียว
* เมธอดส่งกลับรายการย้อนหลังโดยไม่มีการวิเคราะห์

---

## 🧩 ตัวอย่างโค้ด — วิเคราะห์รายการเทรดที่ชนะและแพ้

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """วิเคราะห์รายการเทรดที่ชนะและแพ้"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("สถิติการเทรด:")
    print(f"  รายการเทรดทั้งหมด: {total_trades}")
    print(f"  ชนะ: {wins} ({win_rate:.1f}%)")
    print(f"  แพ้: {losses}")
    print(f"  กำไรจากรายการที่ชนะ: ${total_win_profit:.2f}")
    print(f"  ขาดทุนจากรายการที่แพ้: ${total_loss_profit:.2f}")
    print(f"  กำไรสุทธิ: ${result['net_profit']:+.2f}")

    return result
```

ตัวอย่างนี้แสดง workflow การวิเคราะห์ในฝั่งผู้ใช้ตั้งแต่ต้นจนจบ โดยใช้ข้อมูลย้อนหลังดิบเป็นฐาน

---

## 🟢 คำอธิบายโดยละเอียด

---

### 1️⃣ เรียกใช้เมธอด order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

ในขั้นตอนนี้:

* ส่ง asynchronous request หนึ่งครั้ง
* server ส่งรายการย้อนหลังทั้งหมดในช่วงเวลาที่ระบุกลับมา
* ไม่มีการกรอง รวมข้อมูล หรือจัดประเภท

ผลลัพธ์เป็น **ข้อมูลการเทรดย้อนหลังดิบ**

---

### 2️⃣ เตรียมตัวนับและตัวสะสมค่า

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

ตัวแปรเหล่านี้เป็นส่วนหนึ่งของตรรกะฝั่งผู้ใช้:

* API ไม่ได้ติดตามสถิติชนะหรือแพ้
* กำหนดค่าเริ่มต้นของตัวนับเองทั้งหมด

---

### 3️⃣ วนดูรายการย้อนหลัง

```python
for item in data.history_data:
```

`history_data` เป็นรายการข้อมูลย้อนหลัง

แต่ละ record อาจแทนข้อมูลคนละประเภท (เช่น Order หรือ Deal) โค้ดของผู้ใช้จึงต้องกำหนดว่าจะประมวลผลรายการใด

---

### 4️⃣ กรองเฉพาะ Deal ที่ดำเนินการแล้ว

```python
if item.history_deal:
```

ในตัวอย่างนี้:

* วิเคราะห์เฉพาะ Deal ที่ดำเนินการแล้ว
* ข้าม record ที่ไม่มี Deal

ผู้ใช้เป็นผู้กำหนดกฎการกรองนี้ทั้งหมด

---

### 5️⃣ จัดประเภท Trade ตามกำไร

```python
profit = item.history_deal.profit
```

จากนั้นจัดประเภทตามค่ากำไร:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API ไม่ได้กำหนดว่าแบบใดถือว่าชนะหรือแพ้

---

### 6️⃣ คำนวณสถิติขั้นสุดท้าย

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

การคำนวณสถิติทั้งหมด รวมถึงการจัดการกรณีพิเศษ ทำในโค้ดของผู้ใช้

---

### 7️⃣ สร้างออบเจ็กต์ผลลัพธ์

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

ผลวิเคราะห์ขั้นสุดท้ายสร้างขึ้นในฝั่ง client ทั้งหมด

---

## บทบาทของเมธอดระดับ Low-level

ขอบเขตความรับผิดชอบที่ชัดเจน:

**`order_history()`**:

* ดึงรายการเทรดย้อนหลัง
* กรองตามช่วงเวลา
* รองรับการเรียงลำดับและ pagination
* ไม่วิเคราะห์หรือรวมข้อมูล

**โค้ดของผู้ใช้**:

* เลือกว่าจะประมวลผล record ใด
* กำหนด ตรรกะสำหรับชนะหรือแพ้
* คำนวณสถิติ
* สร้างผลการวิเคราะห์

---

## สรุป

ตัวอย่างนี้แสดงรูปแบบมาตรฐานในการทำงานกับข้อมูลย้อนหลัง:

> **ดึงประวัติดิบ → กรอง record → วิเคราะห์ผล → สร้างสถิติ**

เมธอด `order_history()` เปิดให้เข้าถึงข้อมูลย้อนหลัง ส่วนตรรกะสำหรับวิเคราะห์และตัดสินใจทั้งหมดอยู่ในโค้ดของผู้ใช้
