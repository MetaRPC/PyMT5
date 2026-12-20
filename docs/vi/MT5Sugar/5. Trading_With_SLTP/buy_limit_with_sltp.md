# Đặt BUY LIMIT kèm SL/TP (`buy_limit_with_sltp`)

> **Phương thức của Sugar:** Đặt lệnh chờ BUY LIMIT kèm SL và TP.

**Thông tin API:**

* **Phương thức:** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Giá trị trả về:** Ticket của lệnh (`int`)
* **Tầng:** CAO (MT5Sugar)

---

## Chữ ký phương thức

```python
async def buy_limit_with_sltp(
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
| `price` | `float` | Có | `0.0` | Giá giới hạn (phải THẤP HƠN ASK hiện tại) |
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

- Đặt BUY LIMIT thấp hơn giá hiện tại
- Đặt SL/TP cho lệnh chờ
- SL/TP tự động có hiệu lực khi lệnh được khớp
- Hỗ trợ giá tuyệt đối và khoảng cách pip tính từ giá vào lệnh

**Đặc điểm chính:**

- Giá BUY LIMIT phải THẤP HƠN ASK hiện tại
- SL/TP được tính từ giá vào lệnh (không phải giá hiện tại)
- BUY: SL dưới giá vào lệnh, TP trên giá vào lệnh
- Khi tính theo pip, lấy giá vào lệnh làm mốc
- Lệnh tiếp tục chờ đến khi giá chạm mức đã đặt

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.buy_limit_with_sltp()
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
3. Tính SL/TP từ giá vào lệnh: SL = giá - (pip × point × 10), TP = giá + (pip × point × 10)
4. Tạo OrderSendRequest với TMT5_ORDER_TYPE_BUY_LIMIT và SL/TP
5. Gửi lệnh qua Service → Tài khoản → gRPC
6. Trả về ticket của lệnh; lệnh tiếp tục ở trạng thái chờ

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:984`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `buy_limit_with_sltp()` khi:**

- Muốn mua ở giá thấp hơn và tự động quản lý rủi ro
- Muốn đặt trước điểm vào lệnh cùng SL/TP
- Dùng chiến lược BUY  dip có bảo vệ
- Muốn đặt lệnh trước khi thị trường biến động

**Không nên dùng khi:**

- Cần vào lệnh ngay (dùng `buy_market_with_sltp()`)
- Muốn sửa SL/TP sau khi lệnh được khớp
- Giá có thể không chạm mức giới hạn

---

## 🔗 Ví dụ

### Ví dụ 1: BUY  dip với mức bảo vệ tính bằng pip

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá ASK hiện tại: 1.0850
    # Đặt BUY LIMIT tại 1.0840 kèm SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50, # Thấp hơn giá vào lệnh 1.0840 là 50 pip
        tp_pips=100, # Cao hơn giá vào lệnh 1.0840 là 100 pip
        comment="Mua khi giá điều chỉnh, có kèm SL/TP"
    )

    print(f"Lệnh BUY LIMIT: #{ticket} tại 1.0840")
    print("Khi được khớp: SL=1.0790, TP=1.0940")
```

### Ví dụ 2: Vào lệnh tại mức hỗ trợ

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mức hỗ trợ tại 1.0820
    support = 1.0820

    # Đặt BUY LIMIT tại mức hỗ trợ, kèm giá SL/TP tuyệt đối
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030, # SL thấp hơn mức hỗ trợ 30 pip
        tp=support + 0.0100, # TP cao hơn 100 pip
        comment="Support bounce"
    )

    print(f"Lệnh tại hỗ trợ {support}: #{ticket}")
```

### Ví dụ 3: Giao dịch lưới có bảo vệ

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Giá ASK hiện tại: 1.0850
    # Đặt lưới lệnh BUY LIMIT phía dưới
    base_price = 1.0840
    grid_step = 0.0010 # 10 pip

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Lệnh lưới #{ticket} tại {entry_price}")

    print(f"Tổng số lệnh trong lưới: {len(tickets)}")
```

---

## Lỗi thường gặp

**Lỗi 1: Dùng giá hiện tại để tính SL/TP**
```python
# SAI: Tính SL/TP từ giá hiện tại
ask = await sugar.get_ask() # 1.0850
entry_price = 1.0840

# LỖI: SL/TP phải được tính từ giá vào lệnh (1.0840), không phải giá hiện tại (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050, # SAI: Tính từ giá hiện tại
    tp=ask + 0.0100 # SAI: Tính từ giá hiện tại
)
```

**Cách khắc phục:** Tính SL/TP từ giá vào lệnh hoặc dùng pip
```python
entry_price = 1.0840

# Cách 1: Dùng pip (tự động tính từ giá vào lệnh)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Cách 2: Tính từ giá vào lệnh
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050, # Từ giá vào lệnh
    tp=entry_price + 0.0100 # Từ giá vào lệnh
)
```

**Lỗi 2: Giá vào lệnh cao hơn ASK hiện tại**
```python
# LỖI: BUY LIMIT phải thấp hơn giá hiện tại
ask = await sugar.get_ask() # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860, # Cao hơn giá ASK hiện tại
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e) # "Order failed: Invalid price"
```

**Cách khắc phục:** Đảm bảo giá giới hạn thấp hơn ASK hiện tại
```python
ask = await sugar.get_ask() # 1.0850
entry_price = ask - 0.0010 # 1.0840 (phía dưới)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**Lỗi 3: Quên hướng đặt SL/TP**
```python
# LỖI: SL cao hơn giá vào lệnh, TP thấp hơn giá vào lệnh (bị ngược!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850, # SAI: Cao hơn giá vào lệnh
    tp=1.0830 # SAI: Thấp hơn giá vào lệnh
)
```

**Cách khắc phục:** BUY = SL ở dưới, TP ở trên
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050, # Thấp hơn giá vào lệnh
    tp=entry + 0.0100 # Cao hơn giá vào lệnh
)
```

---

## Mẹo hữu ích

**Mẹo 1: Dùng pip để đặt lệnh rõ ràng, nhất quán**
```python
# Khoảng cách pip tự động tính SL/TP chính xác từ giá vào lệnh
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50, # Sẽ là 1.0790
    tp_pips=100, # Sẽ là 1.0940
    comment="Clean setup"
)
```

**Mẹo 2: Đặt lệnh trước tại các mức giá đã biết**
```python
# Lịch kinh tế: mức hỗ trợ tại 1.0820
# Đặt lệnh trước khi thị trường chạm mức này
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Lệnh sẽ chờ đến khi giá giảm xuống 1.0820
```

**Mẹo 3: Kiểm tra trạng thái lệnh sau đó**
```python
# Đặt lệnh
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Sau đó: kiểm tra lệnh đã được khớp chưa
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Lệnh #{ticket} đã khớp và trở thành vị thế")
        break

if not filled:
    print(f"Lệnh #{ticket} vẫn đang chờ")
```

---

## 📚 Xem thêm

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT kèm SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) - BUY theo giá thị trường kèm SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - BUY LIMIT không kèm SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Sửa SL/TP sau khi lệnh được khớp
