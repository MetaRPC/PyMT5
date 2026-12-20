# Chỉ sửa Take Profit của vị thế (`modify_position_tp`)

> **Sugar method:** Method tiện ích chỉ sửa Take Profit của một vị thế.

**Thông tin API:**

* **Phương thức:** `sugar.modify_position_tp(ticket, tp)`
* **Giá trị trả về:** `True` nếu sửa thành công, nếu không thì `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Có | - | Ticket của vị thế |
| `tp` | `float` | Có | - | Giá Take Profit mới |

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

- Chỉ sửa giá Take Profit
- Giữ nguyên Stop Loss
- Là wrapper tiện ích cho `modify_position_sltp()`
- Cung cấp cú pháp gọn hơn khi chỉ sửa TP

**Cách hoạt động chính:**

- Stop Loss không thay đổi
- Phải tuân thủ mức stop tối thiểu của broker
- TP phải phù hợp với hướng của vị thế
- Bên trong gọi `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar gọi modify_position_sltp() với tham số tp và sl=None
2. Xem [modify_position_sltp](modify_position_sltp.md) để biết đầy đủ chuỗi lời gọi
3. Giá trị Stop Loss được giữ nguyên theo vị thế hiện tại

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## Khi nào nên dùng

**Dùng `modify_position_tp()` khi:**

- Chỉ cần thay đổi Take Profit
- Muốn nới rộng mục tiêu lợi nhuận
- Muốn thêm TP cho vị thế chưa có TP
- Cần giữ nguyên Stop Loss

**Không nên dùng khi:**

- Cần sửa cả SL và TP (dùng `modify_position_sltp()`)
- Chỉ muốn sửa SL (dùng `modify_position_sl()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Thêm TP cho vị thế

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế không có TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # Ban đầu chưa đặt TP
    )

    print(f"Đã mở vị thế #{ticket}, chỉ có SL")

    # Sau đó thêm Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP cách 100 pip

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Đã thêm TP tại mức {tp_price}")

```

### Ví dụ 2: Nới rộng mục tiêu lợi nhuận

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế với TP thận trọng
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP ban đầu: {initial_tp} (50 pip)")

    # Nếu xu hướng tiếp tục, nới rộng TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Nới TP lên mức 100 pip
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"Đã nới TP lên {new_tp} (100 pip)")

```

### Ví dụ 3: TP linh hoạt dựa trên biến động

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Tính TP dựa trên biến động giá gần đây (đã đơn giản hóa)
    # Trong thực tế, hãy dùng ATR hoặc thước đo biến động khác
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Đặt TP bằng 3 lần spread hiện tại
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Đã đặt TP linh hoạt tại {tp_price}")
        print(f"Khoảng cách TP: {tp_distance:.5f}")

```

---

## Lỗi thường gặp

**Lỗi 1: Quên rằng SL vẫn giữ nguyên**
```python
# Nếu vị thế có SL ở mức 1.0800 thì SL vẫn giữ ở mức đó
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL vẫn là 1.0800, không bị xóa
```

**Cách xử lý:** Muốn sửa cả SL thì dùng modify_position_sltp()
```python
# Điều chỉnh cả hai
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**Lỗi 2: Đặt TP sai hướng**
```python
# Vị thế BUY tại 1.0850
ticket = await sugar.buy_market()

# LỖI: TP thấp hơn giá vào lệnh
await sugar.modify_position_tp(ticket, tp=1.0800)  # Sai chiều
```

**Cách xử lý:** Hãy nhớ: với BUY, TP phải cao hơn giá vào lệnh
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**Lỗi 3: Đặt TP quá gần**
```python
# Broker yêu cầu khoảng cách tối thiểu
bid = await sugar.get_bid()  # 1.0850

# LỖI: TP chỉ cách 2 pip (mức tối thiểu của broker là 10 pip)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Trả về False
```

**Cách xử lý:** Tuân thủ mức stop tối thiểu của broker
```python
bid = await sugar.get_bid()

# Dùng ít nhất mức tối thiểu của broker (ví dụ: 10 pip)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## Mẹo hữu ích

**Mẹo 1: Xóa TP bằng cách đặt giá trị bằng 0**
```python
# Xóa Take Profit (giữ nguyên SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**Mẹo 2: Điều chỉnh TP theo quy mô vị thế**
```python
# Vị thế lớn hơn = TP gần hơn (rủi ro thấp hơn)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Vị thế lớn: TP thận trọng (50 pip)
        tp = pos.price_open + 0.0050
    else:
        # Vị thế nhỏ: TP xa hơn (100 pip)
        tp = pos.price_open + 0.0100

    # Áp dụng cho vị thế BUY
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**Mẹo 3: Điều chỉnh TP tăng dần**
```python
# Nới TP khi vị thế tiếp tục có lãi
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Các mức mục tiêu tăng dần

for new_tp in tps:
    # Chờ giá tiến gần mức TP hiện tại
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"Đã nới TP lên {new_tp}")
```

---

## 📚 Xem thêm

- [modify_position_sl](modify_position_sl.md) - Chỉ sửa Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - Sửa cả SL và TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mở vị thế kèm SL/TP
- [close_position](close_position.md) - Đóng vị thế
