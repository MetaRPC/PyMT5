# Chỉ sửa Stop Loss của vị thế (`modify_position_sl`)

> **Sugar method:** Method tiện ích chỉ sửa Stop Loss của một vị thế.

**Thông tin API:**

* **Phương thức:** `sugar.modify_position_sl(ticket, sl)`
* **Giá trị trả về:** `True` nếu sửa thành công, nếu không thì `False`
* **Cấp API:** Cao (MT5Sugar)

---

## Chữ ký method

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Có | - | Ticket của vị thế |
| `sl` | `float` | Có | - | Giá Stop Loss mới |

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

- Chỉ sửa giá Stop Loss
- Giữ nguyên Take Profit
- Là wrapper tiện ích cho `modify_position_sltp()`
- Cung cấp cú pháp gọn hơn khi chỉ sửa SL

**Cách hoạt động chính:**

- Take Profit không thay đổi
- Phải tuân thủ mức stop tối thiểu của broker
- SL phải phù hợp với hướng của vị thế
- Bên trong gọi `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**Chuỗi lời gọi:**

1. Sugar gọi modify_position_sltp() với tham số sl và tp=None
2. Xem [modify_position_sltp](modify_position_sltp.md) để biết đầy đủ chuỗi lời gọi
3. Giá trị Take Profit được giữ nguyên theo vị thế hiện tại

**Các file liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- Internal call: `src/pymt5/mt5_sugar.py:1196`

---

## Khi nào nên dùng

**Dùng `modify_position_sl()` khi:**

- Chỉ cần thay đổi Stop Loss
- Triển khai trailing stop
- Đưa SL về mức hòa vốn
- Cần giữ nguyên Take Profit

**Không nên dùng khi:**

- Cần sửa cả SL và TP (dùng `modify_position_sltp()`)
- Chỉ muốn sửa TP (dùng `modify_position_tp()`)

---

## 🔗 Ví dụ

### Ví dụ 1: Đưa SL về mức hòa vốn

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế tại 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Chờ đạt lợi nhuận 30 pip
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Đưa SL về hòa vốn (TP giữ nguyên ở mức mục tiêu ban đầu)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"Đã đưa SL về hòa vốn: {entry_price}")
                break

        await asyncio.sleep(5)

```

### Ví dụ 2: Kéo Stop Loss lại gần hơn

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế với SL cách 50 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pip

    print(f"SL ban đầu: {initial_sl}")

    # Sau một thời gian, kéo SL lại gần mức cách 30 pip
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pip
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"Đã kéo SL lại gần hơn đến: {new_sl}")

```

### Ví dụ 3: Trailing stop đơn giản

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở vị thế
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pip

    current_sl = entry - 0.0050  # SL ban đầu
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Dời stop theo giá
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Chỉ dời SL lên cao hơn
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"Đã dời SL theo giá đến: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## Lỗi thường gặp

**Lỗi 1: Quên rằng TP vẫn giữ nguyên**
```python
# Nếu vị thế có TP ở mức 1.0950 thì TP vẫn giữ ở mức đó
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP vẫn là 1.0950, không bị xóa
```

**Cách xử lý:** Muốn sửa cả TP thì dùng modify_position_sltp()
```python
# Sửa cả hai mức
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**Lỗi 2: Đặt SL sai hướng**
```python
# Vị thế BUY tại 1.0850
ticket = await sugar.buy_market()

# LỖI: SL cao hơn giá vào lệnh
await sugar.modify_position_sl(ticket, sl=1.0900)  # Sai chiều
```

**Cách xử lý:** Hãy nhớ: với BUY, SL phải thấp hơn giá vào lệnh
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**Lỗi 3: Không kiểm tra giá trị trả về**
```python
# Việc điều chỉnh có thể thất bại (do giới hạn của broker, v.v.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL có thể không thay đổi nếu thao tác thất bại
```

**Cách xử lý:** Kiểm tra giá trị trả về
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("Sửa SL thất bại")
```

---

## Mẹo hữu ích

**Mẹo 1: Xóa SL bằng cách đặt giá trị bằng 0**
```python
# Xóa Stop Loss (giữ nguyên TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**Mẹo 2: Sửa SL hàng loạt cho tất cả vị thế**
```python
# Đưa tất cả vị thế về mức hòa vốn
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Đưa SL về giá vào lệnh
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Đã đưa vị thế #{pos.ticket} về hòa vốn")
```

**Mẹo 3: Kéo SL lại gần dần từng bước**
```python
# Dần kéo SL lại gần hơn khi giá dịch chuyển
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Mỗi mức sau gần giá hơn

for new_sl in stops:
    # Chờ giá đạt mức phù hợp để kéo SL lại gần hơn
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"Đã kéo SL lại gần hơn đến {new_sl}")
```

---

## 📚 Xem thêm

- [modify_position_tp](modify_position_tp.md) - Chỉ sửa Take Profit
- [modify_position_sltp](modify_position_sltp.md) - Sửa cả SL và TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Mở vị thế kèm SL/TP
- [close_position](close_position.md) - Đóng vị thế
