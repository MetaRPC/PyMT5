# Sửa SL/TP của vị thế (`modify_position_sltp`)

> **Sugar method:** Sửa Stop Loss và/hoặc Take Profit của vị thế đang mở.

**Thông tin API:**

* **Phương thức:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **Giá trị trả về:** `True` nếu sửa thành công, nếu không thì `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Có | - | Ticket của vị thế |
| `sl` | `Optional[float]` | Không | `None` | Giá Stop Loss mới (`None` để giữ nguyên giá hiện tại) |
| `tp` | `Optional[float]` | Không | `None` | Giá Take Profit mới (`None` để giữ nguyên giá hiện tại) |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `bool` | `True` nếu sửa thành công (return_code == 10009), nếu không thì `False` |

**Phát sinh:**
- `ValueError` nếu không tìm thấy vị thế có ticket đã cho

---

## 🏛️ Điều cần biết

**Method này thực hiện:**

- Lấy vị thế hiện tại theo ticket
- Sửa Stop Loss và/hoặc Take Profit
- Giữ nguyên các giá trị không được sửa
- Xác minh yêu cầu sửa với terminal

**Cách hoạt động chính:**

- Truyền `None` để giữ nguyên SL hoặc TP hiện tại
- Phải tuân thủ mức stop tối thiểu của broker
- SL/TP phải phù hợp với hướng của vị thế
- Trả về False nếu thao tác sửa thất bại

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar lấy tất cả vị thế qua Service.get_opened_orders()
2. Sugar tìm vị thế có ticket khớp
3. Nếu không tìm thấy, phát sinh ValueError
4. Sugar giữ nguyên SL/TP hiện tại nếu giá trị mới là None
5. Sugar tạo OrderModifyRequest kèm ticket và SL/TP mới
6. Sugar gọi Service.modify_order()
7. Service chuyển tiếp yêu cầu đến Account.order_modify()
8. Trả về True nếu returned_code == 10009, nếu không thì False

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1196`
- Service: `src/pymt5/mt5_service.py:963`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## Khi nào nên dùng

**Dùng `modify_position_sltp()` khi:**

- Điều chỉnh Stop Loss sau khi vị thế có lãi
- Đặt Take Profit sau khi mở vị thế
- Triển khai chiến lược trailing stop
- Điều chỉnh để quản lý rủi ro

**Không nên dùng khi:**

- Chỉ muốn sửa SL (dùng `modify_position_sl()` cho rõ ràng)
- Chỉ muốn sửa TP (dùng `modify_position_tp()` cho rõ ràng)
- Vị thế đã được đóng

---

## 🔗 Ví dụ

### Ví dụ 1: Thêm SL/TP cho vị thế hiện có

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế không có SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Đã mở vị thế: #{ticket}")

    # Thêm SL/TP sau khi mở vị thế
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss ở mức 1.0800
        tp=1.0950   # Take Profit ở mức 1.0950
    )

    if success:
        print("Đã thêm SL/TP thành công")
    else:
        print("Thêm SL/TP thất bại")

```

### Ví dụ 2: Đưa Stop Loss về mức hòa vốn

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế BUY tại 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL ban đầu cách 50 pip
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Theo dõi vị thế
    while True:
        current_price = await sugar.get_bid()

        # Đưa SL về hòa vốn khi đạt lợi nhuận 30 pip
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Đưa SL về giá vào lệnh (hòa vốn)
                tp=None          # Giữ nguyên TP
            )

            if success:
                print("Đã đưa Stop Loss về mức hòa vốn")
                break

        await asyncio.sleep(5)

```

### Ví dụ 3: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế BUY
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pip

    best_price = entry_price
    current_sl = entry_price - 0.0050  # SL ban đầu cách 50 pip

    # Đặt SL ban đầu
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Dời stop theo giá
    while True:
        current_price = await sugar.get_bid()

        # Cập nhật mức giá tốt nhất
        if current_price > best_price:
            best_price = current_price

            # Tính SL mới
            new_sl = best_price - trailing_distance

            # Chỉ dời SL lên cao hơn, không dời xuống
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"Đã dời SL theo giá đến {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Lỗi thường gặp

**Lỗi 1: Đặt SL/TP sai hướng**
```python
# Vị thế BUY được mở tại 1.0850
ticket = await sugar.buy_market()

# LỖI: SL cao hơn giá vào lệnh, TP thấp hơn giá vào lệnh (ngược hướng!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # SAI: SL cao hơn giá vào lệnh
    tp=1.0800   # SAI: TP thấp hơn giá vào lệnh
)
# Thao tác sửa có thể sẽ thất bại
```

**Cách xử lý:** Hãy nhớ: với BUY, SL ở dưới và TP ở trên giá vào lệnh
```python
# Vị thế BUY tại 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Đúng: SL thấp hơn giá vào lệnh
    tp=1.0950   # Đúng: TP cao hơn giá vào lệnh
)
```

**Lỗi 2: Không xử lý trường hợp không tìm thấy vị thế**
```python
# Vị thế đã đóng hoặc ticket không hợp lệ
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**Cách xử lý:** Trước tiên, kiểm tra vị thế có tồn tại hay không
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Không tìm thấy vị thế {ticket}")
```

**Lỗi 3: SL/TP quá gần giá hiện tại**
```python
# Broker yêu cầu khoảng cách stop tối thiểu là 10 pip
bid = await sugar.get_bid()  # 1.0850

# LỖI: SL chỉ cách 2 pip (mức tối thiểu của broker là 10 pip)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Quá gần!
)
# Trả về False
```

**Cách xử lý:** Tuân thủ mức stop tối thiểu của broker
```python
bid = await sugar.get_bid()

# Dùng khoảng cách ít nhất bằng mức tối thiểu của broker (ví dụ: 10 pip)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # Cách 10 pip
)
```

---

## Mẹo hữu ích

**Mẹo 1: Chỉ sửa những gì cần thiết**
```python
# Chỉ sửa SL, giữ nguyên TP
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Chỉ sửa TP, giữ nguyên SL
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Sửa cả hai
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Mẹo 2: Xóa SL/TP bằng cách đặt giá trị bằng 0**
```python
# Xóa Stop Loss và Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**Mẹo 3: Sửa hàng loạt nhiều vị thế**
```python
# Sửa SL cho tất cả vị thế
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Đưa SL về hòa vốn cho tất cả vị thế đang có lãi
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Giá vào lệnh
            tp=None
        )
        print(f"Đã đưa vị thế #{pos.ticket} về hòa vốn")
```

---

## 📚 Xem thêm

- [modify_position_sl](modify_position_sl.md) - Chỉ sửa Stop Loss
- [modify_position_tp](modify_position_tp.md) - Chỉ sửa Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mở vị thế kèm SL/TP
- [close_position](close_position.md) - Đóng toàn bộ vị thế
