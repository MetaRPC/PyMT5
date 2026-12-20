# Bảng thuật ngữ PyMT5

> Các thuật ngữ và khái niệm riêng của dự án. Bảng thuật ngữ này bao quát kiến trúc PyMT5, các thành phần và thuật ngữ tự động hóa giao dịch được dùng trong toàn bộ mã nguồn.

---

## 🏗️ Thuật ngữ kiến trúc

### Kiến trúc ba tầng

Mẫu thiết kế cốt lõi của PyMT5 gồm ba cấp độ trừu tượng:

- **Tier 1 (MT5Account):** Giao tiếp gRPC cấp thấp với MT5 terminal
- **Tier 2 (MT5Service):** Các phương thức wrapper dùng dataclass và kiểu dữ liệu Python
- **Tier 3 (MT5Sugar):** Các phương thức tiện ích cấp cao với những mẫu có sẵn

---

### MT5Account

**🔹 Tier 1 - API cấp thấp**

Lớp nền cung cấp quyền truy cập trực tiếp vào MT5 terminal qua giao thức gRPC.

**Đặc điểm chính:**

- Gọi gRPC trực tiếp đến MT5 terminal
- Kết nối có khả năng tự phục hồi và tự động kết nối lại
- Làm việc với các đối tượng protobuf Request/Response
- Toàn quyền kiểm soát, nhưng độ phức tạp cao nhất
- **43 phương thức async**, bao quát mọi thao tác MT5
- Trả về các đối tượng protobuf Data
- Tự động kết nối lại với thời gian chờ tăng dần
- Quản lý session bằng cách theo dõi UUID

**Khi nào nên dùng:** Người dùng nâng cao cần kiểm soát chi tiết, tích hợp tùy chỉnh hoặc xây dựng wrapper riêng.

**Vị trí:** `package/MetaRpcMT5/mt5_account.py` (khoảng 1900 dòng) — class được `MetaRpcMT5` xuất ra

**Tài liệu:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - API wrapper**

Lớp trung gian cung cấp chữ ký phương thức đơn giản hơn, không phải xử lý sự phức tạp của proto.

**Đặc điểm chính:**

- Trả về kiểu dữ liệu Python rõ ràng (float, int, str, datetime)
- Tự động giải bọc các wrapper protobuf `.data`
- Chuyển Timestamp thành đối tượng datetime
- Chuyển đổi kiểu dữ liệu (proto sang kiểu nguyên thủy/dataclass của Python)
- Tên phương thức đơn giản hơn
- Không tự chuẩn hóa (bạn tự kiểm soát độ chính xác)
- **37 phương thức** cho các tình huống thường gặp
- Mục đích chính: làm lớp middleware kiến trúc cho MT5Sugar

**Mức độ giá trị:**

- ✅ **11 phương thức có giá trị CAO/RẤT CAO** - Tổng hợp nhiều RPC call, giải bọc protobuf phức tạp và chuyển đổi datetime

- ⚪ **25 phương thức có giá trị KHÔNG ĐÁNG KỂ/THẤP** - Chuyển tiếp trực tiếp hoặc chỉ lấy một trường đơn giản

**Khi nào nên dùng:** Khi xây dựng strategy tùy chỉnh cần kiểm soát nhiều hơn MT5Sugar nhưng ít phức tạp hơn MT5Account.

**Vị trí:** `src/pymt5/mt5_service.py` (1200+ lines)

**Tài liệu:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - API tiện ích**

API cấp cao dành cho các thao tác giao dịch thường gặp.

**Đặc điểm chính:**

- Property để truy cập tức thì (`await sugar.balance`)
- Hỗ trợ context manager (`async with MT5Sugar(service) as sugar`)
- Dùng enum thay cho số magic (`Period.TODAY`, `OrderType.BUY`)
- Phương thức thống nhất với giá trị mặc định hợp lý
- Thao tác chỉ bằng một dòng
- Có type hint ở mọi nơi
- API đơn giản nhất, xử lý cả các trường hợp biên
- **Điểm khởi đầu phù hợp nhất** cho 95% trường hợp sử dụng
- **62 phương thức + 7 property = tổng cộng 69**

**Tính năng chính:**

- `buy_market(symbol, volume)` - mở position chỉ bằng một dòng
- `calculate_position_size(symbol, risk_percent, sl_pips)` - tự tính volume dựa trên mức rủi ro
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - mở lệnh với SL/TP tính bằng pip
- `get_balance()`, `get_equity()` - phương thức async lấy thông tin tài khoản
- `close_all_positions()` - thoát khẩn cấp

**Khi nào nên dùng:** Phát triển nhanh, tạo prototype, viết strategy đơn giản hoặc script dùng nhanh.

**Vị trí:** `src/pymt5/mt5_sugar.py` (2100+ lines)

**Tài liệu:** [Tổng quan MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Khái niệm riêng của Python

### Mẫu Async/Await
Mô hình lập trình bất đồng bộ được tích hợp sẵn trong Python.

**Tất cả phương thức trong PyMT5 đều là async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Khởi tạo và kết nối
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Phải dùng 'await' cho mọi thao tác async
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Chạy hàm async
asyncio.run(main())
```

**Vì sao dùng async?**

- I/O không chặn khi gọi gRPC
- Hiệu năng tốt hơn khi thực hiện nhiều thao tác
- Xử lý dữ liệu streaming hiệu quả
- Mẫu chuẩn của Python cho các thao tác mạng

**Tài liệu:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
Các cấu trúc dữ liệu có tổ chức của Python.

**MT5Service dùng dataclass để tạo cấu trúc dữ liệu rõ ràng:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # số login của tài khoản
    balance: float                                  # số dư tài khoản
    equity: float                                   # Equity (số dư + P&L thả nổi)
    user_name: str                                  # Client name
    leverage: int                                   # đòn bẩy tài khoản (ví dụ: 100)
    trade_mode: Any                                 # chế độ giao dịch (demo/real/contest)
    company_name: str                               # tên công ty broker
    currency: str                                   # đồng tiền nạp
    server_time: Optional[datetime]                 # Server time
    utc_timezone_shift_minutes: int                 # độ lệch múi giờ UTC
    credit: float                                   # hạn mức tín dụng
    margin: float                                   # Used margin
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # Floating P&L

# Cách dùng
summary = await service.get_account_summary()
print(f"Số dư: {summary.balance}")  # truy cập attribute gọn hơn
print(f"Thời gian: {summary.server_time}")  # đã là object datetime
```

**Lợi ích:**

- Type hint giúp IDE tự động gợi ý
- Truy cập thuộc tính rõ ràng (không cần khóa dict)
- Tự động có __repr__ và __eq__
- Bất biến khi dùng frozen=True

---

### Async generator
Cách Python truyền dữ liệu bằng stream theo kiểu bất đồng bộ.

**Các phương thức streaming trả về async generator:**
```python
# Streaming trả về async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Thời gian: {tick.time}")

    # Có thể thoát bất cứ lúc nào
    if some_condition:
        break

# Tự dọn dẹp khi vòng lặp kết thúc
```

**Quy tắc quan trọng:**

- Dùng `async for` để nhận dữ liệu
- Generator tự dừng khi gặp break
- Không cần dọn dẹp thủ công
- Có thể dùng `async with` để giới hạn phạm vi streaming

**Ví dụ có timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Đã hết thời gian xử lý")
```

---

### ➕ Property
Thuộc tính được tính toán nhưng có cách dùng giống trường dữ liệu thông thường trong Python.

**MT5Sugar dùng property để truy cập tức thì:**

```python
# Property - không cần dấu ngoặc đơn!
balance = await sugar.balance       # không phải sugar.get_balance()
equity = await sugar.equity         # không phải sugar.get_equity()
margin = await sugar.margin         # không phải sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Tất cả đều là async property
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Lợi ích:**

- Cú pháp gọn hơn
- Cách dùng giống truy cập thuộc tính
- Bên dưới vẫn chạy async
- Phù hợp hơn với các script ngắn

---

### Context manager
Mẫu của Python giúp tự động dọn dẹp tài nguyên.

**MT5Sugar hỗ trợ async with:**
```python
# Khởi tạo toàn bộ stack
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Dùng Sugar với context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Dọn dẹp sau khi dùng xong
await account.disconnect()
```

**Vì sao nên dùng context manager?**

- Cấu trúc code rõ ràng hơn
- Mẫu chuẩn của Python
- Giới hạn phạm vi resource usage

**Lưu ý: Cần tự dọn dẹp thủ công**

Khi dùng xong, hãy gọi `await account.disconnect()`. Lệnh này đóng kết nối gRPC đang mở (`account.channel`) và giải phóng tài nguyên:

- Đóng kết nối gRPC đang mở
- Giải phóng network resource
- Tránh rò rỉ kết nối
- Tránh lỗi DEADLINE_EXCEEDED khi thoát chương trình

Nếu không gọi `disconnect()`, kết nối vẫn mở và có thể gây rò rỉ tài nguyên hoặc lỗi khi chương trình kết thúc.

**Cách dùng khuyến nghị để dọn dẹp đúng cách:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Thực hiện xử lý tại đây
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Always cleanup
```

---

## 📦 Khái niệm kỹ thuật

### Tự động chuẩn hóa
Tự động điều chỉnh thông số giao dịch theo yêu cầu của broker.

**Những gì được chuẩn hóa:**

- **Khối lượng:** Làm tròn theo bước khối lượng của broker (ví dụ: 0.01 lot)
- **Giá:** Làm tròn theo tick size/số chữ số thập phân của symbol (ví dụ: EURUSD có 5 chữ số thập phân)
- **Stop Loss / Take Profit:** Điều chỉnh theo độ chính xác của symbol

**Thực hiện ở đâu:** MT5 terminal tự chuẩn hóa; cả MT5Service và MT5Sugar đều được hưởng lợi.

**Ví dụ:**
```python
# Giá trị truyền vào: volume=0.0234
# Terminal chuẩn hóa thành volume=0.02 (nếu bước khối lượng của broker là 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Tự chuẩn hóa khi cần:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy bước khối lượng
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Làm tròn theo bước
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Kết quả: 0.02

# Lấy số chữ số thập phân của symbol để chuẩn hóa giá
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Làm tròn giá theo số chữ số thập phân
price = 1.09876543
normalized_price = round(price, digits)
# Kết quả: 1.09877 (với broker báo giá 5 chữ số)
```

---

### Tính khối lượng dựa trên mức rủi ro

Tính khối lượng position dựa trên số tiền chấp nhận rủi ro thay vì dùng lot cố định.

**Công thức:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Tham số:**

- `risk_amount` - Số tiền bạn chấp nhận rủi ro (ví dụ: $50)
- `stop_loss_pips` - Khoảng cách đến SL tính bằng pip (ví dụ: 20 pip)
- Kết quả: Khối lượng lot sao cho mức lỗ đúng $50 nếu chạm SL

**Các method (MT5Sugar):**

```python
# Tính khối lượng theo mức rủi ro
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# Mức rủi ro 2% với SL 50 pip

# Mua với khối lượng tính theo rủi ro
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Trường hợp sử dụng:** Quản lý rủi ro nhất quán cho mọi giao dịch.

---

### Points và pips
**Point:** Mức biến động giá nhỏ nhất của symbol (1 tick).

**Pip:** Đơn vị truyền thống trong forex (0.0001 với hầu hết các cặp tiền).

**Mối quan hệ:**

- **Broker báo giá 5 chữ số:** 1 pip = 10 point (EURUSD: từ 1.10000 đến 1.10010 = 1 pip)
- **Broker báo giá 3 chữ số:** 1 pip = 1 point (USDJPY: từ 110.00 đến 110.01 = 1 pip)

**Trong PyMT5:** Tất cả API đều dùng **point** để thống nhất.

**Chuyển đổi:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy kích thước point
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 với broker báo giá 5 chữ số

# Chuyển pip sang point
pips = 20
points = pips * 10  # với cặp tiền có 5 chữ số
```

**Vì sao dùng point?** Point dùng thống nhất cho mọi loại sản phẩm (forex, kim loại, chỉ số, crypto).

---

### Các method dựa trên pip
Các method tiện ích cho phép trader forex dùng pip thay vì point.

**Các method (MT5Sugar):**

```python
# Lệnh thị trường với SL/TP tính bằng pip
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Hoặc dùng alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Hoặc dùng alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending order với SL/TP tính bằng pip (cần có giá tuyệt đối)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Lợi ích:**

- Nhập SL/TP bằng pip, quen thuộc với trader forex
- Tự động chuyển đổi sang giá
- Giảm lỗi so với tính toán thủ công

---

### Trailing Stop

Stop Loss động, di chuyển theo hướng giá có lợi.

**Cách hoạt động:**

1. Mở position với SL ban đầu
2. Khi lợi nhuận đạt ngưỡng (ví dụ: +40 pip)
3. SL được dời về điểm hòa vốn hoặc mức tốt hơn
4. SL tiếp tục bám theo giá ở khoảng cách cố định
5. Khóa lợi nhuận khi giá tiếp tục đi theo hướng có lợi

**Ví dụ triển khai:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Lấy position để kiểm tra lợi nhuận
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Chỉ dời SL lên (đối với position BUY)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Trường hợp sử dụng:** Khóa lợi nhuận khi thị trường có xu hướng.

---

### Hedging
Mở position ngược chiều để cố định mức lãi/lỗ hiện tại.

**Cách hoạt động:**

1. Đang có position chính (ví dụ: BUY EURUSD 0.1 lot)
2. Giá đi ngược dự đoán (-50 pip)
3. Kích hoạt hedge: SELL EURUSD 0.1 lot
4. Position ròng = 0 (khóa mức lỗ ở -50 pip)

**Mục đích:**

- Khóa mức lỗ thay vì đóng position tại stop-loss
- Bảo vệ position khi biến động mạnh hoặc có tin tức
- Chờ thời điểm thoát lệnh thuận lợi hơn

**Cách triển khai:**
```python
# Position chính
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... giá đi ngược xu hướng dự đoán ...

# Phòng hộ
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Position ròng = 0, mức lỗ đã được khóa
```

**CẢNH BÁO:** Không phải broker hay quy định nào cũng cho phép hedging. Broker tại Mỹ thường không hỗ trợ hedging.

---

### Pending order
Lệnh được tự động khớp khi giá chạm mức đã xác định.

**Các loại:**

- **BUY LIMIT:** Mua ở mức giá THẤP HƠN giá hiện tại (kỳ vọng giá điều chỉnh rồi tăng)
- **SELL LIMIT:** Bán ở mức giá CAO HƠN giá hiện tại (kỳ vọng giá tăng rồi giảm)
- **BUY STOP:** Mua ở mức giá CAO HƠN giá hiện tại (kỳ vọng giá bứt phá lên)
- **SELL STOP:** Bán ở mức giá THẤP HƠN giá hiện tại (kỳ vọng giá phá xuống)

**Các method (MT5Sugar):**

```python
# Buy limit không có SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit có SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop không có SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop có SL/TP (không có method riêng; dùng sell_stop rồi gọi modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 Thuật ngữ gRPC và giao thức

### gRPC

Framework RPC (Remote Procedure Call) hiệu năng cao sử dụng HTTP/2.

**Trong PyMT5:**

- Tầng MT5Account gửi request gRPC đến MT5 terminal
- Terminal chạy gRPC server (được cấu hình qua gateway)
- Mọi thao tác đều theo mô hình Request/Response
- Dùng async/await để các lệnh gọi không chặn chương trình

**Thiết lập kết nối:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Tài liệu:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - định dạng tuần tự hóa dữ liệu độc lập ngôn ngữ của Google.

**Trong PyMT5:**

- Mọi phương thức MT5Account đều dùng protobuf Request/Response
- Được tạo từ các tệp .proto
- Tuần tự hóa nhị phân hiệu quả
- Cấu trúc message an toàn về kiểu dữ liệu

**Ví dụ:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Ở cấp MT5Account - response protobuf đã được giải nén nội bộ
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Trả về: float (ví dụ: 10000.0)
# LƯU Ý: Method trích res.data.requested_value bên trong trước khi trả về

# Ở cấp MT5Service - kết quả tương tự, chỉ khác tên method
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Trả về: float (ví dụ: 10000.0)
```

**Cả MT5Account lẫn MT5Service đều trả về kiểu dữ liệu Python rõ ràng (float, int, str), không phải đối tượng protobuf.**

---

### ℹ️ Return Codes

Các mã trả về protobuf cho biết thao tác thành công hay thất bại.

**Các mã thường gặp:**

- **10009** = Thành công (TRADE_RETCODE_DONE)
- **10008** = Đã đặt pending order (TRADE_RETCODE_PLACED)
- **10004** = Báo giá lại
- **10006** = Request bị từ chối
- **10013** = Request không hợp lệ
- **10014** = Volume không hợp lệ
- **10015** = Giá không hợp lệ
- **10016** = Mức dừng không hợp lệ
- **10018** = Thị trường đã đóng
- **10019** = Không đủ tiền
- **10031** = Không kết nối được với trade server

**Luôn kiểm tra returned_code trong các thao tác giao dịch.**

**Ví dụ:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Giao dịch thành công! Mã lệnh: {result.order}")
elif result.returned_code == 10019:
    print("Không đủ tiền")
else:
    print(f"Giao dịch thất bại: mã {result.returned_code}")
```

**Tài liệu:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 Mẫu streaming
Luồng dữ liệu thời gian thực sử dụng async generator.

**Các method streaming:**
```python
# Stream dữ liệu tick
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Auto cleanup

# Stream event giao dịch
async for trade_data in account.on_trade():
    print(f"Loại: {trade_data.type}")
    if trade_data.event_data:
        print(f"Lệnh mới: {len(trade_data.event_data.new_orders)}")

# Stream lợi nhuận position (kiểm tra mỗi 500 ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Mã lệnh {pos.ticket}: ${pos.profit}")
```

**Quy tắc quan trọng:**

- Dùng `async for` để nhận dữ liệu từ stream
- Dùng break để dừng stream (tự dọn dẹp)
- Không cần dọn dẹp thủ công
- Có thể dùng asyncio.timeout để giới hạn thời gian (Python 3.11 trở lên)

**Có timeout:**
```python
import asyncio

# Python 3.11 trở lên
async with asyncio.timeout(60):  # 60 seconds max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 trở xuống - thay vào đó hãy dùng asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Tài liệu:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Thuật ngữ giao dịch

### Thuật ngữ giao dịch cơ bản

Các khái niệm giao dịch cốt lõi mà mọi trader cần hiểu trước khi làm việc với MT5.

| Thuật ngữ | Mô tả | Ví dụ / Chi tiết |
|------|-------------|-------------------|
| **Bid** | Giá broker **mua** từ bạn (bạn **bán** theo giá Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Giá broker **bán** cho bạn (bạn **mua** theo giá Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Chênh lệch giữa Ask và Bid (phí của broker) | Ask 1.10002 - Bid 1.10000 = spread 2 pip |
| **Long / Buy** | Mở position BUY (có lãi khi giá tăng) | Mua EURUSD ở 1.10000, đóng ở 1.10050 = lãi 50 pips |
| **Short / Sell** | Mở position SELL (có lãi khi giá giảm) | Bán EURUSD ở 1.10000, đóng ở 1.09950 = lãi 50 pips |
| **Position** | Giao dịch đang mở (BUY hoặc SELL), có thể tạo ra lãi hoặc lỗ | BUY 0.1 lot EURUSD ở 1.10000 (hiện đang lãi +$50) |
| **Order** | Lệnh yêu cầu mở position | Market Order (khớp ngay), Pending Order (khớp tại mức giá cụ thể) |
| **Market Order** | Order được khớp ngay theo giá hiện tại | BUY EURUSD theo giá Ask hiện tại |
| **Pending Order** | Order tự kích hoạt khi giá chạm mức đã đặt | BUY LIMIT ở 1.09950 (khi giá giảm đến mức đó) |
| **Lot / Volume** | Khối lượng position (1 lot = 100.000 đơn vị tiền tệ cơ sở) | 0.01 lot = 1.000 đơn vị (micro lot) |
| **Stop Loss (SL)** | Mức giá tự động đóng lệnh để giới hạn khoản lỗ | SL ở 1.09950 giới hạn lỗ ở 50 pip |
| **Take Profit (TP)** | Mức giá tự động đóng lệnh để chốt lời | TP ở 1.10050 chốt 50 pip lợi nhuận |
| **Pip** | Đơn vị biến động giá tiêu chuẩn (0.0001 với hầu hết cặp forex) | EURUSD: từ 1.10000 đến 1.10001 = 1 pip |
| **Point** | Bước biến động giá nhỏ nhất (1 tick) | Với broker 5 chữ số: 1 pip = 10 point |
| **Leverage** | Vốn broker cho vay (ví dụ 1:100) | Với 1:100, bạn kiểm soát $100.000 với $1.000 margin |
| **Margin** | Tiền bị giữ làm tài sản đảm bảo cho các position đang mở | Mở 1 lot EURUSD với leverage 1:100 = $1.000 margin |
| **Free Margin** | Số tiền còn khả dụng để mở position mới | Balance $10.000 - Margin $1.000 = Free Margin $9.000 |
| **Balance** | Số dư tài khoản chưa tính các position đang mở | Tiền nạp ban đầu + lãi/lỗ từ các giao dịch đã đóng |
| **Equity** | Giá trị hiện tại của tài khoản (Balance +/- lãi/lỗ thả nổi) | Balance $10.000 + lãi thả nổi $500 = Equity $10.500 |
| **Floating P/L** | Lãi/lỗ chưa thực hiện của các position đang mở | Position hiện lãi +$50 (chưa đóng) |
| **Margin Level** | Tỷ lệ Equity trên Margin (%) | Equity $10.500 / Margin $1.000 = 1050% |
| **Margin Call** | Cảnh báo khi Margin Level giảm dưới ngưỡng | Broker cảnh báo khi Margin Level ở 100% |
| **Stop Out** | Tự động đóng position khi Margin Level xuống mức nguy hiểm | Broker đóng position khi Margin Level ở 50% |
| **Drawdown** | Mức giảm so với đỉnh balance/equity | Từ đỉnh $11.000 xuống còn $10.000 = drawdown $1.000 (9,09%) |
| **Slippage** | Chênh lệch giữa giá dự kiến và giá khớp | Đặt request ở 1.10000, khớp ở 1.10003 = slippage 3 pips |

**Các thao tác API thường dùng:**

```python
# Lấy giá
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Lấy trạng thái account
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Mở position
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Đóng position
await sugar.close_position(buy_ticket)

# Điều chỉnh SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Mức rủi ro
Số tiền bạn chấp nhận rủi ro nếu Stop Loss bị chạm.

**Ví dụ:** Rủi ro $50 cho mỗi giao dịch nghĩa là bạn sẽ lỗ đúng $50 nếu SL bị chạm.

**Được dùng trong:**

```python
# Tính khối lượng với rủi ro 2% và SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Mở lệnh với khối lượng tính theo rủi ro
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Mức rủi ro đúng bằng 2% balance
```

---

### Breakeven
Di chuyển Stop Loss về giá vào lệnh để loại bỏ rủi ro.

**Ví dụ:**

- Giá vào lệnh: BUY ở 1.10000
- Giá tăng lên 1.10050 (lãi +50 pip)
- Dời SL từ 1.09950 lên 1.10000 (breakeven)
- Lúc này không còn rủi ro: trường hợp xấu nhất là hòa vốn

**Cách triển khai:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Giao dịch Grid
Strategy đặt nhiều pending order cách đều nhau phía trên và phía dưới giá hiện tại.

**Cách hoạt động:**

1. Đặt các lệnh Buy Limit bên dưới giá hiện tại (ví dụ, cách nhau 20 pip)
2. Đặt các lệnh Sell Limit bên trên giá hiện tại (ví dụ, cách nhau 20 pip)
3. Khi giá dao động, các order được kích hoạt và đóng tại TP
4. Hoạt động tốt nhất trong thị trường đi ngang

**Ví dụ:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Cách triển khai:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Chuyển pip sang point

    # Buy Limit thấp hơn Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit cao hơn Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**CẢNH BÁO:** Biến động mạnh có thể kích hoạt nhiều lệnh và làm tăng mức độ rủi ro.

---

### Scalping
Chiến lược giao dịch nhanh, chốt lợi nhuận nhỏ (5-25 pip) và đặt stop-loss ngắn (10-20 pip).

**Đặc điểm:**

- Thời gian giữ lệnh rất ngắn (vài giây đến vài phút)
- Tỷ lệ thắng cao, lợi nhuận mỗi giao dịch nhỏ
- Tỷ lệ Risk:Reward thường từ 1:1 đến 1:2
- Cần spread thấp

**Cách triển khai:**
```python
# Scalping với SL 10 pip và TP 15 pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### Giao dịch theo tin tức
Đặt lệnh ở cả hai phía của giá trước khi có tin tức quan trọng.

**Cách hoạt động:**

1. Trước khi có tin: Đặt Buy Stop phía trên và Sell Stop phía dưới
2. Khi tin được công bố: Giá bứt phá theo một hướng
3. Một lệnh được kích hoạt, hủy lệnh còn lại
4. Nắm bắt biến động tăng đột ngột

**Ví dụ:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**Cách triển khai:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... chờ tin tức ...

# LƯU Ý: MT5Sugar không có method delete_order
# Để hủy pending order, hãy dùng method ở cấp MT5Service hoặc MT5Account
```

**CẢNH BÁO:** Slippage khi có tin có thể khiến cả hai lệnh cùng được kích hoạt.

---

### Giới hạn volume
Các giới hạn của broker đối với khối lượng position.

**Lấy bằng:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Dùng để:** Kiểm tra khối lượng.

**Kiểm tra tính hợp lệ:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Làm tròn theo bước
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Thuật ngữ cấu hình

### settings.json

Các ví dụ đọc cấu hình từ **`examples/0_common/settings.json`** — tệp JSON thông thường được `load_settings()` trong `examples/0_common/demo_helpers.py` đọc. Dự án này không có lớp `.env` hay biến môi trường.

**Các trường:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Bắt buộc** (được kiểm tra bởi `load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Không bắt buộc:** `api_key` — nếu không có thì dùng biến môi trường `MRPC_API_KEY`, sau đó là `"TRIAL"`.
- `host`, `port` và `test_volume` được giữ để tham khảo nhưng **không** được `load_settings()` / `create_and_connect_mt5()` đọc.

`grpc_server` là địa chỉ gateway MetaRPC; `mt_cluster` là tên máy chủ MT5 được truyền cho `connect_by_server_name()`.

**Cách dùng:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # đọc settings.json
account = await create_and_connect_mt5(config)  # tạo MT5Account rồi gọi connect_by_server_name(server_name=config["mt_cluster"])
```

**CẢNH BÁO:** `settings.json` chứa thông tin xác thực thật — không đưa tệp này lên git (hãy thêm vào `.gitignore`).

---

## Thuật ngữ giữa các component

### Thao tác theo lô
Thực hiện một thao tác trên nhiều position/lệnh cùng lúc.

**Các method (MT5Sugar):**
```python
# Đóng tất cả position
count = await sugar.close_all_positions()          # All positions
count = await sugar.close_all_positions("EURUSD")  # By symbol only
```

**Lưu ý:** Để xóa pending order, hãy dùng method ở cấp MT5Service hoặc MT5Account.

**Trường hợp sử dụng:** Thoát khẩn cấp, dọn dẹp cuối phiên hoặc đặt lại chiến lược.

---

### 📝 Truy vấn lịch sử
Lấy dữ liệu lệnh và position trong quá khứ để phân tích.

**Các method (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Lấy lịch sử order
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Lấy lịch sử position
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Trường hợp sử dụng:** Phân tích hiệu suất, nhật ký giao dịch và kiểm chứng chiến lược.

---

### Dự án học tập

Các ví dụ và helper của PyMT5 dùng cho mục đích học tập và minh họa API, KHÔNG phải hệ thống giao dịch dùng trong môi trường thực tế.

**Ảnh hưởng:**

- Tìm hiểu code và cách triển khai (CÓ)
- Điều chỉnh theo nhu cầu (CÓ)
- Kiểm thử trên tài khoản demo (CÓ)
- Dùng làm mẫu để xây dựng chiến lược của bạn (CÓ)
- Không dùng nguyên trạng với tiền thật (KHÔNG)
- Không kỳ vọng khả năng quản lý rủi ro đạt chuẩn production (KHÔNG)
- Không kỳ vọng error-handling đầy đủ cho mọi trường hợp biên (KHÔNG)

**Hãy nhớ:** Đây là ví dụ phục vụ học tập, chưa được kiểm chứng trong môi trường production.

---

## Mẫu riêng trong Python

### error-handling
Cơ chế của Python để xử lý lỗi API.

**Custom exception:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Kết nối thất bại: {e}")
except ApiExceptionMT5 as e:
    print(f"Lỗi API: {e}")
```

**error trong thao tác giao dịch:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Đã mở vị thế, mã lệnh: {ticket}")
except RuntimeError as e:
    # MT5Sugar phát sinh RuntimeError nếu returned_code != 10009
    print(f"Giao dịch thất bại: {e}")
except Exception as e:
    print(f"Lỗi không mong muốn: {e}")
```

---

### Type hint
Tính năng khai báo kiểu tĩnh không bắt buộc của Python, giúp IDE hỗ trợ tốt hơn.

**Toàn bộ code PyMT5 đều dùng type hint:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Lấy số dư tài khoản."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Mở position BUY theo giá thị trường.

    Returns:
        int: Ticket number
    """
    pass
```

**Lợi ích:**

- Tự động gợi ý trong IDE
- Kiểm tra kiểu tĩnh bằng mypy
- Tài liệu rõ ràng hơn
- Phát hiện lỗi trước khi chạy chương trình

---

### 🧱 Enums
Kiểu liệt kê của Python dùng để định nghĩa các hằng số có tên.

**PyMT5 dùng enum thay cho magic number:**
```python
# Enum của MT5Sugar
from pymt5.mt5_sugar import OrderType, Period

# Enum protobuf
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Thay cho magic number
order_type = OrderType.BUY  # Not 0
period = Period.TODAY       # Not 0

# Property của symbol
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Not 1
)

# Property của account
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Not 0
)
```

**Tài liệu:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## Xem thêm

- **[Tổng quan chính MT5Account](../MT5Account/MT5Account.Master.Overview.md)** - Tài liệu tham khảo đầy đủ về API cấp thấp
- **[Tổng quan API MT5Service](../MT5Service/MT5Service.Overview.md)** - API wrapper cấp trung
- **[Tài liệu tham khảo API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** - Sugar API cấp cao
- **[Quản lý stream gRPC](GRPC_STREAM_MANAGEMENT.md)** - Hướng dẫn về các subscription streaming
- **[Tài liệu tham khảo Return Code](RETURN_CODES_REFERENCE.md)** - Danh sách đầy đủ các return code
- **[Hướng dẫn User Code Sandbox](USERCODE_SANDBOX_GUIDE.md)** - Cách viết code tùy chỉnh
- **[Dự án đầu tiên của bạn](Your_First_Project.md)** - Hướng dẫn thiết lập và bắt đầu nhanh
- **[Tài liệu tham khảo enum](ENUMS_USAGE_REFERENCE.md)** - Tất cả enum hiện có
- **[Hướng dẫn Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** - Khám phá các protobuf type

---

"Giao dịch an toàn, viết code gọn gàng và luôn await đúng cách trong các hàm async."
