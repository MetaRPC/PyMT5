# Lấy deal lịch sử (`get_deals`)

> **Sugar method:** Lấy các vị thế đã đóng (deal) trong khoảng thời gian được chỉ định.

**Thông tin API:**

* **Phương thức:** `sugar.get_deals(period, from_date, to_date)`
* **Giá trị trả về:** Danh sách object vị thế đã đóng
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | Danh sách object vị thế đã đóng (danh sách rỗng nếu không có deal) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy các vị thế đã đóng từ lịch sử
- Hỗ trợ khoảng thời gian định sẵn qua enum Period
- Trả về đầy đủ thông tin vị thế (ticket, symbol, profit, commission, swap, v.v.)
- Lấy tối đa 10.000 vị thế trong mỗi request

**Cách hoạt động chính:**

- Dùng positions_history (bao gồm profit/commission/swap)
- Sắp xếp theo thời gian mở tăng dần
- Trả về danh sách rỗng nếu không có deal
- Khoảng thời gian CUSTOM yêu cầu from_date và to_date

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar chuyển enum Period thành khoảng datetime
2. Sugar gọi Service.get_positions_history() với khoảng ngày đó
3. Service chuyển tiếp yêu cầu đến Account.positions_history()
4. Account gửi request gRPC đến terminal
5. Trả về danh sách history_positions (tối đa 10.000)

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Các method tiện ích

Tất cả các method này đều gọi `get_deals()` ở bên trong với khoảng thời gian khác nhau:

```python
# Deal trong hôm nay
deals = await sugar.get_deals_today()
# Tương đương: await sugar.get_deals(Period.TODAY)

# Deal trong hôm qua
deals = await sugar.get_deals_yesterday()
# Tương đương: await sugar.get_deals(Period.YESTERDAY)

# Deal trong tuần này (từ thứ Hai đến hôm nay)
deals = await sugar.get_deals_this_week()
# Tương đương: await sugar.get_deals(Period.THIS_WEEK)

# Deal trong tháng này
deals = await sugar.get_deals_this_month()
# Tương đương: await sugar.get_deals(Period.THIS_MONTH)

# Khoảng ngày tùy chỉnh
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Tương đương: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Khi nào nên dùng

**Dùng `get_deals()` khi:**

- Phân tích lịch sử giao dịch
- Tính thống kê (tỷ lệ thắng, lợi nhuận trung bình, v.v.)
- Xem lại các giao dịch trước đây
- Tạo nhật ký giao dịch

**Không nên dùng khi:**

- Chỉ cần tổng lợi nhuận (dùng `get_profit()`)
- Cần các vị thế đang mở (dùng `get_open_positions()`)
- Cần dữ liệu thời gian thực (method này trả về dữ liệu lịch sử)

---

## 🔗 Ví dụ

### Ví dụ 1: Deal trong hôm nay

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy deal trong hôm nay
    deals = await sugar.get_deals(Period.TODAY)
    # Hoặc: deals = await sugar.get_deals_today()

    print(f"Số deal hôm nay: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lot, "
              f"Lợi nhuận: ${deal.profit:.2f}")

# Kết quả:
# Số deal hôm nay: 5
# #123456: EURUSD 0.1 lot, Lợi nhuận: $12.50
# #123457: GBPUSD 0.05 lot, Lợi nhuận: -$3.20
```

### Ví dụ 2: Kết quả trong tuần này

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy deal trong tuần này
    deals = await sugar.get_deals_this_week()

    if deals:
        # Tính các số liệu thống kê
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print("Kết quả trong tuần này:")
        print(f"  Tổng số giao dịch: {total_trades}")
        print(f"  Tỷ lệ thắng: {win_rate:.1f}%")
        print(f"  Tổng P&L: ${total_profit:.2f}")
```

### Ví dụ 3: Phân tích khoảng ngày tùy chỉnh

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy deal trong tháng 1 năm 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Hoặc: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Phân tích theo symbol
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Thống kê theo symbol trong tháng 1 năm 2024:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} giao dịch, ${profit:.2f}")
```

---

## Lỗi thường gặp

**Lỗi 1: Thiếu from_date/to_date khi dùng khoảng thời gian CUSTOM**
```python
# LỖI: CUSTOM yêu cầu ngày bắt đầu và ngày kết thúc
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Cách xử lý:** Luôn truyền ngày khi dùng CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Lỗi 2: Cho rằng danh sách không bao giờ rỗng**
```python
# LỖI: Phát sinh lỗi nếu không có deal
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError nếu danh sách rỗng
```

**Cách xử lý:** Kiểm tra danh sách có rỗng hay không
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Hôm nay không có deal")
```

**Lỗi 3: Vượt quá giới hạn 10.000 vị thế**
```python
# Lấy deal trong cả năm
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Trả về tối đa 10.000 vị thế
```

**Cách xử lý:** Chia khoảng ngày dài thành các khoảng nhỏ
```python
# Với khoảng thời gian dài, lấy deal theo từng tháng
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Mẹo hữu ích

**Mẹo 1: Tính tỷ lệ thắng**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Tỷ lệ thắng: {win_rate:.1f}%")
```

**Mẹo 2: Tìm giao dịch tốt nhất/kém nhất**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Giao dịch tốt nhất: #{best.ticket} ${best.profit:.2f}")
    print(f"Giao dịch kém nhất: #{worst.ticket} ${worst.profit:.2f}")
```

**Mẹo 3: Lợi nhuận trung bình mỗi giao dịch**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Trung bình mỗi giao dịch: ${avg_profit:.2f}")
```

---

## 📚 Xem thêm

- [get_profit](get_profit.md) - Lấy tổng lợi nhuận trong khoảng thời gian
- [get_daily_stats](get_daily_stats.md) - Thống kê hằng ngày đầy đủ
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Các vị thế hiện tại
