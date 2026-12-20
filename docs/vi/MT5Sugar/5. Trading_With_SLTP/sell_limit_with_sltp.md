# Đặt SELL LIMIT kèm SL/TP (`sell_limit_with_sltp`)

> **Phương thức của Sugar:** Đặt lệnh chờ SELL LIMIT kèm SL và TP.

**Thông tin API:**

* **Phương thức:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Giá trị trả về:** Ticket của lệnh (`int`)
* **Tầng:** CAO (MT5Sugar)

---

## Chữ ký phương thức

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | Không | `0.01` | Khối lượng của lệnh, tính bằng lot |
| `price` | `float` | Có | `0.0` | Giá giới hạn (phải CAO HƠN BID hiện tại) |
| `sl` | `Optional[float]` | Không | `None` | Giá SL (giá tuyệt đối) |
| `tp` | `Optional[float]` | Không | `None` | Giá TP (giá tuyệt đối) |
| `sl_pips` | `Optional[float]` | Không | `None` | SL tính bằng pip từ giá vào lệnh (thay cho sl) |
| `tp_pips` | `Optional[float]` | Không | `None` | TP tính bằng pip từ giá vào lệnh (thay cho tp) |
| `comment` | `str` | Không | `""` | Ghi chú của lệnh (hiển thị trên terminal) |
| `magic` | `int` | Không | `0` | Mã định danh Magic để nhận diện lệnh |

---

## Giá trị trả về

| Kiểu | Mô tả |
|------|-------------|
| `int` | Ticket của lệnh (định danh duy nhất) |

**Exception có thể phát sinh:**

- `ValueError` nếu không chỉ định mã giao dịch và chưa đặt giá trị mặc định
- `RuntimeError` nếu đặt lệnh thất bại (returned_code != 10009)

---

## 🏛️ Nội dung chính

**Chức năng:**

- Đặt SELL LIMIT cao hơn giá hiện tại
- Đặt SL/TP cho lệnh chờ
- SL/TP tự động có hiệu lực khi lệnh được khớp
- Hỗ trợ giá tuyệt đối và khoảng cách pip tính từ giá vào lệnh

**Đặc điểm chính:**

- Giá SELL LIMIT phải CAO HƠN BID hiện tại
- SL/TP được tính từ giá vào lệnh (không phải giá hiện tại)
- SELL: SL trên giá vào lệnh, TP dưới giá vào lệnh
- Khi tính theo pip, lấy giá vào lệnh làm mốc
- Lệnh tiếp tục chờ đến khi giá chạm mức đã đặt

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.sell_limit_with_sltp()
    ↓ nếu có pips thì lấy
MT5Sugar.get_symbol_info()
    ↓ tính SL/TP từ giá vào lệnh
    ↓ tạo OrderSendRequest kèm SL/TP
MT5Service.place_order()
    ↓ gọi
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Chuỗi lời gọi:**

1. Sugar xác thực tham số giá vào lệnh
2. Nếu có sl_pips hoặc tp_pips, lấy thông tin mã giao dịch để biết giá trị point
3. Tính SL/TP từ giá vào lệnh: SL = giá + (pip × point × 10), TP = giá - (pip × point × 10)
4. Tạo OrderSendRequest với TMT5_ORDER_TYPE_SELL_LIMIT và SL/TP
5. Gửi lệnh qua Service → Tài khoản → gRPC
6. Trả về ticket của lệnh; lệnh tiếp tục ở trạng thái chờ

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:1059`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `sell_limit_with_sltp()` khi:**

- Muốn bán ở giá cao hơn và tự động quản lý rủi ro
- Muốn đặt trước điểm vào lệnh cùng SL/TP
- Dùng chiến lược SELL  rally có bảo vệ
- Muốn đặt lệnh trước khi thị trường biến động

**Không nên dùng khi:**

- Cần vào lệnh ngay (dùng `sell_market_with_sltp()`)
- Muốn sửa SL/TP sau khi lệnh được khớp
- Giá có thể không chạm mức giới hạn

---

## 🔗 Ví dụ

### Ví dụ 1: SELL  rally với mức bảo vệ tính bằng pip

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá BID hiện tại: 1.0850
    # Đặt SELL LIMIT tại 1.0870 kèm SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50, # Cao hơn giá vào lệnh 1.0870 là 50 pip
        tp_pips=100, # Thấp hơn giá vào lệnh 1.0870 là 100 pip
        comment="Sell rally protected"
    )

    print(f"Lệnh SELL LIMIT: #{ticket} tại 1.0870")
    print("Khi được khớp: SL=1.0920, TP=1.0770")
```

### Ví dụ 2: Vào lệnh tại mức kháng cự

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mức kháng cự tại 1.0900
    resistance = 1.0900

    # Đặt SELL LIMIT tại mức kháng cự, kèm giá SL/TP tuyệt đối
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030, # SL cao hơn mức kháng cự 30 pip
        tp=resistance - 0.0100, # TP thấp hơn 100 pip
        comment="Resistance rejection"
    )

    print(f"Lệnh tại kháng cự {resistance}: #{ticket}")
```

### Ví dụ 3: Các mức chốt lời theo bậc

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Trước tiên, mở vị thế SELL
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Sau đó đặt các lệnh SELL LIMIT làm mức chốt lời
    bid = await sugar.get_bid() # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50), # +30 pip: đóng 0.1, SL 50
        (0.1, bid + 0.0050, 30), # +50 pip: đóng 0.1, SL 30
        (0.1, bid + 0.0100, 20) # +100 pip: đóng 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Mức chốt lời #{ticket} tại {entry}")
```

---

## Lỗi thường gặp

**Lỗi 1: Giá vào lệnh thấp hơn BID hiện tại**
```python
# LỖI: SELL LIMIT phải cao hơn giá hiện tại
bid = await sugar.get_bid() # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840, # Thấp hơn giá BID hiện tại
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e) # "Order failed: Invalid price"
```

**Cách khắc phục:** Đảm bảo giá giới hạn cao hơn BID hiện tại
```python
bid = await sugar.get_bid() # 1.0850
entry_price = bid + 0.0020 # 1.0870 (phía trên)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Lỗi 2: Đặt sai hướng SL/TP cho SELL**
```python
# LỖI: SL thấp hơn giá vào lệnh, TP cao hơn giá vào lệnh (bị ngược!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850, # SAI: Thấp hơn giá vào lệnh
    tp=1.0900 # SAI: Cao hơn giá vào lệnh
)
```

**Cách khắc phục:** SELL = SL ở trên, TP ở dưới
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050, # Cao hơn giá vào lệnh (1.0920)
    tp=entry - 0.0100 # Thấp hơn giá vào lệnh (1.0770)
)
```

**Lỗi 3: Tính từ giá hiện tại thay vì giá vào lệnh**
```python
# SAI: Tính SL/TP từ giá hiện tại thay vì giá vào lệnh
bid = await sugar.get_bid() # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050, # SAI: Tính từ giá hiện tại (1.0900)
    tp=bid - 0.0100 # SAI: Tính từ giá hiện tại (1.0750)
)
# Khi lệnh được khớp tại 1.0870, SL chỉ cách 30 pip!
```

**Cách khắc phục:** Dùng pip hoặc tính từ giá vào lệnh
```python
entry = 1.0870

# Cách 1: Dùng pip (tự động tính)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50, # Cách giá vào lệnh 50 pip
    tp_pips=100 # Cách giá vào lệnh 100 pip
)

# Cách 2: Tính từ giá vào lệnh
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050, # Từ giá vào lệnh
    tp=entry - 0.0100 # Từ giá vào lệnh
)
```

---

## Mẹo hữu ích

**Mẹo 1: Đặt sẵn lệnh tại các mức giá quan trọng**
```python
# Đặt lệnh trước khi thị trường chạm mức kháng cự
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Đã đặt {len(tickets)} lệnh tại kháng cự")
```

**Mẹo 2: Đặt SL linh hoạt dựa trên khoảng cách từ giá vào lệnh**
```python
# SL ngắn hơn cho các mục tiêu gần hơn
bid = await sugar.get_bid() # 1.0850

targets = [
    (1.0860, 30), # Mục tiêu gần = SL ngắn
    (1.0880, 40), # Mục tiêu trung bình = SL trung bình
    (1.0900, 50) # Mục tiêu xa = SL rộng hơn
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**Mẹo 3: Kết hợp với việc tăng quy mô vị thế**
```python
# Mở vị thế nhỏ, sau đó tăng thêm bằng các lệnh LIMIT
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Tăng thêm vị thế nếu giá tăng đến mức kháng cự
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020, # Cao hơn 20 pip
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Vị thế bổ sung"
)

print(f"Ban đầu: #{initial}, Bổ sung: #{add_on}")
```

---

## 📚 Xem thêm

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT kèm SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL theo giá thị trường kèm SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT không kèm SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Sửa SL/TP sau khi lệnh được khớp
