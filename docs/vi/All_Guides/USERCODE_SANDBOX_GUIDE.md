# Hướng dẫn User Code Sandbox

## Đây là gì?

Đây là **sandbox của bạn** để viết mã giao dịch MT5 bằng Python. Kết nối đã được cấu hình sẵn — bạn chỉ cần thêm logic giao dịch của mình!

## 🏁 Bắt đầu nhanh

1. **Case đã được kích hoạt trong main.py**
   - Mở `examples/main.py`.
   - Case "17" dành cho user code sandbox đã sẵn sàng.

2. **Mở `examples/5_usercode/17_usercode.py`**
   - Viết mã của bạn hoặc bỏ comment các ví dụ.

3. **Chạy:**
   ```bash
   cd examples
   python main.py usercode
   ```

Vậy là xong! Mã của bạn sẽ chạy với kết nối MT5 đầy đủ.

## Cách sử dụng

### Cách 1: Bỏ comment các ví dụ

File có sẵn 5 ví dụ có thể dùng ngay:

```python
# Ví dụ 1: Lấy balance tài khoản (Sugar - đơn giản nhất)
# balance = await sugar.get_balance()
# print(f"Số dư: {balance:.2f}")
```

Chỉ cần xóa ký tự `#` để kích hoạt!

### Cách 2: Viết mã của riêng bạn

Thêm logic vào giữa các dòng đánh dấu:

```python
# =================================================================
# VIẾT MÃ CỦA BẠN Ở ĐÂY
# =================================================================

# Viết chiến lược giao dịch của bạn ở đây...

# TODO: Viết logic giao dịch của bạn ở đây
```

## Các lệnh có thể dùng

Chạy mã bằng một trong các lệnh sau:

```bash
# Chạy từ thư mục examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Những gì đã được cấu hình sẵn

+ **Kết nối** - Terminal MT5 đã kết nối qua gRPC.

+ **Cấu hình** - Được tải từ `examples/0_common/settings.json`.

+ **account** - Client gRPC cấp thấp (MT5Account).

+ **service** - Wrapper cấp trung (MT5Service).

+ **sugar** - API Sugar cấp cao (MT5Sugar).

+ **async/await** - Tất cả phương thức đều bất đồng bộ.

## 🧩 Có thể kết hợp các lớp API không?

**Có!** Bạn có thể dùng cả ba lớp trong cùng một file:

```python
# Cấp thấp (protobuf gRPC trực tiếp)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Cấp trung (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# Cấp cao (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Cả ba biến đều có thể dùng đồng thời:

- `account` - toàn quyền kiểm soát (gRPC protobuf)
- `service` - dùng các phương thức tiện ích (lớp Service)
- `sugar` - cách dùng đơn giản nhất (API Sugar)

## Tham khảo nhanh

### Lấy thông tin tài khoản

```python
# API Sugar (đơn giản nhất)
balance = await sugar.get_balance()
print(f"Số dư: {balance:.2f}")

# API Service (chi tiết hơn)
account_info = await service.get_account_summary()
print(f"Số dư: {account_info.balance:.2f} {account_info.currency}")
print(f"Vốn chủ sở hữu:  {account_info.equity:.2f}")

# API Account (toàn quyền kiểm soát)
summary = await account.account_summary()
print(f"Số dư: {summary.account_balance:.2f}")
```

### Lấy giá hiện tại

```python
# API Sugar
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# API Service
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Mở lệnh thị trường

```python
# API Sugar (đơn giản nhất)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Đã mở lệnh: #{ticket}")
except Exception as e:
    print(f"Gửi lệnh thất bại: {e}")

# Đặt SL/TP theo pip
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Tính khối lượng vị thế theo rủi ro (2% với SL 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Đặt lệnh chờ

```python
# BUY LIMIT với giá cụ thể và SL/TP tính theo pip
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# BUY STOP với giá cụ thể
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# SELL LIMIT với giá cụ thể và SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Lấy các vị thế đang mở

```python
# API Sugar
positions = await sugar.get_open_positions()
print(f"Vị thế đang mở: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Lãi/lỗ: {pos.profit:.2f}")

# API Service kèm bộ lọc
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Đóng vị thế

```python
# Đóng vị thế cụ thể
await sugar.close_position(ticket)

# Đóng tất cả vị thế của symbol
await sugar.close_all_positions("EURUSD")

# Đóng tất cả vị thế (mọi symbol)
await sugar.close_all_positions()
```

### Sửa vị thế

```python
# Sửa SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Chỉ sửa Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Chỉ sửa Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Tính khối lượng vị thế

```python
# Tính khối lượng vị thế dựa trên rủi ro
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Khối lượng với rủi ro 2% và SL 20 pip: {volume:.2f} lot")

# Sau đó dùng khối lượng đã tính
ticket = await sugar.buy_market("EURUSD", volume)
```

## Mã trả về (RetCodes)

**Luôn kiểm tra returned_code sau các thao tác giao dịch!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Tạo request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Lệnh thị trường (broker sẽ khớp theo giá hiện tại)
    # ... các trường khác
)

result = await service.place_order(request)

# Kiểm tra RetCode
if result.returned_code == 10009:  # Lệnh thị trường thành công
    print(f"[OK] Đã mở lệnh: #{result.order}")
elif result.returned_code == 10008:  # Lệnh chờ được đặt thành công
    print(f"[OK] Đã đặt lệnh chờ: #{result.order}")
else:
    print(f"[X] Gửi lệnh thất bại: {result.comment} (mã {result.returned_code})")
```

**RetCode thường gặp:**

- `10009` - Lệnh thị trường được thực hiện thành công
- `10008` - Lệnh chờ được đặt thành công
- `10019` - Không đủ tiền (margin không đủ)
- `10016` - Mức stop không hợp lệ (SL/TP quá gần giá)
- `10018` - Thị trường đã đóng cửa

Danh sách đầy đủ: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Error-handling

PyMT5 dùng exception của Python để xử lý lỗi:

### 1. Lỗi kết nối/mạng

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Lỗi kết nối hoặc mạng: {e}")
    return
```

### 2. Lỗi thao tác giao dịch (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Giao dịch bị từ chối: {result.comment}")
```

**Luôn kiểm tra CẢ HAI loại lỗi!**

### Cách làm được khuyến nghị:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Thành công: Lệnh #{result.order}")
    else:
        print(f"[X] Thất bại: {result.comment} (mã: {result.returned_code})")

except Exception as e:
    print(f"[X] Lỗi: {e}")
```

## 📝 Tài liệu

- [Tổng quan chính MT5Account](../MT5Account/MT5Account.Master.Overview.md) - Tài liệu tham khảo API đầy đủ (43 phương thức)
- [Tổng quan MT5Service](../MT5Service/MT5Service.Overview.md) - Wrapper cấp trung (37 phương thức)
- [Tổng quan chính MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md) - API Sugar cấp cao (62 phương thức + 7 thuộc tính)
- [Tham khảo cách dùng ENUM](ENUMS_USAGE_REFERENCE.md) - Tập hợp mọi ENUM tại một nơi

## 🔑 Cấu hình

`load_settings()` đọc cấu hình từ `examples/0_common/settings.json` — đây là file cấu hình duy nhất mà các ví dụ sử dụng (không có lớp `.env`).

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

Bắt buộc: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` không bắt buộc — nếu thiếu, chương trình dùng biến môi trường `MRPC_API_KEY`, rồi mặc định là `"TRIAL"`.

Xem [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) để biết cách tải cấu hình.

## Mẹo

1. **Bắt đầu đơn giản** - Bỏ comment từng ví dụ một.

2. **Dùng API Sugar** - Các phương thức như `buy_market_with_pips()` và
`calculate_position_size()` dễ dùng hơn API cấp thấp.

3. **Kiểm tra returned_code** - Luôn xác thực kết quả thao tác giao dịch (10009 = thành công).

4. **Thử trên demo** - Trước tiên hãy chắc chắn bạn đang dùng tài khoản demo!

5. **Đọc tài liệu** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) giải thích toàn bộ mã lỗi.

6. **Dùng async/await** - Tất cả phương thức đều bất đồng bộ.

7. **Type hint** - Dùng tính năng gợi ý của IDE để viết mã thuận tiện hơn.

8. **Xem ví dụ** - Thư mục `examples/` có hơn 15 ví dụ hoạt động được.

## Lỗi thường gặp

[X] **Quên dùng await**
```python
balance = sugar.get_balance()  # ĐỪNG quên await!
```

[+] **Luôn dùng await**
```python
balance = await sugar.get_balance()
```

[X] **Không kiểm tra exception**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Chưa có try/except!
```

[+] **Luôn xử lý exception**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Đã mở lệnh: #{ticket}")
except Exception as e:
    print(f"Lỗi: {e}")
```

[X] **Không kiểm tra returned_code**
```python
result = await service.place_order(request)
# Không nên mặc định thao tác đã thành công!
```

[+] **Kiểm tra returned_code sau thao tác giao dịch**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Giao dịch thất bại: {result.comment}")
    return
```

## Nhận trợ giúp

- **Kiểu protobuf**: Xem thư mục `package/MetaRpcMT5/` để tìm định nghĩa protobuf.
- **Mã lỗi**: Xem [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md).
- **Ví dụ**: Tham khảo mã chạy được trong thư mục `examples/`.
- **Tài liệu API**: Xem thư mục docs để đọc tài liệu tham khảo đầy đủ.

## Ví dụ: Chiến lược giao dịch hoàn chỉnh

Sau đây là ví dụ hoàn chỉnh minh họa cách xử lý lỗi phù hợp:

```python
async def run_user_code():
    """Hàm sandbox của bạn - viết mã tại đây!"""

    try:
        # Tải cấu hình
        config = load_settings()
    except Exception as e:
        print(f"Lỗi cấu hình: {e}")
        return

    try:
        # Kết nối MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Lỗi kết nối: {e}")
        return

    # Tạo wrapper Service và Sugar
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Lấy thông tin tài khoản
    try:
        balance = await sugar.get_balance()
        print(f"Số dư: {balance:.2f}")
    except Exception as e:
        print(f"Lỗi khi lấy số dư: {e}")
        return

    # Tính khối lượng vị thế theo rủi ro (1% với SL 50 pip)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Lỗi khi tính khối lượng vị thế: {e}")
        return

    # Mở vị thế với khối lượng đã tính
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Đã mở vị thế: #{ticket}, khối lượng {volume:.2f} lot")
    except Exception as e:
        print(f"Lỗi khi gửi lệnh: {e}")
        return

    print("Đã chạy xong chiến lược!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Chúc bạn giao dịch thuận lợi!**
