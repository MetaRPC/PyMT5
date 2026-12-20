# Mở vị thế BUY kèm SL/TP (`buy_market_with_sltp`)

> **Phương thức của Sugar:** Mở vị thế BUY theo giá thị trường kèm SL và TP trong một lần gọi.

**Thông tin API:**

* **Phương thức:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Giá trị trả về:** Ticket của vị thế (`int`)
* **Tầng:** CAO (MT5Sugar)

---

## Chữ ký phương thức

```python
async def buy_market_with_sltp(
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

- Mở vị thế BUY tại giá ASK hiện tại
- Tự động đặt SL và TP
- Hỗ trợ nhập giá tuyệt đối hoặc khoảng cách tính bằng pip
- Tính SL/TP theo pip dựa trên giá trị point của mã giao dịch

**Đặc điểm chính:**

- BUY: SL nằm dưới giá vào lệnh, TP nằm trên giá vào lệnh
- Có thể dùng giá tuyệt đối (sl, tp) HOẶC số pip (sl_pips, tp_pips)
- Công thức tính theo pip: `price ± (pips × point × 10)`
- Lấy thông tin mã giao dịch nếu nhập theo pip
- Trượt giá mặc định: 10 point

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar lấy tick hiện tại (giá ASK)
2. Nếu có sl_pips hoặc tp_pips, lấy thông tin mã giao dịch để biết giá trị point
3. Tính giá SL/TP: SL = Ask - (pip × point × 10), TP = Ask + (pip × point × 10)
4. Tạo OrderSendRequest với các trường stop_loss và take_profit
5. Gửi lệnh qua Service → Tài khoản → gRPC
6. Trả về ticket nếu thành công

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Khi nào nên dùng

**Dùng `buy_market_with_sltp()` khi:**

- Cần quản lý rủi ro ngay từ lúc vào lệnh (bắt buộc có SL/TP)
- Muốn đặt SL/TP theo pip (dễ hơn tự tính mức giá)
- Đang xây dựng chiến lược tự động với tỷ lệ rủi ro/lợi nhuận cố định
- Cần vị thế được bảo vệ ngay khi mở

**Không nên dùng khi:**

- Muốn thêm SL/TP sau (dùng `buy_market()` rồi `modify_position_sltp()`)
- Cần logic sửa lệnh phức tạp
- Chưa cần đặt SL/TP ngay từ đầu

---

## 🔗 Ví dụ

### Ví dụ 1: Dùng pip (khuyến nghị)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mở BUY với SL 50 pip và TP 100 pip
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50, # SL thấp hơn giá vào lệnh 50 pip
        tp_pips=100, # TP cao hơn giá vào lệnh 100 pip
        comment="Tỷ lệ rủi ro/lợi nhuận 1:2"
    )

    print(f"Đã mở vị thế BUY: #{ticket}")
    print(f"SL: 50 pip, TP: 100 pip (tỷ lệ rủi ro/lợi nhuận 1:2)")

# Đầu ra:
# Đã mở vị thế BUY: #123456795
# SL: 50 pip, TP: 100 pip (tỷ lệ rủi ro/lợi nhuận 1:2)
```

### Ví dụ 2: Dùng giá tuyệt đối

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Lấy giá hiện tại
    ask = await sugar.get_ask() # 1.0850

    # Mở BUY với mức giá SL/TP cụ thể
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800, # SL tại 1.0800
        tp=1.0950, # TP tại 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY tại {ask}")
    print("SL: 1.0800, TP: 1.0950")
```

### Ví dụ 3: Chiến lược quản lý rủi ro

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Rủi ro cố định: 1% số dư tài khoản
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01 # Rủi ro 1%

    # Tính khối lượng dựa trên SL 50 pip
    # Với EURUSD: 1 pip = $1 cho 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10) # Đơn giản hóa

    # Mở lệnh với tỷ lệ rủi ro/lợi nhuận 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100, # Lợi nhuận gấp 2 lần rủi ro
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Vị thế: #{ticket}")
    print(f"Rủi ro: ${risk_amount:.2f} (1% của ${balance})")
    print(f"Khối lượng: {volume:.2f} lot")
```

---

## Lỗi thường gặp

**Lỗi 1: Nhầm lẫn giữa pip và giá**
```python
# LỖI: Không dùng đồng thời sl/tp và sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800, # Giá tuyệt đối
    tp_pips=100 # Số pip
)
# Cả hai đều được dùng; tp_pips sẽ ghi đè tp
```

**Cách khắc phục:** Chỉ dùng giá tuyệt đối HOẶC pip, không dùng cả hai cùng lúc
```python
# Cách 1: Dùng pip cho tất cả
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Cách 2: Dùng giá tuyệt đối cho tất cả
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Lỗi 2: Đặt sai hướng SL/TP cho BUY**
```python
# LỖI: SL cao hơn giá vào lệnh, TP thấp hơn giá vào lệnh (bị ngược!)
ask = await sugar.get_ask() # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900, # SAI: SL cao hơn giá vào lệnh
    tp=1.0800 # SAI: TP thấp hơn giá vào lệnh
)
# Lệnh có thể thất bại hoặc được kích hoạt ngay lập tức
```

**Cách khắc phục:** Hãy nhớ BUY: SL ở dưới, TP ở trên
```python
ask = await sugar.get_ask() # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800, # Đúng: SL thấp hơn giá vào lệnh 50 pip
    tp=1.0950 # Đúng: TP cao hơn giá vào lệnh 100 pip
)
```

**Lỗi 3: SL/TP quá gần giá vào lệnh**
```python
# LỖI: Không đáp ứng khoảng cách STOP tối thiểu của nhà môi giới
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1, # Quá gần (khoảng cách tối thiểu của nhà môi giới là 10 pip)
        tp_pips=2
    )
except RuntimeError as e:
    print(e) # "Order failed: Invalid stops"
```

**Cách khắc phục:** Kiểm tra mức STOP tối thiểu của nhà môi giới
```python
# Dùng khoảng cách SL/TP hợp lý
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20, # Lớn hơn mức tối thiểu của nhà môi giới
    tp_pips=40
)
```

---

## Mẹo hữu ích

**Mẹo 1: Thiết lập nhanh tỷ lệ rủi ro/lợi nhuận 1:2**
```python
# Đặt TP gấp 2 lần SL để đạt tỷ lệ rủi ro/lợi nhuận 1:2
sl_pips = 50
tp_pips = sl_pips * 2 # 100 pip

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Mẹo 2: Dùng pip để giữ mức rủi ro nhất quán giữa các mã giao dịch**
```python
# Cùng khoảng cách pip có thể dùng cho nhiều mã giao dịch khác nhau
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Vị thế {symbol}: #{ticket}")
```

**Mẹo 3: Tính số tiền rủi ro thực tế**
```python
# Kiểm tra mức rủi ro thực tế bằng USD trước khi giao dịch
sl_pips = 50
volume = 0.1

# Với EURUSD: 1 pip ≈ $1 cho 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Rủi ro: ${risk_dollars} với {volume} lot và SL {sl_pips} pip")

if risk_dollars <= 100: # Kiểm tra mức rủi ro tối đa
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Xem thêm

- [sell_market_with_sltp](sell_market_with_sltp.md) - Mở SELL kèm SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT kèm SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Mở BUY không kèm SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Sửa SL/TP sau khi mở vị thế
