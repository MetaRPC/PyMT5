# Lấy giờ các phiên giao dịch của mã giao dịch

> **Yêu cầu:** lấy thời gian bắt đầu và kết thúc phiên giao dịch của mã giao dịch.

**Thông tin API:**

* **API cấp thấp:** `MT5Account.symbol_info_session_trade(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.MarketInfo`
* **Định nghĩa proto:** `SymbolInfoSessionTrade` (được định nghĩa trong `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **phương thức:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **Client cấp thấp (được tạo tự động):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy giờ bắt đầu và kết thúc phiên giao dịch của mã giao dịch vào một ngày cụ thể trong tuần.
* **Dùng để làm gì.** Biết khi nào có thể đặt lệnh và hiểu sự khác nhau giữa giờ giao dịch với giờ có báo giá.
* **Khi nào nên dùng.** Dùng để kiểm tra thời gian được phép giao dịch, xác minh thời điểm đặt lệnh và lập lịch giao dịch tự động.

---

## 🎯 Mục đích

Dùng phương thức này để truy vấn lịch phiên giao dịch:

* Lấy giờ phiên giao dịch của mã giao dịch cho từng ngày
* Kiểm tra thời điểm được phép đặt lệnh
* Đối chiếu giờ giao dịch với giờ có báo giá
* Lập lịch giao dịch tự động
* Nắm được thời gian nghỉ giữa các phiên
* Đồng bộ lịch với giờ hoạt động của thị trường

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [symbol_info_session_trade - Cách hoạt động](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## Chữ ký phương thức

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**Thông điệp request:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**Thông điệp reply:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**Giá trị trả về:** phương thức trả về đối tượng `SymbolInfoSessionTradeData` với các trường Timestamp `from` và `to`.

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

# Lấy phiên giao dịch ngày Thứ Hai
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"Giờ giao dịch: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 Lưu ý và mẹo

* **Tự động kết nối lại:** Có sẵn cơ chế bảo vệ trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Định dạng Timestamp:** Các trường `from` và `to` là đối tượng `google.protobuf.Timestamp`, có thuộc tính `seconds` và `nanos`.
* **Cách hiểu thời gian:** Thời gian được tính từ nửa đêm (00:00) của ngày đã chỉ định.
* **chỉ số phiên:** Hầu hết mã giao dịch chỉ có một phiên chính (chỉ số 0). Một số mã giao dịch có thể có nhiều phiên (nghỉ trưa, v.v.).
* **Nhiều phiên:** Nếu mã giao dịch có nhiều phiên giao dịch trong ngày, hãy dùng các giá trị `session_index` khác nhau (0, 1, 2...).
* **Múi giờ:** Thời gian theo múi giờ máy chủ của nhà môi giới, không phải UTC.
* **Không có phiên:** Nếu phiên không tồn tại, phương thức có thể trả về lỗi hoặc dấu thời gian bằng 0.
* **Phiên giao dịch và phiên báo giá:** Giờ giao dịch (khi có thể đặt lệnh) có thể khác giờ báo giá (khi giá được cập nhật). Hãy dùng cả hai phương thức để nắm được đầy đủ lịch thị trường.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy phiên giao dịch ngày Thứ Hai

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy phiên giao dịch ngày Thứ Hai
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Phiên giao dịch Thứ Hai:")
print(f"  Từ: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  Đến: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) Lấy lịch phiên giao dịch cả tuần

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

print("Các phiên giao dịch EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) So sánh phiên giao dịch với phiên báo giá

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Lấy phiên giao dịch
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# Lấy phiên báo giá
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"Các phiên XAUUSD vào Thứ Hai:")
print(f"  Giao dịch: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  Báo giá: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("Phiên giao dịch và phiên báo giá không trùng nhau!")
```

### 4) Kiểm tra hiện tại có được phép giao dịch hay không

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """Kiểm tra hiện tại có được phép giao dịch hay không"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetime dùng Monday=1, enum cũng dùng Monday=1
    if day_of_week == 7:  # Chủ nhật
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # Giờ hiện tại tính bằng giây kể từ nửa đêm
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # Kiểm tra thời điểm hiện tại có nằm trong phiên giao dịch không
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# Cách dùng
if await is_trading_allowed(account, "EURUSD"):
    print("Hiện ĐƯỢC PHÉP giao dịch")
else:
    print("Thị trường ĐÃ ĐÓNG")
```

### 5) Lấy tất cả phiên trong ngày (nhiều phiên)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """Lấy tất cả phiên giao dịch của mã giao dịch trong một ngày cụ thể"""
    sessions = []
    session_index = 0

    while session_index < 10:  # Tối đa 10 phiên
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"Tìm thấy {len(sessions)} phiên giao dịch:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  Phiên {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) Lấy phiên kèm timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"Đã lấy phiên thành công")
except Exception as e:
    print(f"Timeout hoặc lỗi: {e}")
```

---

## 📚 Xem thêm

* [symbol_info_session_quote](./symbol_info_session_quote.md) - Lấy giờ phiên báo giá
* [symbol_info_integer](./symbol_info_integer.md) - Lấy các thuộc tính integer khác của mã giao dịch
* [symbol_info_double](./symbol_info_double.md) - Lấy các thuộc tính double của mã giao dịch
