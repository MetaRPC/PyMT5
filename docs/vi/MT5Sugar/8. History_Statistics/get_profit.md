# Lấy lợi nhuận lịch sử (`get_profit`)

> **Sugar method:** Tính tổng lãi/lỗ đã thực hiện trong khoảng thời gian được chỉ định.

**Thông tin API:**

* **Phương thức:** `sugar.get_profit(period, from_date, to_date)`
* **Giá trị trả về:** Tổng lợi nhuận dưới dạng float
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Không | `Period.TODAY` | Enum khoảng thời gian (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Không | `None` | Ngày bắt đầu (bắt buộc nếu period=CUSTOM) |
| `to_date` | `Optional[date]` | Không | `None` | Ngày kết thúc (bắt buộc nếu period=CUSTOM) |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `float` | Tổng lãi/lỗ đã thực hiện theo tiền tệ tài khoản (số dương = lãi, số âm = lỗ) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy các vị thế đã đóng trong khoảng thời gian
- Cộng field profit của tất cả deal
- Trả về tổng P&L đã thực hiện
- Trả về 0.0 nếu không có deal

**Cách hoạt động chính:**

- Chỉ tính các vị thế đã đóng (lợi nhuận đã thực hiện)
- Bao gồm cả lãi và lỗ
- KHÔNG trừ commission/swap (dùng `get_daily_stats` để tính ròng)
- Trả về 0.0 nếu không có deal (không phải None)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**Chuỗi lời gọi:**

1. Sugar gọi get_deals() để lấy các vị thế
2. Sugar cộng field order.profit của tất cả vị thế
3. Trả về tổng

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Calls get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## Các method tiện ích

Tất cả các method này đều gọi `get_profit()` ở bên trong với khoảng thời gian khác nhau:

```python
# Lợi nhuận hôm nay
profit = await sugar.get_profit_today()
# Tương đương: await sugar.get_profit(Period.TODAY)

# Lợi nhuận tuần này (từ thứ Hai đến hôm nay)
profit = await sugar.get_profit_this_week()
# Tương đương: await sugar.get_profit(Period.THIS_WEEK)

# Lợi nhuận tháng này
profit = await sugar.get_profit_this_month()
# Tương đương: await sugar.get_profit(Period.THIS_MONTH)

# Khoảng ngày tùy chỉnh
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Khi nào nên dùng

**Dùng `get_profit()` khi:**

- Cần kiểm tra nhanh lợi nhuận trong một khoảng thời gian
- Theo dõi kết quả hằng ngày/hằng tuần/hằng tháng
- So sánh lợi nhuận giữa các khoảng thời gian
- Lập báo cáo kết quả

**Không nên dùng khi:**

- Cần chi tiết deal (dùng `get_deals()`)
- Cần chi tiết commission/swap (dùng `get_daily_stats()`)
- Cần lợi nhuận thả nổi (dùng `get_total_profit()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Kết quả hôm nay

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy lợi nhuận hôm nay
    profit = await sugar.get_profit(Period.TODAY)
    # Hoặc: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Lợi nhuận hôm nay: ${profit:.2f}")
    elif profit < 0:
        print(f"Khoản lỗ hôm nay: ${abs(profit):.2f}")
    else:
        print("Hòa vốn hoặc hôm nay không có giao dịch")

# Kết quả:
# Lợi nhuận hôm nay: $125.50
```

### Ví dụ 2: Theo dõi kết quả trong tuần

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy lợi nhuận tuần này
    weekly = await sugar.get_profit_this_week()

    # Lấy số dư để tính tỷ lệ phần trăm
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print("Kết quả trong tuần này:")
    print(f"  Lợi nhuận: ${weekly:.2f}")
    print(f"  Tỷ suất: {weekly_pct:+.2f}%")
```

### Ví dụ 3: So sánh theo tháng

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # So sánh 3 tháng gần nhất
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Kết quả theo tháng:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Kết quả:
# Kết quả theo tháng:
#   Tháng 1: $+250.30
#   Tháng 2: $-45.20
#   Tháng 3: $+180.50
```

---

## Lỗi thường gặp

**Lỗi 1: Nhầm với lợi nhuận thả nổi**
```python
# get_profit() = lợi nhuận ĐÃ THỰC HIỆN (vị thế đã đóng)
realized = await sugar.get_profit_today()

# get_total_profit() = lợi nhuận THẢ NỔI (vị thế đang mở)
floating = await sugar.get_total_profit()

# Hai giá trị này khác nhau!
print(f"Đã thực hiện: ${realized:.2f}")
print(f"Thả nổi: ${floating:.2f}")
```

**Lỗi 2: Mong đợi None thay vì 0**
```python
# Trả về 0.0 nếu không có giao dịch, không phải None
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, but valid
    print("Có lãi/lỗ")
```

**Cách xử lý:** So sánh rõ ràng
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Lãi: ${profit:.2f}")
elif profit < 0:
    print(f"Lỗ: ${abs(profit):.2f}")
else:
    print("Không có giao dịch hoặc đang hòa vốn")
```

**Lỗi 3: Không tính commission/swap**
```python
# get_profit() chỉ cộng field order.profit
# Không trừ riêng commission và swap
profit = await sugar.get_profit_today()
# Đây là lợi nhuận gộp, không phải lợi nhuận ròng
```

**Cách xử lý:** Dùng get_daily_stats để xem chi tiết
```python
stats = await sugar.get_daily_stats()
print(f"Lợi nhuận gộp: ${stats.total_profit:.2f}")
print(f"Commission: ${stats.total_commission:.2f}")
print(f"Swap: ${stats.total_swap:.2f}")
print(f"Lợi nhuận ròng: ${stats.net_profit:.2f}")
```

---

## Mẹo hữu ích

**Mẹo 1: Mục tiêu lợi nhuận trong ngày**
```python
# Đặt mục tiêu lợi nhuận trong ngày
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Đã đạt mục tiêu: ${profit:.2f}")

    # Dừng giao dịch trong ngày
    await sugar.close_all_positions()
```

**Mẹo 2: So sánh hôm nay với hôm qua**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Hôm nay: ${today:.2f}")
print(f"Hôm qua: ${yesterday:.2f}")
print(f"Mức thay đổi: ${change:+.2f}")
```

**Mẹo 3: Lợi nhuận theo ngày trong tuần**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Tính lợi nhuận trung bình theo từng ngày trong tuần."""
    from collections import defaultdict

    # Lấy dữ liệu tháng trước
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=Thứ Hai, 6=Chủ Nhật
        by_weekday[weekday].append(deal.profit)

    days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: trung bình ${avg:.2f}")
```

---

## 📚 Xem thêm

- [get_deals](get_deals.md) - Lấy deal lịch sử (vị thế)
- [get_daily_stats](get_daily_stats.md) - Thống kê hằng ngày đầy đủ, gồm commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Lợi nhuận thả nổi (vị thế đang mở)
