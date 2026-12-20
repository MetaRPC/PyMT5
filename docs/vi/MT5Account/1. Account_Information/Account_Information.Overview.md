# MT5Account - Thông tin tài khoản - Tổng quan

> Số dư, vốn chủ sở hữu, ký quỹ, đòn bẩy, tiền tệ và các thuộc tính tài khoản khác. Dùng trang này để chọn API phù hợp khi truy cập trạng thái tài khoản.

## 📁 Nội dung trong nhóm này

* **[account_summary](./account_summary.md)** - lấy **toàn bộ thông tin tài khoản** trong một lần (số dư, vốn chủ sở hữu, đòn bẩy, khoản tín dụng, giờ máy chủ, v.v.). **ĐƯỢC KHUYẾN NGHỊ**
* **[account_info_double](./account_info_double.md)** - lấy **một giá trị double** của tài khoản (số dư, vốn chủ sở hữu, ký quỹ, lợi nhuận, khoản tín dụng, mức ký quỹ, v.v.).
* **[account_info_integer](./account_info_integer.md)** - lấy **một giá trị integer** của tài khoản (mã đăng nhập, đòn bẩy, chế độ giao dịch, giới hạn số lệnh, quyền giao dịch, v.v.).
* **[account_info_string](./account_info_string.md)** - lấy **một giá trị string** của tài khoản (tên, máy chủ, tiền tệ, công ty).

---

## 📚 Hướng dẫn từng bước

Bạn muốn xem giải thích chi tiết và phân tích code theo từng dòng? Hãy tham khảo các hướng dẫn sau:

* **[account_summary - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Cách hoạt động](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 Giải thích đơn giản

* **account_summary** - giải pháp **tất cả trong một** để lấy bản tổng quan đầy đủ tài khoản (số dư, vốn chủ sở hữu, đòn bẩy, tiền tệ, v.v.).
* **account_info_double** - lấy **một thuộc tính dạng số** khi chỉ cần số dư hoặc ký quỹ.
* **account_info_integer** - lấy **một thuộc tính integer** như số mã đăng nhập hoặc đòn bẩy.
* **account_info_string** - lấy **một thuộc tính dạng văn bản** như tên tài khoản hoặc tiền tệ.

> Quy tắc nhanh: cần **bản tổng quan đầy đủ** thì dùng `account_summary()`; cần **một giá trị cụ thể** thì dùng `account_info_*` (double/integer/string).

---

## Chọn nhanh

| Nếu bạn cần | Dùng | Giá trị trả về | Tham số chính |
| --- | --- | --- | --- |
| Ảnh chụp đầy đủ tài khoản (tất cả giá trị) | `account_summary` | AccountSummaryData | *(không có)* |
| Một giá trị dạng số (số dư, vốn chủ sở hữu, ký quỹ, v.v.) | `account_info_double` | Một `float` | Enum thuộc tính (số dư, vốn chủ sở hữu, v.v.) |
| Một giá trị integer (mã đăng nhập, đòn bẩy, v.v.) | `account_info_integer` | Một `int` | Enum thuộc tính (mã đăng nhập, đòn bẩy, v.v.) |
| Một giá trị văn bản (tên, tiền tệ, máy chủ, v.v.) | `account_info_string` | Một `str` | Enum thuộc tính (NAME, CURRENCY, v.v.) |

---

## ℹ️ Tham chiếu và lưu ý

* **mức ký quỹ** - dùng `account_info_double(ACCOUNT_MARGIN_LEVEL)` để lấy giá trị theo phần trăm.
* **ký quỹ khả dụng** - dùng `account_info_double(ACCOUNT_MARGIN_FREE)` để lấy ký quỹ khả dụng.
* **account_summary** gồm thông tin cơ bản (số dư, vốn chủ sở hữu, đòn bẩy); để lấy ký quỹ, hãy dùng `account_info_double`.
* Các phương thức **account_info_*** nhẹ hơn khi bạn chỉ cần một thuộc tính.
* **Tiền tệ** ảnh hưởng đến cách tính lợi nhuận — luôn kiểm tra tiền tệ của tài khoản.
* **đòn bẩy** quyết định yêu cầu ký quỹ — đòn bẩy càng cao thì ký quỹ cần thiết càng thấp.
* **Deadline/timeout** - nhớ đặt deadline phù hợp cho các lệnh gọi async.

---

## 🟢 Ví dụ tối giản

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Lấy bản tổng quan đầy đủ tài khoản
summary = await account.account_summary()

print(f"Số dư: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Leverage: 1:{summary.account_leverage}")
```

```python
# Lấy một thuộc tính - số dư tài khoản
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Số dư: ${balance:.2f}")
```

```python
# Lấy đòn bẩy tài khoản
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Đòn bẩy: 1:{leverage}")
```

```python
# Lấy tiền tệ của tài khoản
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Tiền tệ: {currency}")
```

```python
# Kiểm tra tình trạng tài khoản
summary = await account.account_summary()

# Lấy mức ký quỹ (account_summary không có ký quỹ, cần gọi riêng)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Mức ký quỹ ở mức nguy hiểm!")
elif margin_level < 200:
    print("[WARNING] Mức ký quỹ thấp")
else:
    print("[OK] Mức ký quỹ an toàn")
```

```python
# Xác minh tài khoản trước khi giao dịch
summary = await account.account_summary()

# Kiểm tra có được phép giao dịch không
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Tài khoản này đã tắt giao dịch")

# Kiểm tra số dư tối thiểu
if summary.account_balance < 100:
    raise ValueError(f"Số dư quá thấp: ${summary.account_balance:.2f}")

print(f"[OK] Tài khoản sẵn sàng giao dịch")
print(f"   Số dư: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Đòn bẩy: 1:{summary.account_leverage}")
```

```python
# Theo dõi vốn chủ sở hữu tài khoản theo thời gian thực
async def monitor_equity(interval: float = 5.0):
    """Theo dõi equity sau mỗi N giây"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"P/L thả nổi: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Lấy toàn bộ thông tin tài khoản để ghi log
async def log_account_details():
    """Ghi log thông tin tài khoản toàn diện"""
    summary = await account.account_summary()

    # Lấy thêm thông tin ký quỹ
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"CHI TIẾT TÀI KHOẢN")
    print(f"{'='*60}")
    print(f"Mã tài khoản:          #{summary.account_login}")
    print(f"Tên:            {summary.account_user_name}")
    print(f"Nhà môi giới:         {summary.account_company_name}")
    print(f"Chế độ:         {mode}")
    print(f"Tiền tệ:        {summary.account_currency}")
    print(f"Đòn bẩy:       1:{summary.account_leverage}")
    print(f"")
    print(f"Số dư:          ${summary.account_balance:,.2f}")
    print(f"Vốn chủ sở hữu:         ${summary.account_equity:,.2f}")
    print(f"Khoản tín dụng:         ${summary.account_credit:,.2f}")
    print(f"Ký quỹ khả dụng:    ${free_margin:,.2f}")
    print(f"Mức ký quỹ:   {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Xem thêm

* **Thông tin mã giao dịch:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - lấy dữ liệu mã giao dịch/market
* **Positions và order:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - quản lý vị thế và order
* **Giao dịch:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - đặt và quản lý giao dịch
