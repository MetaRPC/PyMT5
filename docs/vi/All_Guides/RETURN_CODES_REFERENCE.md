# Tài liệu tham khảo mã trả về MT5 (RetCodes) - Python

## 🛡️ RetCode là gì?

**RetCode** (Return Code) là mã trạng thái mà MT5 terminal trả về sau khi thực hiện thao tác giao dịch. Mã này cho biết thao tác thành công hay nguyên nhân thất bại.

RetCode **chỉ xuất hiện trong các phương thức giao dịch**, vì chỉ các thao tác này mới được gửi qua broker và có thể bị từ chối vì nhiều lý do (không đủ margin, giá không hợp lệ, thị trường đóng cửa, v.v.).

### Ví dụ nhanh: xử lý RetCode đúng cách

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Gửi order
result = await service.place_order(request)

# ✅ LUÔN kiểm tra rõ ràng returned_code
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Giao dịch thành công! Lệnh #{result.order}")
else:
    print(f"✗ Giao dịch thất bại: {get_retcode_message(result.returned_code)}")
    # Ví dụ: "Không đủ tiền" (10019) hoặc "Thị trường đóng cửa" (10018)
```

**Điểm cần nhớ:** Không có exception nghĩa là API đã hoạt động, nhưng hãy **kiểm tra RetCode** để biết **giao dịch có thành công hay không**.

---

## Nguồn RetCode

RetCode là **các mã MQL5 tiêu chuẩn** được định nghĩa trong tài liệu chính thức của MetaQuotes:

**Tài liệu MQL5**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Các mã này:

- **Thống nhất giữa các ngôn ngữ** (C#, Python, Java, Node.js, Go, PHP)
- **Thống nhất với MT5 terminal** - được trả về trực tiếp từ trade server
- **Được định nghĩa trong protobuf** - trả về dưới dạng field `uint32` `returned_code` trong cấu trúc kết quả giao dịch
- **Có sẵn dưới dạng hằng số Python** - được định nghĩa trong `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 RetCode được dùng ở đâu trong API?

RetCode được trả về trong **mọi thao tác giao dịch** làm thay đổi position hoặc order:

### 1. OrderSend (mở order)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Dùng Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Đã mở lệnh: #{ticket}")
except ApiError as e:
    # Kiểm tra lỗi giao dịch bằng RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Mô tả: {e.mql_error_trade_description()}")

# Dùng Service API (cấp trung)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Đã mở lệnh! Mã lệnh: {result.order}")
else:
    print(f"[X] Gửi lệnh thất bại: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (điều chỉnh SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Dùng Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] Đã sửa SL/TP thành công")
except ApiError as e:
    print(f"[X] Sửa đổi thất bại: {e.mql_error_trade_description()}")

# Dùng Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] Đã sửa SL/TP thành công")
else:
    print(f"[X] Sửa đổi thất bại: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (đóng position)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Dùng Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Đã đóng vị thế")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Vị thế đã được đóng")
    else:
        print(f"[X] Đóng vị thế thất bại: {e}")

# Dùng Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Đã đóng vị thế")
```

---

## 👁️ Vì sao chỉ method giao dịch mới trả về RetCode?

**Method truy vấn thông tin** (lấy giá, symbol, balance) **KHÔNG trả về RetCode** vì:

- Chúng không gửi yêu cầu qua broker
- Chúng không thể bị "từ chối" - hoặc dữ liệu tồn tại, hoặc xảy ra lỗi gRPC
- Chúng làm việc với dữ liệu cục bộ của terminal

**Method giao dịch** trả về RetCode vì:

- Request được gửi đến broker qua trading server
- Broker kiểm tra margin, quy tắc của symbol, giờ giao dịch và các giới hạn
- Broker có thể từ chối request vì nhiều lý do
- Mỗi lý do có một code riêng

---

## Danh sách RetCode đầy đủ

### Mã thành công

| Mã | Python constant | Mô tả | Khi nào được trả về |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **request hoàn tất thành công** | Market order được mở/đóng |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Khớp lệnh một phần** | Chỉ một phần khối lượng được khớp |
| **10008** | `TRADE_RETCODE_PLACED` | **Đã đặt pending order** | Limit/Stop order đã được đặt |

### Mã requote (nên thử lại)

| Mã | Python constant | Mô tả | Hành động |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Giá thay đổi; thử gửi lại request |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Giá đã thay đổi** | Tương tự requote; hãy thử lại |

**Hàm helper:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Thử lại với giá mới
    pass
```

### ⚠️ Các error do request không hợp lệ

| Mã | Python constant | Mô tả | Nguyên nhân thường gặp |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Request không hợp lệ** | Tham số không chính xác |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume không hợp lệ** | Volume nhỏ hơn mức tối thiểu hoặc lớn hơn mức tối đa |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Price không hợp lệ** | Price không đáp ứng quy tắc của symbol |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stops không hợp lệ** | SL/TP quá gần giá (kiểm tra StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Thời điểm hết hạn không hợp lệ** | Thời điểm hết hạn không chính xác |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Kiểu khớp order không hợp lệ** | Không cho phép kiểu khớp này |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Loại order không hợp lệ** | Symbol này không cho phép loại order đó |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volume đóng không hợp lệ** | Volume đóng vượt quá volume của position |

### 🚫 Hạn chế giao dịch

| Mã | Python constant | Mô tả | Lý do |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Đã tắt giao dịch** | Không được phép giao dịch với symbol này |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Thị trường đóng cửa** | Ngoài giờ giao dịch |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Server đã tắt autotrading** | Server đã vô hiệu hóa giao dịch tự động |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Terminal đã tắt autotrading** | Terminal đã vô hiệu hóa giao dịch tự động |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Chỉ tài khoản live** | Thao tác này không khả dụng trên tài khoản demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Chỉ cho phép position Long** | Không cho phép position Short |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Chỉ cho phép position Short** | Không cho phép position Long |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Chỉ cho phép đóng position** | Không cho phép mở position mới |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Chỉ đóng position theo quy tắc FIFO** | Bắt buộc tuân thủ quy tắc FIFO |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Không cho phép position ngược chiều** | Đã tắt hedging |

### 💰 Resource Limits

| Mã | Python constant | Mô tả | Cách xử lý |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Không đủ tiền** | Kiểm tra free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Đạt giới hạn pending order** | Đóng bớt pending order |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Đạt giới hạn volume** | Giảm volume của position |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Đạt giới hạn position** | Đóng bớt position |

### 🔄 Vấn đề kỹ thuật (có thể thử lại)

| Mã | Python constant | Mô tả | Có thể retry không |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **error trong quá trình xử lý** | Không |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **request hết thời gian chờ** | Có |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Không có báo giá** | Có |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Vượt giới hạn tần suất request** | Có (sau khi chờ một lúc) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Request đang bị khóa để xử lý** | Có |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order hoặc position đang bị đóng băng** | Có |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Không có kết nối** | Có |

**Hàm helper:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Có thể thử lại với thời gian chờ tăng dần theo cấp số nhân
    await asyncio.sleep(2)
    # Đang thử lại thao tác...
```

### State Management

| Mã | Python constant | Mô tả | Ý nghĩa |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **State của order đã thay đổi** | Order đã được sửa đổi hoặc đóng |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Không có thay đổi** | Các tham số mới trùng với tham số hiện tại |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position đã đóng** | Position không còn tồn tại |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Đã tồn tại order đóng** | Không thể đóng volume lớn hơn volume của position |

### ❌ Mã từ chối

| Mã | Python constant | Mô tả | Lý do |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Request bị từ chối** | Broker đã từ chối request |
| **10007** | `TRADE_RETCODE_CANCEL` | **Request đã bị hủy** | Trader đã hủy request |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Kích hoạt pending order bị từ chối** | Order bị từ chối và hủy khi kích hoạt |

---

## Bộ error handler tập trung (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 cung cấp module error-handling tập trung** giúp xử lý RetCode đơn giản hơn.

Thay vì tự kiểm tra return code và viết thông báo lỗi, bạn có thể dùng các helper function có sẵn trong `package/MetaRpcMT5/helpers/errors.py`:

### Bên trong có gì

Module này gồm:

- **Toàn bộ constant RetCode** (ví dụ: `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Helper function** để kiểm tra return code (`is_retcode_success`, `is_retcode_requote`, v.v.)

- **Thông báo lỗi dễ hiểu** cho mọi RetCode

- **Logic error-handling dựng sẵn** cho các tình huống thường gặp

### Vì sao nên dùng?

✅ **Không dùng magic number** - Dùng constant có tên thay cho `10009`, `10019`

✅ **Mô tả lỗi tự động** - Nhận thông báo dễ hiểu cho mọi RetCode

✅ **Phân loại thông minh** - Dễ dàng nhận biết requote, lỗi có thể thử lại, v.v.

✅ **Error-handling nhất quán** - Dùng cùng một logic trong toàn bộ dự án

### Khi nào cần chủ động kiểm tra RetCode

**QUAN TRỌNG:** Bạn **PHẢI chủ động kiểm tra** `returned_code` sau mỗi thao tác giao dịch:

```python
# ❌ SAI — chỉ bắt exception là CHƯA ĐỦ!
try:
    result = await service.place_order(request)
    print(f"Đã đặt lệnh: {result.order}")  # ← Điều này không có nghĩa là thao tác đã thành công!
except ApiError as e:
    print(f"Lỗi: {e}")

# ✅ ĐÚNG — luôn kiểm tra returned_code
try:
    result = await service.place_order(request)

    # BẮT BUỘC kiểm tra RetCode một cách tường minh
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Đã đặt lệnh: {result.order}")
    else:
        print(f"✗ Gửi lệnh thất bại: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API Lỗi: {e}")
```

**Vì sao?** Vì:

- Không có exception nghĩa là **lời gọi API thành công** (kết nối ổn, terminal đã phản hồi)

- Nhưng điều đó **KHÔNG** có nghĩa là **giao dịch thành công** (broker vẫn có thể đã từ chối)

- Cần kiểm tra `returned_code` để biết **kết quả giao dịch thực tế**

---

## Các hàm helper Python

Module `package/MetaRpcMT5/helpers/errors.py` cung cấp helper function để xử lý RetCode:

### is_retcode_success()

Kiểm tra RetCode có cho biết giao dịch đã được thực hiện thành công hay không.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Cách dùng
if is_retcode_success(result.returned_code):
    print("Giao dịch thành công!")

# Chỉ trả về True khi retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Kiểm tra RetCode có báo giá đã thay đổi (requote) hay không - có thể thử lại ngay.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Cách dùng
if is_retcode_requote(result.returned_code):
    print("Giá đã thay đổi, đang thử lại...")
    # Thử lại với giá mới

# Trả về True với 10004 hoặc 10020
```

### is_retcode_retryable()

Kiểm tra RetCode có báo lỗi tạm thời hay không - có thể thử lại sau một khoảng chờ.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Cách dùng
if is_retcode_retryable(result.returned_code):
    # Đây là lỗi tạm thời; hãy thử lại sau một khoảng chờ
    await asyncio.sleep(2)
    # Thử lại thao tác

# Trả về True với các lỗi: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Trả về mô tả dễ hiểu cho RetCode bất kỳ.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Cách dùng
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Lỗi: {get_retcode_message(result.returned_code)}")

# Trả về mô tả dễ hiểu cho RetCode bất kỳ
```

### check_retcode()

In thông báo đã định dạng kèm gợi ý và trả về `True` nếu thành công.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Cách dùng
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Mã lệnh: {result.order}")

# In thông báo đã định dạng cùng gợi ý cho các lỗi thường gặp
```

---

## Ví dụ sử dụng

### Ví dụ 1: Đặt order cơ bản và kiểm tra RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Tạo instance MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Kết nối đến MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Tạo service và sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Đặt lệnh mua theo giá thị trường
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Kiểm tra RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Đã mở lệnh thành công!")
            print(f"   Mã lệnh: #{result.order}")
            print(f"   Khối lượng: {result.volume:.2f} lot")
            print(f"   Giá: {result.price:.5f}")
        else:
            print(f"[X] Gửi lệnh thất bại!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Mô tả: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Ví dụ 2: Xử lý lỗi thường gặp (câu lệnh if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Đã mở lệnh #{ticket}")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Không đủ tiền!")
        print("   Cách khắc phục: Giảm khối lượng hoặc bổ sung margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Thị trường đã đóng cửa")
        print("   Cách khắc phục: Thử lại trong giờ giao dịch")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP quá gần giá thị trường")
        print("   Cách khắc phục: Tăng khoảng cách (kiểm tra StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Khối lượng không hợp lệ")
        # Lấy giới hạn của symbol
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Giá đã thay đổi, đang thử lại...")
        await asyncio.sleep(0.1)
        # Thử lại order

    else:
        print(f"[X] Lỗi: {e.mql_error_trade_description()}")
```

### Ví dụ 3: Logic thử lại khi gặp lỗi tạm thời

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Đặt order và tự động retry khi cần."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Thành công
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - thử lại ngay
            if is_retcode_requote(retcode):
                print(f"Báo giá lại ở lần thử {attempt}, đang thử lại...")
                await asyncio.sleep(0.1)
                continue

            # Lỗi có thể thử lại - tăng dần thời gian chờ theo cấp số nhân
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Lỗi tạm thời ở lần thử {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Lỗi cố định - dừng thử lại
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Lỗi khác (mạng, v.v.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Cách dùng
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Đã đặt lệnh: #{ticket}")
except Exception as e:
    print(f"Không thể đặt lệnh: {e}")
```

### Ví dụ 4: Dùng check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode in thông báo đã định dạng và trả về True nếu thành công
if check_retcode(result.returned_code, "Order placement"):
    print(f"Mã lệnh: {result.order}")

# Kết quả khi thành công:
#   [OK] Đặt lệnh thành công (RetCode: 10009)

# Kết quả khi thất bại (ví dụ: thị trường đóng cửa):
#   [FAIL] Đặt lệnh thất bại (RetCode: 10018)
#      Thị trường đang đóng cửa
#      Gợi ý: Thị trường đang đóng cửa - hãy kiểm tra giờ giao dịch
```

### Ví dụ 5: Điều chỉnh SL/TP và kiểm tra kết quả

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] Đã cập nhật SL/TP thành công")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] SL/TP mới trùng với giá trị hiện tại — không thực hiện thay đổi")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Vị thế đã được đóng by SL/TP or manually")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Khoảng cách SL/TP không hợp lệ")
        # Lấy stop level của symbol
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Khoảng cách tối thiểu: {symbol_info.spread} point")

    else:
        print(f"[X] Sửa đổi thất bại: {get_retcode_message(retcode)}")
```

---

## Thực hành tốt

### NÊN LÀM:

1. **Luôn kiểm tra returned_code** sau thao tác giao dịch
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Thành công
       pass
   ```

2. **Dùng helper function** để code gọn hơn
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Retry requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Thử lại với giá mới
       pass
   ```

4. **Kiểm tra margin trước khi giao dịch** để tránh mã 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Không đủ margin!")
   ```

### ❌ KHÔNG NÊN LÀM:

1. **Không được bỏ qua returned_code** - chỉ bắt exception là CHƯA đủ!
   ```python
   # ❌ SAI — nguy hiểm! Trông có vẻ thành công nhưng giao dịch có thể đã thất bại!
   try:
       result = await service.place_order(request)
       print(f"Lệnh: {result.order}")  # ← KHÔNG! Giá trị này có thể là 0 nếu giao dịch thất bại
       # Bỏ qua kiểm tra RetCode = lỗi xảy ra mà không được phát hiện!
   except ApiError:
       pass

   # ✅ ĐÚNG — luôn kiểm tra returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Bây giờ đã BIẾT giao dịch thành công
           print(f"Lệnh: {result.order}")
       else:
           # Giao dịch thất bại - xử lý lỗi
           print(f"Thất bại: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Xử lý lỗi API/kết nối
       print(f"API Lỗi: {e}")
   ```

2. **Không dùng magic number** - hãy dùng constant
   ```python
   # SAI:
   if retcode == 10009: ...

   # ĐÚNG:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Không thử lại với lỗi cố định** (không đủ margin, thị trường đóng cửa)
   ```python
   # Dùng is_retcode_retryable() để kiểm tra
   if is_retcode_retryable(retcode):
       # Có thể thử lại
       pass
   ```

4. **Đừng cho rằng không có exception đồng nghĩa với thành công**
   ```python
   # Cần kiểm tra cả exception VÀ RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Xử lý lỗi
       pass
   ```

---

## ℹ️ Bảng tra cứu nhanh

| Nhóm | RetCodes | Hành động |
|----------|----------|--------|
| **Thành công** | 10008, 10009, 10010 | Continue normally |
| **Requote** | 10004, 10020 | Retry ngay |
| **Tạm thời** | 10012, 10021, 10024, 10028, 10029, 10031 | Retry with delay |
| **Validation** | 10013-10016, 10022, 10030, 10035, 10038 | Sửa parameter |
| **Hạn chế** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Check trading conditions |
| **Giới hạn** | 10019, 10033, 10034, 10040 | Reduce volume/positions |
| **State** | 10023, 10025, 10036, 10039 | Kiểm tra state hiện tại |
| **Từ chối** | 10006, 10007, 10041 | Check request |
| **Kỹ thuật** | 10011 | Contact support |

---

## Tra cứu constant

Tất cả constant RetCode được định nghĩa trong `package/MetaRpcMT5/helpers/errors.py`:

```python
# Thành công codes
TRADE_RETCODE_SUCCESS = 0           # Thành công (mã chung, ít dùng — nên dùng DONE)
TRADE_RETCODE_DONE = 10009          # request hoàn tất thành công
TRADE_RETCODE_DONE_PARTIAL = 10010  # request chỉ hoàn tất một phần
TRADE_RETCODE_PLACED = 10008        # order đã được đặt (pending order đã kích hoạt)

# Code requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (giá đã thay đổi, cần retry)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Giá đã thay đổi (tương tự requote)

# Code từ chối request
TRADE_RETCODE_REJECT = 10006        # server từ chối request
TRADE_RETCODE_CANCEL = 10007        # trader đã hủy request
TRADE_RETCODE_INVALID_REQUEST = 10013       # request không hợp lệ
TRADE_RETCODE_INVALID_VOLUME = 10014        # volume trong request không hợp lệ
TRADE_RETCODE_INVALID_PRICE = 10015         # price trong request không hợp lệ
TRADE_RETCODE_INVALID_STOPS = 10016         # stops không hợp lệ (SL/TP quá gần giá)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # ngày hết hạn của order không hợp lệ
TRADE_RETCODE_INVALID_FILL = 10030          # kiểu khớp order không hợp lệ
TRADE_RETCODE_INVALID_ORDER = 10035         # loại order không đúng hoặc bị cấm
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # volume đóng không hợp lệ

# Alias để tương thích ngược
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Code giới hạn giao dịch
TRADE_RETCODE_TRADE_DISABLED = 10017    # đã tắt giao dịch
TRADE_RETCODE_MARKET_CLOSED = 10018     # thị trường đã đóng cửa
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # server đã tắt autotrading
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # terminal client đã tắt autotrading
TRADE_RETCODE_ONLY_REAL = 10032         # chỉ tài khoản live mới được phép thực hiện thao tác này
TRADE_RETCODE_LONG_ONLY = 10042         # chỉ cho phép position Long
TRADE_RETCODE_SHORT_ONLY = 10043        # chỉ cho phép position Short
TRADE_RETCODE_CLOSE_ONLY = 10044        # chỉ cho phép thao tác đóng position
TRADE_RETCODE_FIFO_CLOSE = 10045        # chỉ được đóng position theo quy tắc FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Không cho phép giữ các position ngược chiều (đã tắt hedging)

# Code giới hạn tài nguyên
TRADE_RETCODE_NO_MONEY = 10019          # Không đủ tiền (margin không đủ)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Đã đạt giới hạn số lượng lệnh chờ
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Đã đạt giới hạn tổng khối lượng lệnh và position
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Đã đạt giới hạn số position đang mở

# Code báo sự cố kỹ thuật
TRADE_RETCODE_ERROR = 10011             # Request processing error
TRADE_RETCODE_TIMEOUT = 10012           # Request canceled by timeout
TRADE_RETCODE_NO_QUOTES = 10021         # No quotes to process the request
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Too frequent requests
TRADE_RETCODE_LOCKED = 10028            # request đang bị khóa để xử lý
TRADE_RETCODE_FROZEN = 10029            # order hoặc position đang bị đóng băng
TRADE_RETCODE_NO_CONNECTION = 10031     # Không có kết nối tới máy chủ giao dịch

# Alias để tương thích ngượces
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Code quản lý state
TRADE_RETCODE_ORDER_CHANGED = 10023     # Trạng thái order thay đổi trong lúc xử lý request
TRADE_RETCODE_NO_CHANGES = 10025        # No changes in request
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position có ID được chỉ định đã đóng
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Đã có lệnh đóng cho position này
TRADE_RETCODE_REJECT_CANCEL = 10041     # Việc kích hoạt lệnh chờ bị từ chối và lệnh đã bị hủy
```


## Không xác định được kết quả giao dịch (lỗi truyền tải)

Lời gọi giao dịch — `order_send`, `order_modify`, `order_close` — có thể gặp lỗi ở tầng **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` hoặc `INTERNAL`) **sau khi request có thể đã đến terminal**. Gửi lại có thể tạo giao dịch **trùng lặp**, vì vậy SDK **không** tự retry mà sẽ raise `TradeOutcomeUnknownError`. Các lời gọi không giao dịch (chỉ đọc) vẫn được retry/reconnect tự động.

`TradeOutcomeUnknownError` vừa là `ApiError` (có `error_code` là `"TRADE_OUTCOME_UNKNOWN"`), vừa là `grpc.aio.AioRpcError`; `code()` / `details()` của lỗi này chứa trạng thái truyền tải ban đầu nên có thể bắt bằng cả `except ApiError` lẫn `except grpc.RpcError`. Attribute `operation` cho biết lời gọi nào đã thất bại.

**Không gửi lại một cách tùy tiện.** Order có thể đã được thực hiện hoặc chưa. Trước tiên hãy đối chiếu trạng thái thực tế (`order_history`, `opened_orders`), rồi chỉ gửi lại nếu đã xác nhận giao dịch chưa được thực hiện.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Lỗi truyền tải xảy ra SAU KHI request có thể đã đến terminal - KHÔNG gửi lại.
    # Đối chiếu với order_history / opened_orders trước khi thử lại.
    print(f"Không xác định được kết quả của {e.operation}: {e.code()} {e.details()}")
```
