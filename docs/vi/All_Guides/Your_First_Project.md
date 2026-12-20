# Dự án đầu tiên trong 10 phút (Python)

> **Bắt đầu thực hành nhanh** - Tạo script PyMT5 nhỏ nhưng hoàn chỉnh: kết nối, đọc báo giá, giao dịch với khối lượng theo rủi ro và in báo cáo.

---

## Bước 0: Lấy API Key

Để kết nối đến endpoint MetaRPC (`mt5.mrpc.pro:443`), hãy lấy API key:

1. Đăng ký miễn phí tại [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. Tạo API token trong dashboard tại [https://mrpc.pro/my](https://mrpc.pro/my).
3. Lưu token để dùng — truyền token qua biến môi trường `MRPC_API_KEY` (hoặc truyền nguyên giá trị `TRIAL` để thử kết nối lần đầu mà không cần key).

Đặt biến trong shell trước khi chạy script:

```bash
# Dùng trên macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Dùng trên Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

Bạn cũng cần tài khoản **demo** MT5 (login/password/server, ví dụ `MetaQuotes-Demo`) — xem [MT5 cho người mới bắt đầu](MT5_For_Beginners.md) để tạo tài khoản.

---

## Bước 1: Thiết lập dự án

SDK ba lớp (`MT5Account` → `MT5Service` → `MT5Sugar`) được phân phối cùng repository, vì vậy hãy clone repository và cài client cấp thấp:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

Tạo file `main.py` ở thư mục gốc repo. Mọi lời gọi đều bất đồng bộ nên toàn bộ script chạy bên trong `asyncio.run(...)`.

---

## Bước 2: Kết nối

PyMT5 được tổ chức thành **ba lớp** có thể kết hợp linh hoạt — `MT5Account` cấp thấp (gRPC thô), `MT5Service` cấp trung (object có kiểu dữ liệu) và `MT5Sugar` cấp cao (helper gọn một dòng). Dự án này dùng lớp **Sugar** thân thiện hơn, bao bọc hai lớp còn lại:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # Tạo client cấp thấp (session id được tạo và đính kèm tự động).
    account = MT5Account(
        user=591129415,                  # login MT5 của bạn
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # địa chỉ gateway MetaRPC
    )

    # Bọc client bằng Service + Sugar, đồng thời đặt symbol mặc định cho các helper.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # Kết nối bằng tên broker/cluster (dùng thông tin đăng nhập ở trên).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("đã kết nối chưa?", sugar.is_connected())
```

> Không muốn ghi cứng thông tin bí mật? Đọc `user` / `password` từ biến môi trường và truyền API key qua `MRPC_API_KEY` (hoặc `TRIAL` để thử nhanh mà không cần key). Xem [Bắt đầu → API Key](GETTING_STARTED.md).

---

## Bước 3: Xem dữ liệu thị trường

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  Bid {price.bid:.5f}  Ask {price.ask:.5f}  Spread {price.spread:.5f}")
```

`get_price_info()` trả về `PriceInfo` gồm `.bid`, `.ask`, `.spread` (ask − bid, tính theo đơn vị giá) và `.time`.

---

## Bước 4: Giao dịch với khối lượng theo rủi ro

Để SDK tự tính khối lượng vị thế — rủi ro bằng 1% balance với Stop Loss 20 pip và mục tiêu 40 pip:

```python
    # Tính khối lượng giao dịch: rủi ro 1% balance với Stop Loss 20 pip.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # Kiểm tra trước khi gửi yêu cầu đến broker.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"Không thể giao dịch: {reason}")

    # Lệnh BUY thị trường với SL/TP tính bằng pip.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"Đã mở #{ticket} với {lots} lot")
```

`can_open_position()` trả về tuple `(can_open, reason)`; `buy_market_with_pips()` trả về **ticket vị thế**.

---

## Bước 5: Quản lý và báo cáo

```python
    print("Vị thế đang mở:", await sugar.count_open_positions())
    print("P/L thả nổi:", await sugar.get_total_profit())

    # Dọn dẹp sau khi chạy demo — đóng tất cả vị thế đã mở.
    await sugar.close_all_positions()

    # Tóm tắt trong ngày, lấy trực tiếp từ lịch sử vị thế.
    stats = await sugar.get_daily_stats()
    print(f"Hôm nay: {stats.deals_count} giao dịch, lãi/lỗ ròng {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` trả về số vị thế đã đóng; `get_daily_stats()` trả về `DailyStats` gồm `.deals_count`, `.profit`, `.volume`, `.commission` và `.swap`.

---

## Bước 6: Chạy dự án

```bash
python main.py
```

Bạn sẽ thấy trạng thái kết nối, báo giá trực tiếp, ticket vừa mở và tóm tắt trong ngày, ví dụ:

```
đã kết nối? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
đã mở #123456789 với 0.5 lot
vị thế đang mở: 1
P/L thả nổi: -0.17
hôm nay: 1 giao dịch, lãi/lỗ ròng -0.02
```

---

## 🚀 Tiếp theo nên xem gì?

Bạn đã hoàn thành quy trình kết nối → lấy báo giá → giao dịch → báo cáo. Tiếp theo:

- Nhận giá trực tiếp qua stream → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- Xây dựng vòng lặp chiến lược → **[Tổng quan Strategies](../Strategies/Strategies.Master.Overview.md)**.
- Xem tất cả helper → **[API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 phương thức + 7 thuộc tính).
- Xem toàn bộ API terminal → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 phương thức).
