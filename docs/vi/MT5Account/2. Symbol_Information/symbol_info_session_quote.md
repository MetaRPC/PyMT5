# Lấy giờ các phiên báo giá của mã giao dịch

> **Yêu cầu:** lấy thời gian bắt đầu và kết thúc phiên báo giá của mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_session_quote(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoSessionQuote` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giờ bắt đầu và kết thúc phiên báo giá của mã giao dịch vào một ngày cụ thể trong tuần.
* **Dùng để làm gì.** Biết khi nào có thể nhận báo giá của mã giao dịch và nắm được giờ hoạt động của thị trường.
* **Khi nào nên dùng.** Dùng để kiểm tra thời điểm có báo giá, lập lịch giao dịch tự động và xác minh giờ mở cửa thị trường.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn lịch phiên báo giá:

* Lấy giờ phiên báo giá của mã giao dịch cho từng ngày
* Kiểm tra thời điểm có dữ liệu giá cập nhật
* Xác minh giờ mở cửa/đóng cửa thị trường
* Lập lịch theo dõi báo giá
* Nắm được thời gian nghỉ giữa các phiên
* Đồng bộ lịch với các phiên giao dịch

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_session_quote - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**Thông điệp request:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| --- | --- | --- |
| `symbol` | `str` (required) | Tên mã giao dịch |
| `day_of_week` | `DayOfWeek` (enum) | Ngày trong tuần (SUNDAY, MONDAY, v.v.) |
| `session_index` | `int` (required) | chỉ số của phiên (thường là 0 cho phiên chính) |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

---

## ⬆️ Đầu ra

| Trường | Kiểu | Kiểu Python | Mô tả |
| --- | --- | --- | --- |
| `from` | `Timestamp` | `Timestamp` | Thời gian bắt đầu phiên (`google.protobuf.Timestamp`) |
| `to` | `Timestamp` | `Timestamp` | Thời gian kết thúc phiên (`google.protobuf.Timestamp`) |

**Giá trị trả về:** phương thức trả về đối tượng `SymbolInfoSessionQuoteData` với các trường Timestamp `from` và `to`.

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Trong code Python, dùng trực tiếp các constant từ module market_info.

### `DayOfWeek`

Được định nghĩa trong `mt5-term-api-market-info.proto`.

| Constant | Giá trị | Mô tả |
| --- | --- | --- |
| `SUNDAY` | 0 | Chủ nhật |
| `MONDAY` | 1 | Thứ Hai |
| `TUESDAY` | 2 | Thứ Ba |
| `WEDNESDAY` | 3 | Thứ Tư |
| `THURSDAY` | 4 | Thứ Năm |
| `FRIDAY` | 5 | Thứ Sáu |
| `SATURDAY` | 6 | Thứ Bảy |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy phiên báo giá ngày Thứ Hai
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Từ: {getattr(session, 'from').seconds}s, đến: {session.to.seconds}s")
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Định dạng Timestamp:** Các trường `from` và `to` là đối tượng `google.protobuf.Timestamp`, có thuộc tính `seconds` và `nanos`.
* **Cách hiểu thời gian:** Thời gian được tính từ nửa đêm (00:00) của ngày đã chỉ định.
* **chỉ số phiên:** Hầu hết mã giao dịch chỉ có một phiên chính (chỉ số 0). Một số mã giao dịch có thể có nhiều phiên (nghỉ trưa, v.v.).
* **Nhiều phiên:** Nếu mã giao dịch có nhiều phiên báo giá trong ngày, hãy dùng các giá trị `session_index` khác nhau (0, 1, 2...).
* **Múi giờ:** Thời gian theo múi giờ máy chủ của nhà môi giới, không phải UTC.
* **Không có phiên:** Nếu phiên không tồn tại, phương thức có thể trả về lỗi hoặc dấu thời gian bằng 0.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy phiên báo giá ngày Thứ Hai

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy phiên báo giá ngày Thứ Hai
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Phiên báo giá Thứ Hai:")
print(f"  Từ: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Đến: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Lấy lịch phiên báo giá cả tuần

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "Chủ nhật",
    market_info_pb2.MONDAY: "Thứ Hai",
    market_info_pb2.TUESDAY: "Thứ Ba",
    market_info_pb2.WEDNESDAY: "Thứ Tư",
    market_info_pb2.THURSDAY: "Thứ Năm",
    market_info_pb2.FRIDAY: "Thứ Sáu",
    market_info_pb2.SATURDAY: "Thứ Bảy"
}

print("Các phiên báo giá EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} Không có phiên")
```

### 3) Chuyển dấu thời gian sang giờ dễ đọc

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """Chuyển protobuf Timestamp thành datetime.time"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# Lấy phiên
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Chuyển thành các đối tượng time
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"Phiên báo giá: {from_time} - {to_time}")
# kết quả: phiên báo giá: 00:00:00 - 23:59:59
```

### 4) Kiểm tra mã giao dịch có phiên báo giá vào ngày cụ thể hay không

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """Kiểm tra mã giao dịch có phiên báo giá vào ngày đã chỉ định hay không"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Kiểm tra thời gian phiên có hợp lệ (khác 0) không
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# Cách dùng
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSD có báo giá vào Thứ Bảy")
else:
    print("EURUSD KHÔNG có báo giá vào Thứ Bảy")
```

### 5) Lấy phiên với timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Đã lấy phiên thành công")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

### 6) Kiểm tra nhiều phiên (nghỉ trưa)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """Lấy tất cả phiên báo giá của mã giao dịch trong một ngày cụ thể"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Tối đa 10 phiên
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # Kiểm tra phiên có hợp lệ không
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# Cách dùng
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Tìm thấy {len(sessions)} phiên báo giá:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Phiên {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 Xem thêm

* [symbol_info_session_trade](./symbol_info_session_trade.md) - Lấy giờ phiên giao dịch
* [symbol_info_integer](./symbol_info_integer.md) - Lấy các thuộc tính integer khác của mã giao dịch
* [symbol_info_double](./symbol_info_double.md) - Lấy các thuộc tính double của mã giao dịch
