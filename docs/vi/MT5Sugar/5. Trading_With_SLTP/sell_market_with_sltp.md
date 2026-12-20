# Mở vị thế SELL kèm SL/TP (`sell_market_with_sltp`)

> **Phương thức của Sugar:** Mở vị thế SELL theo giá thị trường kèm SL và TP trong một lần gọi.

**Thông tin API:**

* **Phương thức:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Giá trị trả về:** Ticket của vị thế (`int`)
* **Tầng:** CAO (MT5Sugar)

---

## Chữ ký phương thức

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Tham số đầu vào

| Tham số | Kiểu | Bắt buộc | Mặc định | Mô tả |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Không | `None` | Mã giao dịch (dùng mặc định nếu không chỉ định) |
| `volume` | `float` | Không | `0.01` | Khối lượng của vị thế, tính bằng lot |
| `sl` | `Optional[float]` | Không | `None` | Giá SL (giá tuyệt đối) |
| `tp` | `Optional[float]` | Không | `None` | Giá TP (giá tuyệt đối) |
| `sl_pips` | `Optional[float]` | Không | `None` | SL tính bằng pip (thay cho sl) |
| `tp_pips` | `Optional[float]` | Không | `None` | TP tính bằng pip (thay cho tp) |
| `comment` | `str` | Không | `""` | Ghi chú của lệnh (hiển thị trên terminal) |
| `magic` | `int` | Không | `0` | Mã định danh Magic để nhận diện lệnh |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Ticket của vị thế (định danh duy nhất) |

**Exception có thể phát sinh:**

- `ValueError` nếu không chỉ định mã giao dịch và chưa đặt giá trị mặc định
- `RuntimeError` nếu thực thi lệnh thất bại (returned_code != 10009)

---

## 🏛️ Nội dung chính

**Chức năng:**

- Mở vị thế SELL tại giá BID hiện tại
- Tự động đặt SL và TP
- Hỗ trợ nhập giá tuyệt đối hoặc khoảng cách tính bằng pip
- Tính SL/TP theo pip dựa trên giá trị point của mã giao dịch

**Đặc điểm chính:**

- SELL: SL nằm trên giá vào lệnh, TP nằm dưới giá vào lệnh
- Có thể dùng giá tuyệt đối (sl, tp) HOẶC số pip (sl_pips, tp_pips)
- Công thức tính theo pip: SL = Bid + (pip × point × 10), TP = Bid - (pip × point × 10)
- Lấy thông tin mã giao dịch nếu nhập theo pip
- Trượt giá mặc định: 10 point

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.sell_market_with_sltp()
    ↓ lấy giá
MT5Service.get_symbol_tick()
    ↓ nếu có pips thì lấy
MT5Sugar.get_symbol_info()
    ↓ tính giá SL/TP
    ↓ tạo OrderSendRequest kèm SL/TP
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Chuỗi lời gọi:**

1. Sugar lấy tick hiện tại (giá BID)
2. Nếu có sl_pips hoặc tp_pips, lấy thông tin mã giao dịch để biết giá trị point
3. Tính giá SL/TP: SL = Bid + (pip × point × 10), TP = Bid - (pip × point × 10)
4. Tạo OrderSendRequest với các trường stop_loss và take_profit
5. Gửi lệnh qua Service → Tài khoản → gRPC
6. Trả về ticket nếu thành công

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `sell_market_with_sltp()` khi:**

- Cần quản lý rủi ro ngay từ lúc vào lệnh (bắt buộc có SL/TP)
- Muốn đặt SL/TP theo pip (dễ hơn tự tính mức giá)
- Đang xây dựng chiến lược tự động với tỷ lệ rủi ro/lợi nhuận cố định
- Dự đoán giá sẽ giảm và muốn xác định trước mức rủi ro

**Không nên dùng khi:**

- Muốn thêm SL/TP sau (dùng `sell_market()` rồi `modify_position_sltp()`)
- Cần logic sửa lệnh phức tạp
- Chưa cần đặt SL/TP ngay từ đầu

---

## 🔗 Ví dụ

### Ví dụ 1: Dùng pip (khuyến nghị)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở SELL với SL 50 pip và TP 100 pip
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50, # SL cao hơn giá vào lệnh 50 pip
        tp_pips=100, # TP thấp hơn giá vào lệnh 100 pip
        comment="Tỷ lệ rủi ro/lợi nhuận 1:2"
    )

    print(f"Đã mở vị thế SELL: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (tỷ lệ rủi ro/lợi nhuận 1:2)")

# Đầu ra:
# Đã mở vị thế SELL: #123456796
# SL: 50 pip, TP: 100 pip (tỷ lệ rủi ro/lợi nhuận 1:2)
```

### Ví dụ 2: Dùng giá tuyệt đối

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy giá hiện tại
    bid = await sugar.get_bid() # 1.0850

    # Mở SELL với mức giá SL/TP cụ thể
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900, # SL tại 1.0900 (cao hơn giá vào lệnh)
        tp=1.0750, # TP tại 1.0750 (thấp hơn giá vào lệnh)
        comment="Các mức kháng cự/hỗ trợ"
    )

    print(f"SELL tại {bid}")
    print("SL: 1.0900, TP: 1.0750")
```

### Ví dụ 3: Chiến lược xu hướng giảm

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Kiểm tra xem thị trường có đang trong xu hướng giảm hay không (đơn giản hóa)
    bid = await sugar.get_bid()

    # Mở SELL với kỳ vọng xu hướng tiếp tục
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40, # STOP ngắn
        tp_pips=120, # Lợi nhuận gấp 3 lần rủi ro
        comment="Downtrend continuation"
    )

    print(f"Vị thế SELL: #{ticket}")
    print("Tỷ lệ rủi ro/lợi nhuận: 1:3")

    # Theo dõi vị thế
    floating_profit = await sugar.get_floating_profit()
    print(f"P/L hiện tại: ${floating_profit:.2f}")
```

---

## Lỗi thường gặp

**Lỗi 1: Đặt sai hướng SL/TP cho SELL**
```python
# LỖI: SL thấp hơn giá vào lệnh, TP cao hơn giá vào lệnh (bị ngược!)
bid = await sugar.get_bid() # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800, # SAI: SL thấp hơn giá vào lệnh
    tp=1.0900 # SAI: TP cao hơn giá vào lệnh
)
# Lệnh có thể thất bại hoặc được kích hoạt ngay lập tức
```

**Cách khắc phục:** Hãy nhớ SELL: SL ở trên, TP ở dưới
```python
bid = await sugar.get_bid() # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900, # Đúng: SL cao hơn giá vào lệnh 50 pip
    tp=1.0750 # Đúng: TP thấp hơn giá vào lệnh 100 pip
)
```

**Lỗi 2: Nhầm logic SL/TP giữa BUY và SELL**
```python
# BUY: SL thấp hơn, TP cao hơn giá vào lệnh
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50, # Thấp hơn giá vào lệnh 50 pip
    tp_pips=100 # Cao hơn giá vào lệnh 100 pip
)

# SELL: SL cao hơn, TP thấp hơn giá vào lệnh (ngược lại!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50, # Cao hơn giá vào lệnh 50 pip
    tp_pips=100 # Thấp hơn giá vào lệnh 100 pip
)
```

**Lỗi 3: Dùng cùng giá tuyệt đối cho nhiều giao dịch**
```python
# LỖI: Giá thị trường đã thay đổi, mức SL/TP cũ không còn hợp lệ
first_bid = await sugar.get_bid() # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# Một giờ sau, giá ở mức 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900, # Vẫn hợp lệ nhưng cách rất xa (100 pip!)
    tp=1.0750 # Đã chạm mức giá! Lệnh thất bại
)
```

**Cách khắc phục:** Dùng pip để kết quả nhất quán
```python
# Có hiệu lực bất kể giá hiện tại
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Sau đó, lệnh vẫn hoạt động chính xác
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Mẹo hữu ích

**Mẹo 1: Trailing SELL khi giá vào lệnh ngày càng tốt hơn**
```python
# Nếu giá đang giảm, hãy chờ điểm vào lệnh tốt hơn
initial_bid = await sugar.get_bid() # 1.0850

# Chờ 60 giây
await asyncio.sleep(60)

new_bid = await sugar.get_bid() # 1.0840

# Điểm vào lệnh tốt hơn (giá đã giảm)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Mẹo 2: Kết hợp với các mức kháng cự**
```python
# Bán tại mức kháng cự với SL cao hơn mức kháng cự
resistance = 1.0900
bid = await sugar.get_bid()

# Chỉ giao dịch khi giá gần mức kháng cự
if abs(bid - resistance) < 0.0010: # Trong phạm vi 10 pip
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010, # SL cao hơn mức kháng cự 10 pip
        tp=resistance - 0.0100, # TP thấp hơn 100 pip
        comment="Sell at resistance"
    )
```

**Mẹo 3: Tăng dần quy mô bằng nhiều vị thế**
```python
# Mở nhiều vị thế SELL với các mức TP khác nhau
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25) # TP 50, 75 và 100 pip

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Đã mở {len(tickets)} vị thế theo từng mức")
```

---

## 📚 Xem thêm

- [buy_market_with_sltp](buy_market_with_sltp.md) - Mở BUY kèm SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT kèm SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Mở SELL không kèm SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Sửa SL/TP sau khi mở vị thế
