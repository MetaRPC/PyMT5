# Lấy tất cả vị thế đang mở (`get_open_positions`)

> **Sugar method:** Trả về danh sách tất cả vị thế hiện đang mở.

**Thông tin API:**

* **Phương thức:** `sugar.get_open_positions()`
* **Giá trị trả về:** Danh sách các object vị thế
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def get_open_positions(self)
```

---

## 🔽 Tham số đầu vào

Không có

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `list[PositionInfo]` | Danh sách tất cả vị thế đang mở (danh sách rỗng nếu không có) |

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy tất cả vị thế hiện đang mở từ terminal
- Trả kết quả dưới dạng danh sách Python
- Mỗi vị thế có đầy đủ thông tin (ticket, symbol, volume, profit, v.v.)
- Trả về danh sách rỗng nếu không có vị thế nào đang mở

**Cách hoạt động chính:**

- Trả về object vị thế thực tế (không phải bản tóm tắt)
- Danh sách có thể rỗng nếu không có vị thế
- Mỗi vị thế có: ticket, symbol, type, volume, price_open, profit, sl, tp, v.v.
- Sắp xếp theo chế độ mặc định (0)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**Chuỗi lời gọi:**

1. Sugar gọi Service.get_opened_orders() với sort_mode=0
2. Service chuyển tiếp yêu cầu đến Account.opened_orders()
3. Account gửi request gRPC đến terminal
4. Terminal trả về tất cả vị thế đang mở
5. Sugar chuyển position_infos thành danh sách Python
6. Trả về danh sách (có thể rỗng)

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1338`
- Service: `src/pymt5/mt5_service.py:742`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## Khi nào nên dùng

**Dùng `get_open_positions()` khi:**

- Cần duyệt qua tất cả vị thế
- Cần kiểm tra thông tin chi tiết của vị thế
- Cần tạo bộ lọc vị thế tùy chỉnh
- Cần theo dõi tất cả giao dịch đang hoạt động

**Không nên dùng khi:**

- Chỉ cần số lượng vị thế (dùng `count_open_positions()`)
- Chỉ cần kiểm tra có vị thế hay không (dùng `has_open_position()`)
- Chỉ cần một vị thế cụ thể (dùng `get_position_by_ticket()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Liệt kê tất cả vị thế

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Lấy tất cả vị thế
    positions = await sugar.get_open_positions()

    if not positions:
        print("Không có vị thế đang mở")
    else:
        print(f"Số vị thế đang mở: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Lợi nhuận: ${pos.profit:.2f}")

# Kết quả:
# Số vị thế đang mở: 3
# #123456: EURUSD 0.1 lot, Lợi nhuận: $12.50
# #123457: GBPUSD 0.05 lot, Lợi nhuận: -$5.30
# #123458: USDJPY 0.2 lot, Lợi nhuận: $25.80
```

### Ví dụ 2: Tính thống kê

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # Tính các số liệu thống kê
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"Tổng số vị thế: {len(positions)}")
        print(f"Tổng volume: {total_volume} lot")
        print(f"Tổng lợi nhuận: ${total_profit:.2f}")
        print(f"Có lãi: {profitable}, thua lỗ: {losing}")
```

### Ví dụ 3: Đóng tất cả vị thế đang có lãi

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"Đã đóng #{pos.ticket} với lợi nhuận ${pos.profit:.2f}")

    print(f"Đã đóng {closed_count} vị thế có lãi")
```

---

## Lỗi thường gặp

**Lỗi 1: Cho rằng danh sách vị thế không bao giờ rỗng**
```python
# LỖI: Chương trình sẽ phát sinh lỗi nếu không có vị thế
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError if empty
```

**Cách xử lý:** Luôn kiểm tra danh sách có rỗng hay không
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("Không có vị thế đang mở")
```

**Lỗi 2: Thay đổi danh sách trong khi đang duyệt**
```python
# LỖI: Thay đổi danh sách trong khi đang duyệt
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # Danh sách có thể thay đổi trong lúc duyệt
```

**Cách xử lý:** Duyệt bản sao hoặc lấy danh sách ticket trước
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**Lỗi 3: Không xử lý các loại vị thế**
```python
# Coi tất cả vị thế đều là BUY
for pos in positions:
    # pos.type có thể là SELL!
    pass
```

**Cách xử lý:** Kiểm tra loại vị thế
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"Vị thế BUY: {pos.symbol}")
    else:  # SELL
        print(f"Vị thế SELL: {pos.symbol}")
```

---

## Mẹo hữu ích

**Mẹo 1: Lọc theo nhiều tiêu chí**
```python
positions = await sugar.get_open_positions()

# Lấy các vị thế EUR volume lớn đang có lãi
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"Tìm thấy {len(eur_profitable)} vị thế EUR volume lớn đang có lãi")
```

**Mẹo 2: Nhóm theo symbol**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# Nhóm vị thế theo symbol
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} vị thế, "
          f"{total_volume} lot, ${total_profit:.2f}")
```

**Mẹo 3: Sắp xếp theo lợi nhuận**

```python
positions = await sugar.get_open_positions()

# Sắp xếp theo lợi nhuận (giảm dần)
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("Các vị thế có kết quả tốt nhất:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 Xem thêm

- [get_position_by_ticket](get_position_by_ticket.md) - Lấy vị thế cụ thể
- [get_positions_by_symbol](get_positions_by_symbol.md) - Lọc theo symbol
- [count_open_positions](count_open_positions.md) - Lấy số lượng vị thế
- [has_open_position](has_open_position.md) - Kiểm tra có vị thế hay không
