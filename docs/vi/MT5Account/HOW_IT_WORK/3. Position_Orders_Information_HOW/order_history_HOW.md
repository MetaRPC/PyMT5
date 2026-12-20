## order_history — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `order_history()` để lấy **dữ liệu giao dịch lịch sử trong khoảng thời gian đã chọn** và thực hiện **phân tích giao dịch tùy chỉnh** ở phía client.

Trong trường hợp này, phương thức cung cấp dữ liệu thô để tính:

* số giao dịch thắng
* số giao dịch thua
* tỷ lệ thắng
* tổng lãi và lỗ

Toàn bộ logic phân tích được triển khai trong mã ứng dụng.

---

## Chữ ký phương thức

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `from_dt` / `to_dt` xác định khoảng thời gian cần lấy lịch sử
* `items_per_page=0` tắt phân trang và trả về toàn bộ dữ liệu trong một lần
* Phương thức trả về bản ghi lịch sử mà không phân tích

---

## 🧩 Ví dụ mã — Phân tích giao dịch thắng và thua

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Phân tích giao dịch thắng và thua"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("Thống kê giao dịch:")
    print(f"  Tổng số giao dịch: {total_trades}")
    print(f"  Giao dịch thắng: {wins} ({win_rate:.1f}%)")
    print(f"  Giao dịch thua: {losses}")
    print(f"  Lợi nhuận từ giao dịch thắng: ${total_win_profit:.2f}")
    print(f"  Lỗ từ giao dịch thua: ${total_loss_profit:.2f}")
    print(f"  Lợi nhuận ròng: ${result['net_profit']:+.2f}")

    return result
```

Ví dụ này minh họa quy trình phân tích hoàn chỉnh ở phía ứng dụng, dựa trên dữ liệu lịch sử thô.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Gọi phương thức order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

Ở bước này:

* một request bất đồng bộ được gửi
* máy chủ trả về mọi bản ghi lịch sử trong khoảng thời gian đã chọn
* không lọc, tổng hợp hoặc phân loại dữ liệu

Kết quả là **dữ liệu giao dịch lịch sử thô**.

---

### 2️⃣ Khởi tạo bộ đếm và biến tích lũy

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Các biến này thuộc logic của ứng dụng:

* API không theo dõi thống kê thắng/thua
* tất cả bộ đếm được khởi tạo thủ công

---

### 3️⃣ Duyệt bản ghi lịch sử

```python
for item in data.history_data:
```

`history_data` là danh sách các bản ghi lịch sử.

Mỗi bản ghi có thể đại diện cho các đối tượng khác nhau (lệnh, giao dịch, v.v.), vì vậy mã ứng dụng cần xác định dữ liệu nào sẽ được xử lý.

---

### 4️⃣ Chỉ lọc các giao dịch đã khớp

```python
if item.history_deal:
```

Trong ví dụ này:

* chỉ phân tích các giao dịch đã khớp
* bỏ qua bản ghi không có giao dịch

Quy tắc lọc này hoàn toàn do ứng dụng xác định.

---

### 5️⃣ Phân loại giao dịch theo lợi nhuận

```python
profit = item.history_deal.profit
```

Sau đó, giá trị lợi nhuận được phân loại:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API không định nghĩa thế nào là giao dịch thắng hay thua.

---

### 6️⃣ Tính thống kê cuối cùng

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Mọi phép tính thống kê, bao gồm xử lý trường hợp đặc biệt, đều được thực hiện trong mã ứng dụng.

---

### 7️⃣ Tạo object kết quả

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Kết quả phân tích cuối cùng được tạo hoàn toàn ở phía client.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_history()`**:

* lấy bản ghi giao dịch lịch sử
* lọc theo khoảng thời gian
* hỗ trợ sắp xếp và phân trang
* không phân tích hoặc tổng hợp dữ liệu

**User code**:

* chọn bản ghi cần xử lý
* xác định logic thắng/thua
* tính toán thống kê
* tạo kết quả phân tích

---

## Tóm tắt

Ví dụ này minh họa quy trình tiêu chuẩn khi làm việc với dữ liệu lịch sử:

> **lấy dữ liệu lịch sử thô → lọc bản ghi → phân tích kết quả → lập thống kê**

Phương thức `order_history()` cung cấp quyền truy cập dữ liệu lịch sử; toàn bộ logic phân tích và ra quyết định do ứng dụng đảm nhiệm.
