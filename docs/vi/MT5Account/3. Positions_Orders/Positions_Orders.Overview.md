# MT5Account - Tổng quan về vị thế và lệnh

> Quản lý các vị thế đang mở, lệnh chờ và dữ liệu giao dịch trong quá khứ. Tra cứu giá trị tick và phân tích hiệu quả giao dịch.

## 📁 Trong nhóm này có gì

* **[positions_total](./positions_total.md)** - chỉ **đếm số lượng** vị thế đang mở (kiểm tra gọn nhẹ).
* **[opened_orders](./opened_orders.md)** - lấy **đầy đủ thông tin** về mọi lệnh chờ và vị thế đang mở.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - chỉ lấy **ID ticket** của các lệnh/vị thế đang mở (nhẹ hơn dữ liệu chi tiết).
* **[order_history](./order_history.md)** - lấy **lệnh và giao dịch trong lịch sử** theo khoảng thời gian, có phân trang.
* **[positions_history](./positions_history.md)** - lấy **các vị thế đã đóng trong lịch sử**, lọc theo thời điểm mở.
* **[tick_value_with_size](./tick_value_with_size.md)** - lấy **giá trị tick và kích thước hợp đồng** của nhiều mã giao dịch (để tính P/L).

---

## 📚 Hướng dẫn từng bước

Muốn xem phần giải thích chi tiết và phân tích code theo từng dòng? Hãy xem các hướng dẫn sau:

* **[positions_total - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - Cách hoạt động](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Giải thích đơn giản

* **positions_total** - nhanh chóng **đếm** số vị thế đang mở (không lấy thông tin chi tiết).
* **opened_orders** - lấy **ảnh chụp đầy đủ** về tất cả lệnh chờ và vị thế đang mở.
* **opened_orders_tickets** - chỉ lấy **ID ticket** (hiệu quả hơn khi không cần dữ liệu chi tiết).
* **order_history** - lấy **lệnh/giao dịch trước đây** trong một khoảng ngày.
* **positions_history** - lấy **các vị thế đã đóng** cùng dữ liệu lãi/lỗ.
* **tick_value_with_size** - lấy **giá trị tick** để tính lợi nhuận trên mỗi pip.

> Mẹo chọn nhanh: chỉ cần **số lượng** thì dùng `positions_total()`; cần **ID ticket** thì dùng `opened_orders_tickets()`; cần **đầy đủ thông tin** thì dùng `opened_orders()`; cần **lịch sử** thì dùng `order_history()` hoặc `positions_history()`.

---

## Chọn nhanh

| Nhu cầu                                               | Dùng                      | Giá trị trả về              | Tham số chính                       |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Đếm vị thế đang mở                                    | `positions_total`         | PositionsTotalData (số lượng) | *(không có)*                     |
| Đầy đủ thông tin về lệnh/vị thế đang mở                | `opened_orders`           | OpenedOrdersData (danh sách) | Chế độ sắp xếp (không bắt buộc)  |
| Chỉ lấy ID ticket của các mục đang mở                  | `opened_orders_tickets`   | Danh sách ID ticket        | *(không có)*                        |
| Lệnh trong lịch sử theo khoảng thời gian              | `order_history`           | OrdersHistoryData          | from_dt, to_dt, chế độ sắp xếp, trang |
| Vị thế đã đóng trong lịch sử                          | `positions_history`       | PositionsHistoryData       | sort_type, khoảng thời gian mở, trang |
| Giá trị tick và kích thước hợp đồng                   | `tick_value_with_size`    | TickValueWithSizeData      | Danh sách tên mã giao dịch                |

---

## ℹ️ Lưu ý và liên kết liên quan

* **positions_total** - cách nhanh nhất để kiểm tra có vị thế nào đang mở hay không (chỉ đếm, không lấy chi tiết).
* **opened_orders và opened_orders_tickets** - dùng bản tickets để giảm dữ liệu trả về khi chỉ cần ID.
* **order_history và positions_history** - order_history lấy lệnh/giao dịch; positions_history lấy các vị thế đã đóng.
* **Phân trang** - order_history và positions_history hỗ trợ phân trang khi dữ liệu lớn (dùng tham số page và kích thước).
* **Bộ lọc thời gian** - order_history lọc theo thời điểm đóng; positions_history lọc theo thời điểm mở.
* **Giá trị tick** - cần thiết để tính P/L theo pip/tick; nhân giá trị này với mức biến động pip và khối lượng lot.
* **Kích thước hợp đồng** - thường là 100.000 với các cặp forex chính và 100 với kim loại (tùy mã giao dịch).

---

## 🟢 Ví dụ ngắn

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Lấy số vị thế đang mở
data = await account.positions_total()
print(f"Số vị thế đang mở: {data.total_positions}")
```

```python
# Lấy tất cả lệnh và vị thế đang mở
data = await account.opened_orders()

print(f"Số lệnh chờ: {len(data.opened_orders)}")
print(f"Số vị thế đang mở: {len(data.position_infos)}")

# Hiển thị các vị thế
for pos in data.position_infos:
    print(f"Vị thế #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Chỉ lấy ID ticket (dữ liệu gọn nhẹ)
data = await account.opened_orders_tickets()

print(f"Ticket của lệnh: {data.opened_orders_tickets}")
print(f"Ticket của vị thế: {data.opened_position_tickets}")
```

```python
# Lấy lịch sử lệnh trong 7 ngày gần nhất
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Tổng số lệnh: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Giao dịch: ${item.history_deal.profit:.2f}")
```

```python
# Lấy các vị thế đã đóng trong 30 ngày gần nhất
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Số vị thế đã đóng: {len(data.history_positions)}")
print(f"Tổng lợi nhuận: ${total_profit:+.2f}")
```

```python
# Lấy giá trị tick của các mã giao dịch
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Giá trị tick=${info.TradeTickValue:.2f}, "
          f"Kích thước hợp đồng={info.TradeContractSize:.0f}")
```

```python
# Kiểm tra có thể mở vị thế mới hay không (giới hạn vị thế)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Đã đạt giới hạn vị thế!")
else:
    print(f"[OK] Có thể mở thêm {max_positions - data.total_positions} vị thế")
```

```python
# Tính tổng P/L thả nổi
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Tổng P/L thả nổi: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Tài khoản đang bị sụt giảm")
```

```python
# Theo dõi vị thế mới
async def monitor_positions(interval: float = 5.0):
    """Theo dõi các thay đổi về vị thế"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Vị thế mới: #{ticket}")
        for ticket in closed:
            print(f"[-] Vị thế đã đóng: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Phân tích hiệu quả giao dịch
async def analyze_performance(days: int = 30):
    """Phân tích hiệu quả giao dịch trong N ngày gần nhất"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nHiệu quả giao dịch trong {days} ngày gần nhất:")
    print(f"  Tổng số giao dịch: {total}")
    print(f"  Có lãi: {wins} ({win_rate:.1f}%)")
    print(f"  Thua lỗ: {losses}")
    print(f"  Lợi nhuận ròng: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Tính lợi nhuận trên mỗi pip để xác định khối lượng vị thế
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Tính khối lượng vị thế dựa trên mức rủi ro"""
    # Lấy giá trị tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Giả sử khối lượng là 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 tick trên mỗi pip

    # Tính khối lượng lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Tính khối lượng vị thế cho {symbol}:")
    print(f"  Mức rủi ro: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pip")
    print(f"  Khối lượng lot: {lots:.2f}")

    return lots

# Cách dùng:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Xem thêm

* **Thông tin tài khoản:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - lấy số dư, vốn chủ sở hữu và đòn bẩy của tài khoản
* **Thông tin mã giao dịch:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - lấy giá và tham số của mã giao dịch
* **Thao tác giao dịch:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - đặt và quản lý lệnh
