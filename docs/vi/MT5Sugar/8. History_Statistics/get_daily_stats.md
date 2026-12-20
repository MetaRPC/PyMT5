# Lấy thống kê hằng ngày (`get_daily_stats`)

> **Sugar method:** Trả về thống kê giao dịch đầy đủ cho ngày được chọn.

**Thông tin API:**

* **Phương thức:** `sugar.get_daily_stats(target_date)`
* **Giá trị trả về:** Dataclass `DailyStats` chứa đầy đủ số liệu thống kê
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Không | `None` | Ngày cần lấy thống kê (`None` = hôm nay) |

---

## Giá trị trả về

Dataclass `DailyStats` có các field sau:

| Field | Kiểu | Mô tả |
|-------|------|-------------|
| `date` | `date` | Ngày áp dụng cho số liệu thống kê |
| `deals_count` | `int` | Số vị thế đã đóng |
| `profit` | `float` | Tổng lãi/lỗ gộp |
| `commission` | `float` | Tổng commission đã trả |
| `swap` | `float` | Tổng swap (phí qua đêm) |
| `volume` | `float` | Tổng volume giao dịch tính bằng lot |

**Field được tính:**

- `net_profit = profit + commission + swap` (tự tính thủ công)

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy tất cả vị thế đã đóng trong ngày được chỉ định
- Tính toán số liệu thống kê đầy đủ
- Trả về object `DailyStats` có cấu trúc
- Bao gồm chi tiết commission và swap

**Cách hoạt động chính:**

- Mặc định dùng ngày hôm nay nếu không chỉ định ngày
- Lấy tối đa 10.000 vị thế
- Commission thường là số âm
- Swap có thể dương hoặc âm
- Vẫn trả về thống kê nếu không có deal (mọi giá trị đều bằng 0)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**Chuỗi lời gọi:**

1. Sugar chuyển ngày thành khoảng datetime (00:00:00 đến 23:59:59)
2. Sugar gọi Service.get_positions_history() cho ngày đó
3. Sugar duyệt history_positions
4. Sugar tính tổng profit, commission, swap và volume
5. Trả về dataclass `DailyStats` chứa kết quả

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## Khi nào nên dùng

**Dùng `get_daily_stats()` khi:**

- Cần báo cáo chi tiết đầy đủ trong ngày
- Cần theo dõi chi phí commission
- Cần phân tích lợi nhuận ròng sau phí
- Cần lập báo cáo kết quả hằng ngày
- Cần phân tích volume

**Không nên dùng khi:**

- Chỉ cần lợi nhuận gộp (dùng `get_profit()`)
- Cần chi tiết deal (dùng `get_deals()`)
- Cần thống kê nhiều ngày (gọi method nhiều lần)

---

## 🔗 Ví dụ

### Ví dụ 1: Thống kê đầy đủ trong ngày hôm nay

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy thống kê của hôm nay
    stats = await sugar.get_daily_stats()

    # Tính lợi nhuận ròng
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Báo cáo ngày {stats.date}:")
    print(f"  Số giao dịch: {stats.deals_count}")
    print(f"  Volume: {stats.volume} lot")
    print(f"  Lợi nhuận gộp: ${stats.profit:.2f}")
    print(f"  Commission: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  Lợi nhuận ròng: ${net_profit:.2f}")

# Kết quả:
# Báo cáo ngày 2026-02-03:
#   Số giao dịch: 12
#   Volume: 1.5 lot
#   Lợi nhuận gộp: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Lợi nhuận ròng: $163.10
```

### Ví dụ 2: So sánh nhiều ngày

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy dữ liệu 5 ngày gần nhất
    print("Kết quả 5 ngày gần nhất:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} giao dịch, "
              f"P&L ròng ${net:+.2f}")

# Kết quả:
# Kết quả 5 ngày gần nhất:
# 2026-02-03: 12 giao dịch, P&L ròng $+163.10
# 2026-02-02: 8 giao dịch, P&L ròng $-45.20
# 2026-02-01: 15 giao dịch, P&L ròng $+220.50
```

### Ví dụ 3: Phân tích chi phí

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Tính chi phí trên mỗi giao dịch
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print("Phân tích chi phí:")
        print(f"  Commission trung bình mỗi giao dịch: ${avg_commission:.2f}")
        print(f"  Tổng chi phí giao dịch: ${total_costs:.2f}")
        print(f"  Chi phí theo % lợi nhuận gộp: {costs_pct:.1f}%")
```

---

## Lỗi thường gặp

**Lỗi 1: Quên rằng commission là số âm**
```python
stats = await sugar.get_daily_stats()

# LỖI: Commission vốn đã là số âm, không trừ thêm lần nữa
net_profit = stats.profit - stats.commission  # WRONG!

# ĐÚNG: Commission là số âm nên hãy cộng giá trị đó
net_profit = stats.profit + stats.commission  # RIGHT
```

**Lỗi 2: Không kiểm tra deals_count**
```python
stats = await sugar.get_daily_stats()

# Tính trung bình mà không kiểm tra giá trị 0
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError if no deals
```

**Cách xử lý:** Luôn kiểm tra deals_count trước
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Lỗi 3: Cho rằng dữ liệu lịch sử luôn tồn tại**
```python
# Yêu cầu dữ liệu của ngày trước khi tài khoản được tạo
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Trả về toàn số 0, không phát sinh lỗi
```

**Cách xử lý:** Kiểm tra dữ liệu có tồn tại hay không
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Không có giao dịch trong ngày này")
```

---

## Mẹo hữu ích

**Mẹo 1: Tạo helper tính lợi nhuận ròng**
```python
def calculate_net(stats):
    """Tính lợi nhuận ròng từ DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Lợi nhuận ròng: ${net:.2f}")
```

**Mẹo 2: Tổng kết theo tuần**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Tổng hợp số liệu thống kê trong tuần."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Lấy dữ liệu 7 ngày gần nhất
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print("Tổng kết tuần:")
    print(f"  Tổng số giao dịch: {total_deals}")
    print(f"  Tổng volume: {total_volume} lot")
    print(f"  Lợi nhuận ròng: ${net_profit:.2f}")
```

**Mẹo 3: Tính profit factor**
```python
async def profit_factor():
    """Tính profit factor (lợi nhuận gộp / khoản lỗ gộp)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Lấy dữ liệu tháng này
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Hệ số lợi nhuận: {pf:.2f}")
    else:
        print("Không có giao dịch thua lỗ")
```

---

## 📚 Xem thêm

- [get_deals](get_deals.md) - Lấy deal lịch sử
- [get_profit](get_profit.md) - Lấy lợi nhuận gộp trong khoảng thời gian
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Lợi nhuận thả nổi
