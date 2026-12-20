# MT5Service - Tổng quan API trung cấp

---

## ⚠️ Điểm cốt yếu cần hiểu

**MT5Service là middleware kiến trúc** - nằm giữa MT5Account (gRPC protobuf) và MT5Sugar (logic nghiệp vụ).

### Kiến trúc ba tầng:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ Logic nghiệp vụ, mẫu có sẵn, thao tác một dòng          │
└────────────────────┬─────────────────────────────────────┘
                     │  dùng các phương thức Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← you are here                    │
│ Giải bọc protobuf thành dataclass                        │
│ (một số phương thức bổ sung giá trị, số khác chỉ chuyển tiếp) │
└────────────────────┬─────────────────────────────────────┘
                     │  gọi các phương thức Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ Gọi gRPC trực tiếp, trả về các đối tượng protobuf Data   │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### Đánh giá giá trị thực tế

**Không phải mọi phương thức MT5Service đều mang lại giá trị như nhau:**

- ✅ **Giá trị CAO/RẤT CAO** - Giải bọc protobuf phức tạp và chuyển đổi dataclass

- ⚪ **Giá trị TRUNG BÌNH/THẤP** - Chỉ trích xuất trường protobuf đơn giản

- ⚪ **Không có giá trị bổ sung** - Chuyển tiếp trực tiếp (`return await account.method()` hoặc `yield data`)

**Điểm cần nhớ:** MT5Service chủ yếu tồn tại để đáp ứng **nhu cầu kiến trúc của MT5Sugar**. Nếu dùng trực tiếp, hãy xem xét giá trị xử lý thực tế của từng phương thức.

---

## Điều hướng nhanh - Tổng quan các mục

### [1. Thông tin tài khoản](./1.%20Account_Information.md)

**4 phương thức** - Số dư, vốn chủ sở hữu, ký quỹ và đòn bẩy tài khoản

- ✅ 1 phương thức giá trị CAO: `get_account_summary()` - tổng hợp 5 RPC call và chuyển đổi datetime

- ⚪ 3 phương thức không có giá trị bổ sung: wrapper chuyển tiếp đơn giản để đảm bảo tính nhất quán kiến trúc

### [2. Thông tin mã giao dịch](./2.%20Symbol_Information.md)

**13 phương thức** - Thuộc tính mã giao dịch, báo giá và điều kiện giao dịch

- ✅ 9 phương thức có giá trị - MT5Account trả về protobuf Data cần giải bọc (từ RẤT CAO đến THẤP)
- ⚪ 4 phương thức không có giá trị bổ sung - Chuyển tiếp trực tiếp để đảm bảo tính nhất quán kiến trúc

### [3. vị thế và lệnh](./3.%20Positions_Orders.md)

**5 phương thức** - vị thế đang mở, lệnh chờ và lịch sử

- ✅ 1 phương thức giá trị TRUNG BÌNH: `get_opened_tickets()` - chuyển protobuf repeated thành list Python

- ⚪ 1 phương thức giá trị THẤP: giải bọc đơn giản

- ⚪ 3 phương thức không có giá trị bổ sung: chuyển tiếp trực tiếp

### [4. Độ sâu thị trường](./4.%20Market_Depth.md)

**3 phương thức** - Báo giá Level II, sổ lệnh (DOM)

- ✅ 1 phương thức giá trị CAO: `get_market_depth()` - chuyển protobuf repeated thành List[BookInfo]

- ⚪ 2 phương thức giá trị TRUNG BÌNH: giải bọc bool đơn giản

### [5. Thao tác giao dịch](./5.%20Trading_Operations.md)

**6 phương thức** - Khớp lệnh và tính ký quỹ

- ✅ 1 phương thức giá trị RẤT CAO: `check_order()` - trích xuất cấu trúc protobuf lồng nhau nhiều cấp

- ✅ 2 phương thức giá trị CAO: `place_order()`, `modify_order()` - chuyển 10 trường phẳng thành dataclass

- ⚪ 3 phương thức giá trị THẤP: chỉ trích xuất một trường đơn giản

### [6. Phương thức Streaming](./6.%20Streaming_Methods.md)

**5 async generator** - Tick, giao dịch và lợi nhuận theo thời gian thực

- ✅ 1 phương thức giá trị CAO: `stream_ticks()` - chuyển đổi datetime và tạo dataclass

- ⚪ 4 phương thức không có giá trị bổ sung: chuyển tiếp trực tiếp (`yield data`)

---

## Toàn bộ 36 phương thức - Phân nhóm theo giá trị

### ✅ Các phương thức đáng dùng trực tiếp

**Giá trị RẤT CAO** (1 phương thức):

- `check_order()` - Trích xuất `mql_trade_check_result` lồng sâu thành OrderCheckResult

**Giá trị CAO** (7 phương thức):

- `get_account_summary()` - Tổng hợp 5 RPC call và chuyển đổi datetime
- `get_symbol_params_many()` - Tổng hợp 17 trường và giải bọc danh sách protobuf
- `get_symbol_tick()` - Chuyển Unix timestamp thành datetime và giải bọc 8 trường
- `get_symbol_session_quote()` - Chuyển 2 protobuf Timestamp thành datetime
- `get_symbol_session_trade()` - Chuyển 2 protobuf Timestamp thành datetime
- `place_order()` - Chuyển 10 protobuf trường phẳng thành dataclass OrderResult
- `modify_order()` - Chuyển 10 protobuf trường phẳng thành dataclass OrderResult
- `get_market_depth()` - Chuyển protobuf repeated thành dataclass List[BookInfo]
- `stream_ticks()` - Chuyển protobuf Timestamp thành datetime và tạo dataclass SymbolTick

**Giá trị TRUNG BÌNH** (3 phương thức):

- `get_symbol_margin_rate()` - Giải bọc protobuf và tạo dataclass
- `get_opened_tickets()` - Chuyển protobuf repeated thành list Python
- `subscribe_market_depth()` - Giải bọc `data.opened_successfully` từ protobuf
- `unsubscribe_market_depth()` - Giải bọc `data.closed_successfully` từ protobuf

### ⚪ Các phương thức có ít hoặc không có giá trị bổ sung

**Giá trị THẤP** (8 phương thức) - Chỉ trích xuất một trường đơn giản:

- `get_symbols_total()` - Giải bọc `data.total`
- `get_symbol_double()` - Giải bọc `data.value`
- `get_symbol_integer()` - Giải bọc `data.value`
- `get_symbol_string()` - Giải bọc `data.value`
- `get_positions_total()` - Giải bọc `data.total_positions`
- `close_order()` - Giải bọc `data.returned_code`
- `calculate_margin()` - Giải bọc `data.margin`
- `calculate_profit()` - Giải bọc `data.profit`

**Không có giá trị bổ sung** (18 phương thức) - Chuyển tiếp trực tiếp:

- `get_account_double()` - Chỉ gọi `account.account_info_double()`
- `get_account_integer()` - Chỉ gọi `account.account_info_integer()`
- `get_account_string()` - Chỉ gọi `account.account_info_string()`
- `symbol_exist()` - Chỉ gọi `account.symbol_exist()`
- `get_symbol_name()` - Chỉ gọi `account.symbol_name()`
- `symbol_select()` - Chỉ gọi `account.symbol_select()`
- `is_symbol_synchronized()` - Chỉ gọi `account.symbol_is_synchronized()`
- `get_opened_orders()` - Chỉ gọi `account.opened_orders()`
- `get_order_history()` - Chỉ gọi `account.order_history()`
- `get_positions_history()` - Chỉ gọi `account.positions_history()`
- `stream_trade_updates()` - Chỉ `yield data`
- `stream_position_profits()` - Chỉ `yield data`
- `stream_opened_tickets()` - Chỉ `yield data`
- `stream_transactions()` - Chỉ `yield data`

---

## Khi nào dùng MT5Service và khi nào dùng MT5Account

### Dùng MT5Service khi:

- ✅ Phương thức mang lại giá trị đáng kể (CAO/RẤT CAO như danh sách trên)
- ✅ Bạn cần API gọn hơn protobuf (chuyển đổi datetime, dataclass)
- ✅ Đang làm việc với MT5Sugar (yêu cầu của kiến trúc)

### Gọi trực tiếp MT5Account khi:

- Phương thức không có giá trị bổ sung hoặc có giá trị THẤP (chuyển tiếp trực tiếp hoặc giải bọc đơn giản)
- Cần toàn quyền kiểm soát cấu trúc protobuf
- Hiệu năng là yếu tố quan trọng (tránh thêm một lớp trung gian)
- Phương thức không có trong MT5Service

**Truy cập MT5Account từ MT5Service:**

```python
account = service.get_account()
# Sau đó gọi trực tiếp các phương thức cấp thấp
```

---

## Mẫu sử dụng

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Client gRPC cấp thấp
from pymt5.mt5_service import MT5Service  # Wrapper cấp trung
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Tạo MT5Account (client gRPC cấp thấp)
    account = MT5Account(
        user=12345678,  # Số đăng nhập MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # mặc định "mt5.mrpc.pro:443"
        id_=uuid4()  # UUID tùy chọn cho phiên terminal
    )

    # 2. Kết nối đến MT5 máy chủ
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # Tên máy chủ/cluster của nhà môi giới MT5
        base_chart_symbol="EURUSD",  # mã giao dịch dùng để khởi tạo biểu đồ
        timeout_seconds=120
    )

    # 3. Bọc bằng MT5Service (cấp trung)
    service = MT5Service(account)

    # 4. Dùng các phương thức có giá trị CAO
    summary = await service.get_account_summary()
    print(f"Số dư: ${summary.balance:.2f}, vốn chủ sở hữu: ${summary.equity:.2f}")

    # 5. Với phương thức không có giá trị bổ sung, cân nhắc gọi trực tiếp Tài khoản
    # Thay vì: số dư = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Gọi trực tiếp: số dư = await tài khoản.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Đóng kết nối khi hoàn tất
    await account.disconnect()

asyncio.run(main())
```

---

## Danh sách đầy đủ các phương thức

### 1. Thông tin tài khoản (4 phương thức)

**Tổng quan:** [Account_Information.md](./1.%20Account_Information.md)

| Phương thức | Giá trị | Chức năng |
|--------|-------|--------------|
| `get_account_summary()` | ✅ CAO | Tổng hợp 5 RPC call và chuyển đổi datetime |
| `get_account_double()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.account_info_string()` |

---

### 2. Thông tin mã giao dịch (13 phương thức)

**Tổng quan:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Phương thức | Giá trị | Chức năng |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ RẤT CAO | Tổng hợp 17 trường và giải bọc danh sách protobuf |
| `get_symbol_tick()` | ✅ CAO | Chuyển Unix timestamp thành datetime và giải bọc 8 trường |
| `get_symbol_session_quote()` | ✅ CAO | Chuyển 2 protobuf Timestamp thành datetime |
| `get_symbol_session_trade()` | ✅ CAO | Chuyển 2 protobuf Timestamp thành datetime |
| `get_symbol_margin_rate()` | ⚪ TRUNG BÌNH | Giải bọc protobuf và tạo dataclass |
| `get_symbols_total()` | ⚪ THẤP | Giải bọc `data.total` từ protobuf |
| `get_symbol_double()` | ⚪ THẤP | Giải bọc `data.value` từ protobuf |
| `get_symbol_integer()` | ⚪ THẤP | Giải bọc `data.value` từ protobuf |
| `get_symbol_string()` | ⚪ THẤP | Giải bọc `data.value` từ protobuf |
| `symbol_exist()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.symbol_is_synchronized()` |

---

### 3. vị thế và lệnh (5 phương thức)

**Tổng quan:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Phương thức | Giá trị | Chức năng |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ TRUNG BÌNH | Chuyển protobuf repeated thành list Python |
| `get_positions_total()` | ⚪ THẤP | Giải bọc `data.total_positions` từ protobuf |
| `get_opened_orders()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.order_history()` |
| `get_positions_history()` | ⚪ KHÔNG | Chuyển tiếp: `return await account.positions_history()` |

---

### 4. Độ sâu thị trường (3 phương thức)

**Tổng quan:** [Market_Depth.md](./4.%20Market_Depth.md)

| Phương thức | Giá trị | Chức năng |
|--------|-------|--------------|
| `get_market_depth()` | ✅ CAO | Chuyển protobuf repeated thành dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ TRUNG BÌNH | Giải bọc `data.opened_successfully` từ protobuf |
| `unsubscribe_market_depth()` | ⚪ TRUNG BÌNH | Giải bọc `data.closed_successfully` từ protobuf |

---

### 5. Thao tác giao dịch (6 phương thức)

**Tổng quan:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Phương thức | Giá trị | Chức năng |
|--------|-------|--------------|
| `check_order()` | ✅ RẤT CAO | Trích xuất `mql_trade_check_result` lồng sâu thành OrderCheckResult (8 trường) |
| `place_order()` | ✅ CAO | Chuyển 10 protobuf trường phẳng thành dataclass OrderResult |
| `modify_order()` | ✅ CAO | Chuyển 10 protobuf trường phẳng thành dataclass OrderResult |
| `close_order()` | ⚪ THẤP | Giải bọc `data.returned_code` từ protobuf thành int |
| `calculate_margin()` | ⚪ THẤP | Giải bọc `data.margin` từ protobuf thành float |
| `calculate_profit()` | ⚪ THẤP | Giải bọc `data.profit` từ protobuf thành float |

---

### 6. Phương thức Streaming (5 async generator)

**Tổng quan:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Phương thức | Giá trị | Chức năng |
|--------|-------|--------------|
| `stream_ticks()` | ✅ CAO | Chuyển protobuf Timestamp thành datetime và tạo dataclass SymbolTick (8 trường) |
| `stream_trade_updates()` | ⚪ KHÔNG | Chuyển tiếp: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ KHÔNG | Chuyển tiếp: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ KHÔNG | Chuyển tiếp: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ KHÔNG | Chuyển tiếp: `async for data in account.on_trade_transaction(): yield data` |

---

## Phương pháp nên áp dụng

### 1. Dùng các phương thức có giá trị CAO

```python
# NÊN LÀM - dùng các phương thức mang lại giá trị thực sự
summary = await service.get_account_summary()  # Tổng hợp 5 RPC call
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Tổng hợp 17 trường
result = await service.check_order(request)  # Trích xuất protobuf lồng sâu

# CÂN NHẮC - với phương thức không có giá trị bổ sung, gọi trực tiếp Tài khoản
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Thay vì: số dư = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Xác thực thao tác giao dịch

```python
# LUÔN dùng check_order() trước place_order() - phương thức này có giá trị RẤT CAO!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Thành công! lệnh: {result.order}")
```

### 3. Xử lý lỗi

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Lỗi: {e}")
```

### 4. Dùng sự kiện hủy cho stream

```python
import asyncio

cancel_event = asyncio.Event()

# Dùng stream_ticks() có giá trị CAO
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time đã là datetime!
    if should_stop:
        cancel_event.set()
```

---


**Hãy lựa chọn dựa trên giá trị xử lý thực tế, không chỉ dựa vào cấp API!**
