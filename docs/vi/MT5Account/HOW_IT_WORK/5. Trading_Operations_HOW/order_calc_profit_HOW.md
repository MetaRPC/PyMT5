## order_calc_profit — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức cấp thấp `order_calc_profit()` để **tính lãi hoặc lỗ tiềm năng trước khi thực hiện giao dịch**.

Lưu ý: ví dụ này **không thực hiện thao tác giao dịch nào**. Phương thức chỉ dùng để tính toán, như một công cụ tính chứ không phải để thực hiện giao dịch.

Mục tiêu chính của ví dụ:

> tính tỷ lệ rủi ro/lợi nhuận để đánh giá giao dịch có đáng thực hiện hay không trước khi mở vị thế.

---

## Chữ ký phương thức

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Điểm chính:

* phương thức bất đồng bộ
* không mở giao dịch
* không giữ trước tiền
* không thay đổi trạng thái tài khoản
* chỉ trả về giá trị lãi/lỗ đã tính

---

## 🧩 Ví dụ mã — Tính tỷ lệ rủi ro/lợi nhuận

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL 50 pip
        take_profit = 1.10100  # TP 100 pip

        # Tính khoản lỗ tiềm năng (khi chạm SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Tính lợi nhuận tiềm năng (khi chạm TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  Giá vào lệnh: {entry}")
        print(f"  SL: {stop_loss} (Rủi ro: ${risk:.2f})")
        print(f"  TP: {take_profit} (Lợi nhuận: ${reward:.2f})")
        print(f"  Tỷ lệ R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Kết nối và thiết lập

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

Ở bước này:

* tạo instance MT5Account với thông tin xác thực kết nối
* thiết lập kết nối tới terminal MetaTrader 5 qua gRPC
* chỉ định mã giao dịch biểu đồ cơ sở để khởi tạo

Đây là quy trình kết nối tiêu chuẩn cần thực hiện trước mọi thao tác.

---

### 2️⃣ Xác định tham số giao dịch

```python
entry = 1.10000
stop_loss = 1.09950  # 50 pips SL
take_profit = 1.10100  # 100 pips TP
```

Ở đây:

* xác định giá vào lệnh (giá mở dự kiến)
* đặt SL thấp hơn giá vào lệnh 50 pip
* đặt TP cao hơn giá vào lệnh 100 pip

Đây là các **giá trị giả định** dùng để lập kế hoạch. Giao dịch chưa được mở.

---

### 3️⃣ Tính khoản lỗ tiềm năng (rủi ro)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Điều cần hiểu rõ:

* giao dịch **không được mở**
* tính toán kết quả giả định nếu giá chạm SL
* `open_price=entry` và `close_price=stop_loss` mô phỏng kịch bản xấu nhất
* dùng `abs()` vì khoản lỗ được trả về dưới dạng số âm

Request mô tả một thao tác *dự kiến*, không phải giao dịch thật.

---

### 4️⃣ Tính lợi nhuận tiềm năng (phần thưởng)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

Ở bước này:

* máy chủ tính lợi nhuận giả định nếu giá chạm TP
* dùng cùng tham số giao dịch (mã giao dịch, khối lượng, loại lệnh)
* chỉ `close_price` thay đổi — lần này là mức TP
* kết quả là số dương biểu thị lợi nhuận tiềm năng

Trạng thái tài khoản không thay đổi trong quá trình này.

---

### 5️⃣ Tính tỷ lệ rủi ro/lợi nhuận

```python
rr_ratio = reward / risk
```

Ở đây, mã ứng dụng:

* chia lợi nhuận tiềm năng cho mức rủi ro tiềm năng
* tính tỷ lệ rủi ro/lợi nhuận
* ví dụ: nếu lợi nhuận là $100 và rủi ro là $50 thì R:R = 2.0 (hay 1:2)

API không tham gia vào bước này — đây hoàn toàn là Logic nghiệp vụ.

---

### 6️⃣ Hiển thị kết quả

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  Giá vào lệnh: {entry}")
print(f"  SL: {stop_loss} (Rủi ro: ${risk:.2f})")
print(f"  TP: {take_profit} (Lợi nhuận: ${reward:.2f})")
print(f"  Tỷ lệ R:R: 1:{rr_ratio:.2f}")
```

Ví dụ kết quả:

```
[RISK/REWARD ANALYSIS]
  Giá vào lệnh: 1.1
  SL: 1.0995 (Rủi ro: $50.00)
  TP: 1.101 (Lợi nhuận: $100.00)
  Tỷ lệ R:R: 1:2.00
```

Kết quả cho trader thấy rằng mỗi $1 chịu rủi ro có thể đem lại $2 lợi nhuận — tỷ lệ rủi ro/lợi nhuận thuận lợi 1:2.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_calc_profit()`**:

* tính lợi nhuận ở phía máy chủ
* tính đến thuộc tính mã giao dịch, lot size và biến động giá
* không mở giao dịch
* không ảnh hưởng đến tài khoản

**User code**:

* xác định mức giá vào lệnh, SL và TP
* thực hiện hai phép tính (rủi ro và lợi nhuận)
* diễn giải kết quả
* đưa ra quyết định giao dịch dựa trên tỷ lệ R:R

---

## Tóm tắt

Ví dụ này minh họa quy trình giao dịch chuyên nghiệp:

> **lập kế hoạch giao dịch → tính rủi ro → tính lợi nhuận → đánh giá tỷ lệ → đưa ra quyết định**

Phương thức `order_calc_profit()` được thiết kế cho giai đoạn lập kế hoạch và nên được dùng **trước khi mở giao dịch**, không phải sau đó.

Phương thức giúp đưa ra quyết định dựa trên thông tin mà không làm rủi ro trạng thái tài khoản.

**Các trường hợp sử dụng phổ biến:**

* Tính tỷ lệ rủi ro/lợi nhuận trước khi vào lệnh
* Xác định setup giao dịch có đáp ứng quy tắc của bạn hay không (ví dụ: R:R tối thiểu 1:2)
* Tính giá trị pip với các lot size khác nhau
* So sánh khả năng sinh lời giữa các mã giao dịch
* Lập kế hoạch thoát lệnh dựa trên mức lãi/lỗ dự kiến
