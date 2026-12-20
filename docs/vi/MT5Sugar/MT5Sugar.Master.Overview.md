# MT5Sugar - Tổng quan chung

> Các phương thức tiện ích cấp cao để tự động hóa giao dịch MetaTrader 5 bằng Python

**MT5Sugar** bao bọc một instance `MT5Service` (dùng composition, không dùng inheritance) và bổ sung các phương thức tiện ích để:

- Tính volume vị thế theo rủi ro (rủi ro theo phần trăm, SL/TP tính bằng pip)
- Tự động chuẩn hóa volume và giá
- Thực hiện hàng loạt thao tác (đóng toàn bộ vị thế, quản lý nhiều giao dịch)
- Phân tích lịch sử và thống kê
- Xác thực trước giao dịch và kiểm tra margin
- Theo dõi P/L và vị thế theo thời gian thực
- Đơn giản hóa việc quản lý kết nối

---

## Điều hướng theo danh mục

### 🔌 [01] KẾT NỐI

**Kết nối với terminal MT5 và kiểm tra trạng thái kết nối**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `quick_connect()` | Kết nối bằng tên cluster (KHUYẾN NGHỊ) | [Tài liệu](1.%20Connection/quick_connect.md) |
| `is_connected()` | Kiểm tra đã kết nối với MT5 hay chưa | [Tài liệu](1.%20Connection/is_connected.md) |
| `ping()` | Xác minh kết nối còn hoạt động | [Tài liệu](1.%20Connection/ping.md) |

---

### 💰 [02] THUỘC TÍNH TÀI KHOẢN

**Truy cập nhanh balance và các chỉ số margin của tài khoản**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `get_balance()` | Balance tài khoản (chỉ tính lợi nhuận đã thực hiện) | [Tài liệu](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Equity hiện tại (balance + P/L thả nổi) | [Tài liệu](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Margin đang sử dụng | [Tài liệu](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Margin khả dụng cho các vị thế mới | [Tài liệu](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Margin level theo phần trăm (Equity / Margin x 100) | [Tài liệu](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Tổng lãi/lỗ thả nổi của tất cả vị thế đang mở | [Tài liệu](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Snapshot đầy đủ của tài khoản trong một lần gọi | [Tài liệu](2.%20Account_Properties/get_account_info.md) |

**Cú pháp property:**

- `balance` -- async property, tương đương `get_balance()` | [Tài liệu](2.%20Account_Properties/balance_property.md)

**Cấu trúc dữ liệu:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] GIÁ VÀ BÁO GIÁ

**Làm việc với giá thị trường hiện tại**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `get_bid()` | Giá BID hiện tại của symbol | [Tài liệu](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Giá ASK hiện tại của symbol | [Tài liệu](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Spread hiện tại (ASK - BID), tính theo đơn vị giá | [Tài liệu](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Snapshot giá đầy đủ (bid, ask, spread, time) | [Tài liệu](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Chờ giá hợp lệ trong khoảng thời gian timeout | [Tài liệu](3.%20Prices_Quotes/wait_for_price.md) |

**Cấu trúc dữ liệu:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] GIAO DỊCH CƠ BẢN

**Đặt market order và pending order không kèm SL/TP**

#### Market order

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `buy_market()` | BUY theo giá ASK hiện tại | [Tài liệu](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL theo giá BID hiện tại | [Tài liệu](4.%20Simple_Trading/sell_market.md) |

#### Pending order

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- mua thấp hơn giá hiện tại | [Tài liệu](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- bán cao hơn giá hiện tại | [Tài liệu](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- mua cao hơn giá hiện tại (breakout) | [Tài liệu](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- bán thấp hơn giá hiện tại (breakdown) | [Tài liệu](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] GIAO DỊCH KÈM SL/TP

**Đặt order kèm Stop Loss và Take Profit trong một lần gọi**

Hỗ trợ cả giá tuyệt đối và cách chỉ định theo pip thông qua các tham số `sl_pips` / `tp_pips`.

#### Market order kèm SL/TP

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY kèm SL/TP (theo giá hoặc pip) | [Tài liệu](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL kèm SL/TP (theo giá hoặc pip) | [Tài liệu](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending order kèm SL/TP

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit kèm SL/TP | [Tài liệu](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit kèm SL/TP | [Tài liệu](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Ví dụ:**
```python
# BUY EURUSD: SL 50 pip, TP 100 pip (tỷ lệ R:R 1:2)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] QUẢN LÝ VỊ THẾ

**Sửa đổi và đóng các vị thế hiện có**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `close_position()` | Đóng toàn bộ vị thế theo ticket | [Tài liệu](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Đóng một phần vị thế với volume chỉ định | [Tài liệu](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Đóng mọi vị thế đang mở (có thể lọc theo symbol) | [Tài liệu](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | Sửa SL và/hoặc TP (truyền None để giữ nguyên) | [Tài liệu](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Chỉ sửa Stop Loss | [Tài liệu](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Chỉ sửa Take Profit | [Tài liệu](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] THÔNG TIN VỊ THẾ

**Truy vấn và phân tích các vị thế đang mở**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `get_open_positions()` | Lấy tất cả vị thế đang mở | [Tài liệu](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Lấy vị thế theo ticket (trả về None nếu không tìm thấy) | [Tài liệu](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Lấy mọi vị thế của một symbol cụ thể | [Tài liệu](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Kiểm tra có vị thế đang mở hay không (có thể lọc theo symbol) | [Tài liệu](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Tổng số vị thế đang mở | [Tài liệu](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Tổng P/L thả nổi của mọi vị thế | [Tài liệu](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | P/L thả nổi của một symbol cụ thể | [Tài liệu](7.%20Position_Information/get_profit_by_symbol.md) |

**Cấu trúc dữ liệu:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] LỊCH SỬ VÀ THỐNG KÊ

**Lấy lịch sử giao dịch và phân tích hiệu suất**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `get_deals()` | Các giao dịch đã đóng trong khoảng thời gian chỉ định | [Tài liệu](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Tổng P/L đã thực hiện trong khoảng thời gian chỉ định | [Tài liệu](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Thống kê tổng hợp theo ngày | [Tài liệu](8.%20History_Statistics/get_daily_stats.md) |

**Các wrapper tiện ích cho `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (từ thứ Hai đến hiện tại)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Các wrapper tiện ích cho `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Cấu trúc dữ liệu:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] THÔNG TIN SYMBOL

**Thuộc tính symbol và điều kiện giao dịch**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `get_symbol_info()` | Lấy toàn bộ tham số symbol trong một lần gọi | [Tài liệu](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Danh sách tất cả symbol broker cung cấp | [Tài liệu](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Kiểm tra symbol có tồn tại và khả dụng hay không | [Tài liệu](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Khoảng cách SL/TP tối thiểu tính bằng point | [Tài liệu](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Số chữ số thập phân trong giá symbol | [Tài liệu](9.%20Symbol_Information/get_symbol_digits.md) |

**Cấu trúc dữ liệu:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] QUẢN LÝ RỦI RO

**Tính volume vị thế, tính margin và xác thực trước giao dịch**

| Phương thức | Mô tả | Tài liệu |
|--------|-------------|---------------|
| `calculate_position_size()` | Tự động tính lot size theo tỷ lệ rủi ro | [Tài liệu](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Margin cần thiết cho một vị thế cụ thể | [Tài liệu](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Xác thực đầy đủ trước giao dịch thông qua MT5 order_check | [Tài liệu](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Volume tối đa có thể giao dịch cho symbol | [Tài liệu](10.%20Risk_Management/get_max_lot_size.md) |

**Ví dụ:**
```python
# Tự động tính lot size để rủi ro 2% với SL 50 pip
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Các trường hợp sử dụng phổ biến

### 1. Market order đơn giản
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Đã mở vị thế: #{ticket}")
```

### 2. Market order với SL/TP tính bằng pip
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"Đã mở BUY #{ticket} (tỷ lệ R:R 1:2)")
```

### 3. Tính volume vị thế theo rủi ro
```python
symbol = "EURUSD"
risk_percent = 2.0      # Rủi ro bằng 2% balance
sl_pips = 50            # Stop Loss 50 pip

# Tự động tính lot size
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Xác thực trước khi giao dịch
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Không thể giao dịch: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Đã mở vị thế #{ticket} (rủi ro {risk_percent}%)")
```

### 4. Quy trình giao dịch đầy đủ
```python
# Bước 1: Kết nối
await sugar.quick_connect("FxPro-MT5 Demo")

# Bước 2: Kiểm tra symbol
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol không khả dụng")

# Bước 3: Tính volume vị thế (rủi ro 2%)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Bước 4: Xác thực
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Không thể giao dịch: {reason}")

# Bước 5: Giao dịch
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Đã mở vị thế #{ticket}")
```

### 5. Theo dõi vị thế và đóng khi drawdown
```python
total_profit = await sugar.get_total_profit()
print(f"P/L thả nổi: ${total_profit:.2f}")

if total_profit < -500:
    print("Mức sụt giảm $500 -- đang đóng toàn bộ vị thế")
    closed_count = await sugar.close_all_positions()
    print(f"Đã đóng {closed_count} vị thế")
```

### 6. Báo cáo hiệu suất hằng ngày
```python
info = await sugar.get_account_info()
print(f"Tài khoản: #{info.login}, Balance: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Hôm nay -- số deal: {stats.deals_count}, lợi nhuận: ${stats.profit:.2f}")
```

### 7. Phân tích theo từng symbol
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} có vị thế đang mở: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"P/L thả nổi của {symbol}: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"Đã đóng {closed} vị thế của {symbol}")
```

### 8. Pending order kèm bước xác thực
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Lấy giá hiện tại
price_info = await sugar.get_price_info(symbol)
print(f"Bid hiện tại: {price_info.bid}, ask: {price_info.ask}")

# Xác thực margin
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Không đủ margin")

# Đặt Buy Limit thấp hơn giá hiện tại
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Đã đặt Buy Limit: #{ticket}")
```

### 9. Theo dõi hiệu suất hằng tuần
```python
deals = await sugar.get_deals_this_week()
print(f"Số giao dịch trong tuần này: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Tỷ lệ thắng: {win_rate:.1f}%")
    print(f"Tổng lợi nhuận: ${total_profit:.2f}")
```

### 10. Danh mục nhiều symbol
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("TRẠNG THÁI DANH MỤC")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} vị thế, P/L: ${profit:.2f}")

print(f"\nTổng P/L thả nổi: ${total_floating:.2f}")
```

---

## Tài liệu liên quan

- **MT5Account** -- Các phương thức gRPC/Proto cấp thấp | [Tổng quan MT5Account](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Lớp service cấp trung | [Tổng quan MT5Service](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (tài liệu này) -- Các phương thức tiện ích cấp cao

---

## Kiến trúc

```
MT5Sugar (Cấp cao)  <-- Bạn đang ở đây
    |  Đơn giản hóa giao dịch, quản lý rủi ro và phân tích
    v
MT5Service (Cấp trung)
    |  Chuyển đổi kiểu dữ liệu, quản lý timeout
    v
MT5Account (Cấp thấp)
    |  Gọi trực tiếp gRPC/Protobuf
    v
MetaTrader 5 Terminal
```

**So sánh các lớp:**

| Tính năng | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Độ phức tạp | Proto cấp thấp | Có kiểu dữ liệu cấp trung | Tiện ích cấp cao |
| Độ khó khi học | Khó | Trung bình | Dễ |
| Độ dài mã | Nhiều | Vừa phải | Ít |
| Quản lý rủi ro | Thủ công | Thủ công | Tích hợp sẵn |
| Tính volume vị thế | Thủ công | Thủ công | Tự động |
| SL/TP | Chỉ theo giá | Chỉ theo giá | Theo pip hoặc giá |
| Trường hợp sử dụng | Wrapper tùy chỉnh | Ứng dụng tiêu chuẩn | Bot giao dịch |

---

## Quy ước

- Tất cả phương thức đều async -- luôn gọi bằng `await`
- Giá luôn là giá tuyệt đối (ví dụ: 1.08500), không phải giá tương đối
- Volume luôn tính theo lot (ví dụ: 0.1), không tính theo đơn vị tiền tệ
- **Point** -- mức tăng giá tối thiểu (với báo giá 5 chữ số: 0.00001)
- **Pip** -- đơn vị chuẩn của trader (với báo giá 5 chữ số: 1 pip = 10 point = 0.0001)
- Các tham số `sl_pips` / `tp_pips` nhận giá trị tính bằng pip
- `get_min_stop_level()` trả về point (không phải pip)
- Timeout được thiết lập sẵn (thường là 5 giây), không cần chỉ định
- Mọi thời gian đều theo giờ server MT5 (không phải giờ địa phương)
- Tên symbol phân biệt chữ hoa, chữ thường -- hãy dùng chữ hoa (ví dụ: "EURUSD")
- `get_profit()` trả về lợi nhuận gộp, chưa trừ commission/swap. Dùng `get_daily_stats()` để lấy lợi nhuận ròng
- `get_deals()` trả về tối đa 10.000 vị thế mỗi request -- hãy chia nhỏ khoảng ngày nếu khoảng thời gian quá dài

---

## Các cách thực hành tốt

### Quản lý rủi ro

```python
# LUÔN dùng calculate_position_size khi giao dịch theo mức rủi ro
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Nên làm

# Không dùng lot size cố định -- giá trị này không thay đổi theo quy mô tài khoản
# volume = 0.1  # Không nên làm
```

### Xác thực trước giao dịch

```python
# LUÔN xác thực trước khi giao dịch
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Không thể giao dịch: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Xử lý error

```python
# LUÔN kiểm tra error
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Thành công: #{ticket}")
except RuntimeError as e:
    print(f"Giao dịch thất bại: {e}")
```

### Dùng phương thức nhận giá trị theo pip

```python
# Ưu tiên cách chỉ định theo pip (trực quan hơn)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Nên làm

# Thay vì tự tính giá (dễ sai sót)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Không nên làm -- tự tính thủ công
```

### Quản lý kết nối

```python
# Kiểm tra kết nối trước khi giao dịch
if not sugar.is_connected():  # is_connected() is synchronous (no await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Xác minh kết nối bằng ping
if not await sugar.ping():
    raise RuntimeError("Mất kết nối")
```

---

## Bắt đầu nhanh

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Tạo các instance
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Kết nối
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Tính volume vị thế (rủi ro 2%)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Xác thực
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Không thể giao dịch: {reason}")

    # 5. Giao dịch với mức SL/TP tính bằng pip
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Đã mở vị thế #{ticket}")
    print(f"Rủi ro: 2% | SL: 50 pip | TP: 100 pip | R:R 1:2")
```

---

Hãy bắt đầu với `buy_market_with_sltp()`, `calculate_position_size()` và `can_open_position()` -- ba phương thức này đáp ứng 80% nhu cầu giao dịch.
