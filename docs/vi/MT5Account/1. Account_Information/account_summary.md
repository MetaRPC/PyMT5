# Lấy toàn bộ thông tin tóm tắt tài khoản

> **Yêu cầu:** lấy đầy đủ trạng thái tài khoản cùng **tất cả thông tin thiết yếu** chỉ bằng một lần gọi (số dư, vốn chủ sở hữu, đòn bẩy, tiền tệ, giờ máy chủ, v.v.).

**Thông tin API:**

* **API cấp thấp:** `MT5Account.account_summary(...)` (được định nghĩa trong `package/MetaRpcMT5/mt5_account.py`)
* **Dịch vụ gRPC:** `mt5_term_api.AccountHelper`
* **Định nghĩa proto:** `AccountSummary` (được định nghĩa trong `mt5-term-api-account-helper.proto`)

### RPC

* **Dịch vụ:** `mt5_term_api.AccountHelper`
* **Phương thức:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Client cấp thấp (được tạo tự động):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Tóm tắt

* **Đây là gì.** Lấy toàn bộ trạng thái tài khoản cùng các thuộc tính thiết yếu chỉ bằng một lần gọi.
* **Dùng để làm gì.** Đây là cách hiệu quả nhất để lấy nhiều thuộc tính tài khoản (số dư, vốn chủ sở hữu, đòn bẩy, v.v.).
* **Khi nào nên dùng.** Dùng phương thức này để lấy thông tin tài khoản tổng quát. Chỉ dùng các phương thức `account_info_*` khi cần một thuộc tính cụ thể.

---

## 🎯 Mục đích

Dùng phương thức này để lấy thông tin tài khoản toàn diện:

* phương thức **ĐƯỢC KHUYẾN NGHỊ** để lấy thông tin tổng quan tài khoản
* Lấy số dư, vốn chủ sở hữu và khoản tín dụng chỉ trong một lần gọi
* Kiểm tra mã đăng nhập, tên, máy chủ và công ty của tài khoản
* Lấy đòn bẩy và chế độ giao dịch (demo/real)
* Lấy tiền tệ của tài khoản
* Lấy giờ máy chủ kèm độ lệch UTC
* Hiệu quả hơn — chỉ cần một lượt gọi thay vì nhiều lần

---

## 📚 Hướng dẫn

Để xem giải thích chi tiết từng dòng cùng các ví dụ, hãy xem:
**-> [account_summary - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Chữ ký phương thức

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Thông điệp request:**

```protobuf
message AccountSummaryRequest {
  // Để trống - không cần tham số
}
```

**Thông điệp reply:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Đầu vào

| Tham số | Kiểu | Mô tả |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline` | `datetime` (optional) | Thời hạn của lệnh gọi gRPC (datetime theo UTC) |
| `cancellation_event` | `asyncio.Event` (optional) | Event dùng để hủy thao tác |

**Không cần property_id** — phương thức này trả về tất cả thuộc tính hiện có.

**Các cách thiết lập deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Có deadline (được khuyến nghị)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Dùng cancellation event
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Không đặt deadline (dùng timeout mặc định nếu đã cấu hình)
summary = await account.account_summary()
```

---

## ⬆️ Đầu ra - `AccountSummaryData`

| Trường | Kiểu | Kiểu Python | Mô tả |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login` | `int64` | `int` | Số tài khoản |
| `account_balance` | `double` | `float` | Số dư tài khoản theo đồng tiền nạp |
| `account_equity` | `double` | `float` | vốn chủ sở hữu tài khoản (số dư + lãi/lỗ thả nổi) |
| `account_user_name` | `string` | `str` | Tên chủ tài khoản |
| `account_leverage` | `int64` | `int` | đòn bẩy tài khoản (ví dụ: 100 tương ứng 1:100) |
| `account_trade_mode` | `MrpcEnumAccountTradeMode` | `int` | Chế độ giao dịch: 0=DEMO, 1=CONTEST, 2=REAL |
| `account_company_name` | `string` | `str` | Tên nhà môi giới/công ty |
| `account_currency` | `string` | `str` | Tiền tệ tài khoản (USD, EUR, v.v.) |
| `server_time` | `google.protobuf.Timestamp` | `Timestamp` | Giờ hiện tại của máy chủ |
| `utc_timezone_server_time_shift_minutes` | `int64` | `int` | Độ lệch múi giờ máy chủ so với UTC (tính bằng phút) |
| `account_credit` | `double` | `float` | khoản tín dụng tài khoản theo đồng tiền nạp |
| `account_margin` | `double` | `float` | ký quỹ đang sử dụng (đồng tiền nạp) |
| `server_utc_offset_seconds` | `int32` | `int` | Độ lệch múi giờ máy chủ so với UTC (tính bằng giây) |
| `server_time_utc` | `google.protobuf.Timestamp` | `Timestamp` | Giờ hiện tại của máy chủ theo UTC |
| `account_margin_free` | `double` | `float` | ký quỹ khả dụng khả dụng (đồng tiền nạp) |
| `account_margin_level` | `double` | `float` | mức ký quỹ tính theo phần trăm |
| `account_margin_mode` | `MrpcEnumAccountMarginMode` | `int` | Chế độ tính ký quỹ |
| `account_trade_allowed` | `bool` | `bool` | Tài khoản có được phép giao dịch hay không |
| `account_trade_expert` | `bool` | `bool` | Expert Advisor có được phép giao dịch hay không |
| `terminal_connected` | `bool` | `bool` | Terminal có kết nối với máy chủ hay không |
| `terminal_trade_allowed` | `bool` | `bool` | Terminal có cho phép giao dịch hay không |

**Giá trị trả về:** phương thức trả về đối tượng `AccountSummaryData`; có thể truy cập tất cả field thông qua attribute.

---

## 🧱 Các enum liên quan (từ proto)

> **Lưu ý:** Bảng dùng tên constant rút gọn để dễ đọc.
> Trong code Python, hãy dùng đường dẫn enum đầy đủ từ module account_helper.

### `MrpcEnumAccountTradeMode`

Được định nghĩa trong `mt5-term-api-account-helper.proto`.

| Constant | Giá trị | Mô tả |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Tài khoản demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Tài khoản contest |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Tài khoản thật |

**Dùng trong Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Truy cập các constant
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Kiểm tra chế độ tài khoản
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Tài khoản thật - hãy cẩn thận!")
```

---

## 🧩 Lưu ý và mẹo

* **phương thức ĐƯỢC KHUYẾN NGHỊ:** Đây là cách hiệu quả nhất để lấy thông tin tài khoản — hãy dùng thay cho nhiều lần gọi `account_info_*`.
* **Tự động kết nối lại:** Tất cả phương thức của `MT5Account` đều có cơ chế bảo vệ tích hợp trước các lỗi gRPC tạm thời và tự động kết nối lại thông qua `execute_with_reconnect`.
* **Timeout mặc định:** Nếu `deadline` là `None`, phương thức sẽ chờ vô thời hạn (hoặc đến khi máy chủ timeout).
* **Cần kết nối trước:** Phải gọi `connect_by_host_port()` hoặc `connect_by_server_name()` trước khi dùng phương thức này.
* **Có sẵn thông tin ký quỹ:** phương thức này đã trả về `account_margin`, `account_margin_free` và `account_margin_level` (cùng với `account_margin_mode`) — không cần gọi riêng `account_info_double()` để lấy các giá trị này.
* **Giờ máy chủ:** Field `server_time` là protobuf Timestamp — chuyển đổi bằng `.ToDatetime()` hoặc `.seconds`.

---

## 🔗 Ví dụ sử dụng

### 1) Lấy toàn bộ thông tin tóm tắt tài khoản

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # Tạo đối tượng account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Kết nối trước
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Đặt deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Lấy thông tin tóm tắt
        summary = await account.account_summary(deadline=deadline)

        # Truy cập các field
        print(f"Thông tin tóm tắt tài khoản:")
        print(f"  Mã tài khoản: {summary.account_login}")
        print(f"  Tên: {summary.account_user_name}")
        print(f"  Số dư: ${summary.account_balance:.2f}")
        print(f"  Vốn chủ sở hữu: ${summary.account_equity:.2f}")
        print(f"  Khoản tín dụng: ${summary.account_credit:.2f}")
        print(f"  Tiền tệ: {summary.account_currency}")
        print(f"  Đòn bẩy: 1:{summary.account_leverage}")
        print(f"  Nhà môi giới: {summary.account_company_name}")

        # Chế độ giao dịch
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Chế độ: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) In thông tin tài khoản theo định dạng

```python
async def print_account_info(account: MT5Account):
    """In thông tin tài khoản theo định dạng dễ đọc"""
    summary = await account.account_summary()

    # Xác định loại tài khoản
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Tính P/L thả nổi
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"THÔNG TIN TÀI KHOẢN")
    print(f"{'='*60}")
    print(f"Tài khoản:   #{summary.account_login} ({summary.account_user_name})")
    print(f"Loại:        {mode}")
    print(f"Nhà môi giới:      {summary.account_company_name}")
    print(f"Tiền tệ:     {summary.account_currency}")
    print(f"Đòn bẩy:    1:{summary.account_leverage}")
    print(f"")
    print(f"Số dư:       ${summary.account_balance:,.2f}")
    print(f"Khoản tín dụng:      ${summary.account_credit:,.2f}")
    print(f"Vốn chủ sở hữu:      ${summary.account_equity:,.2f}")
    print(f"Thả nổi:     ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Cách dùng:
await print_account_info(account)
```

### 3) Kiểm tra tình trạng tài khoản

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Kiểm tra toàn diện tình trạng tài khoản.

    Returns:
        Dictionary chứa các chỉ số và trạng thái tài khoản
    """
    summary = await account.account_summary()

    # Tính các chỉ số
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Xác định trạng thái tài khoản
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Đánh giá tình trạng
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Tình trạng tài khoản: {status}")
    print(f"  Số dư: ${balance:,.2f}")
    print(f"  Vốn chủ sở hữu: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Cách dùng:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Tài khoản cần được kiểm tra!")
```

### 4) Lấy giờ máy chủ

```python
async def get_server_time(account: MT5Account):
    """Lấy giờ máy chủ và thông tin múi giờ"""
    summary = await account.account_summary()

    # Giờ hiện tại của máy chủ theo UTC (rõ ràng và có thông tin múi giờ)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Độ lệch múi giờ máy chủ so với UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Giờ địa phương của máy chủ = giờ UTC của máy chủ + độ lệch
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Giờ máy chủ (UTC): {server_utc}")
    print(f"Độ lệch UTC: {tz_offset_hours:+.1f} giờ")
    print(f"Giờ địa phương của máy chủ: {server_local}")

    return server_utc

# Cách dùng:
server_time = await get_server_time(account)
```

### 5) Xác minh tài khoản trước khi giao dịch

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Xác minh tài khoản đã sẵn sàng giao dịch.

    Returns:
        True nếu tài khoản vượt qua tất cả bước kiểm tra
    """
    summary = await account.account_summary()

    # Kiểm tra 1: Số dư tối thiểu
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Số dư quá thấp: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Kiểm tra 2: vốn chủ sở hữu > số dư (không bị lỗ nặng)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Lỗ nặng: ${pnl:.2f}")
        return False

    # Kiểm tra 3: đòn bẩy hợp lý
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Đòn bẩy bất thường: 1:{summary.account_leverage}")

    # Kiểm tra 4: Tiền tệ được hỗ trợ
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Không hỗ trợ tiền tệ: {summary.account_currency}")

    print(f"[OK] Tài khoản đã vượt qua bước xác minh:")
    print(f"   Số dư: ${summary.account_balance:.2f}")
    print(f"   Vốn chủ sở hữu: ${summary.account_equity:.2f}")
    print(f"   Đòn bẩy: 1:{summary.account_leverage}")

    return True

# Cách dùng:
if await validate_for_trading(account):
    # Bắt đầu giao dịch
    pass
else:
    print("Không thể giao dịch trên tài khoản này")
```

### 6) Ghi log lúc bắt đầu phiên

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Ghi log thời điểm bắt đầu phiên cùng đầy đủ thông tin tài khoản"""
    summary = await account.account_summary()

    # Cấu hình ghi log
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Lấy tên chế độ
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Ghi log thông tin phiên
    logging.info("=" * 60)
    logging.info("PHIÊN GIAO DỊCH ĐÃ BẮT ĐẦU")
    logging.info(f"Tài khoản: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Chế độ: {mode}")
    logging.info(f"Số dư: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Leverage: 1:{summary.account_leverage}")

    # Giờ máy chủ
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Giờ server: {server_time}")
    logging.info("=" * 60)

# Cách dùng:
await log_session_start(account)
```

### 7) Theo dõi vốn chủ sở hữu tài khoản

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Theo dõi các thay đổi của equity tài khoản.

    Args:
        account: Đối tượng MT5Account
        interval: Khoảng thời gian cập nhật tính bằng giây
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Tính mức thay đổi
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Thả nổi: ${floating:+,.2f} | "
                      f"Thay đổi: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Thả nổi: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Lỗi: {e}")

        await asyncio.sleep(interval)

# Cách dùng:
# await monitor_equity(account, interval=10.0)  # Cập nhật sau mỗi 10 giây
```

### 8) So sánh nhiều tài khoản

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Lấy thông tin tóm tắt của nhiều tài khoản.

    Args:
        accounts: Danh sách các đối tượng MT5Account

    Returns:
        Danh sách các đối tượng AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # In bảng so sánh
    print("\nSo sánh tài khoản:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Cách dùng:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Các mẫu thường dùng

### Kiểm tra khởi tạo tài khoản

```python
async def initialize_account(account: MT5Account):
    """Khởi tạo và xác minh kết nối tài khoản"""
    # Kết nối
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Lấy thông tin tóm tắt để xác minh kết nối
    summary = await account.account_summary()

    print(f"[OK] Đã kết nối tới tài khoản #{summary.account_login}")
    print(f"   Số dư: ${summary.account_balance:.2f} {summary.account_currency}")

    # Trả về thông tin tóm tắt để tiếp tục sử dụng
    return summary
```

### Đánh giá rủi ro

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Đánh giá mức độ rủi ro giao dịch"""
    summary = await account.account_summary()

    # Tính các yếu tố rủi ro
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Điểm rủi ro
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Kiểm tra mức lỗ hiện tại
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Đánh giá rủi ro: {risk}")
    print(f"  Đòn bẩy: 1:{leverage}")
    print(f"  Số dư: ${balance:.2f}")
    print(f"  Vốn chủ sở hữu: ${equity:.2f}")

    return risk
```

---

## 📚 Xem thêm

* [account_info_double](./account_info_double.md) - Lấy các thuộc tính tài khoản kiểu double cụ thể (ký quỹ, v.v.)
* [account_info_integer](./account_info_integer.md) - Lấy các thuộc tính tài khoản kiểu integer cụ thể
* [account_info_string](./account_info_string.md) - Lấy các thuộc tính tài khoản kiểu string cụ thể
