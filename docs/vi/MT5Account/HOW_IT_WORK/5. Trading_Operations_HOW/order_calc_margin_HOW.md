## order_calc_margin — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức cấp thấp `order_calc_margin()` để **ước tính khối lượng vị thế phù hợp với mức rủi ro đã chọn**.

Lưu ý: ví dụ này **không thực hiện thao tác giao dịch nào**. Phương thức chỉ dùng để tính toán, như một công cụ tính chứ không phải để thực hiện giao dịch.

Mục tiêu chính của ví dụ:

> xác định có thể mở vị thế với khối lượng bao nhiêu mà không vượt quá mức rủi ro quy định cho tài khoản.

---

## Chữ ký phương thức

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Điểm chính:

* phương thức bất đồng bộ
* không mở giao dịch
* không giữ trước tiền
* không thay đổi trạng thái tài khoản
* chỉ trả về giá trị ký quỹ đã tính

---

## 🧩 Ví dụ mã — Tính khối lượng vị thế theo rủi ro

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Tính khối lượng vị thế dựa trên tỷ lệ rủi ro"""

    # Lấy thông tin tổng quan tài khoản
    summary = await account.account_summary()

    # Mức rủi ro tối đa chấp nhận được tính bằng tiền
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Tính khối lượng vị thế theo rủi ro cho {symbol}:")
    print(f"  Số dư tài khoản: ${summary.account_balance:,.2f}")
    print(f"  Mức rủi ro: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Kiểm tra một số mức khối lượng có thể dùng
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Khối lượng':<10} {'Ký quỹ':<15} {'% số dư':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # giá dùng để tính toán
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy số dư tài khoản

```python
summary = await account.account_summary()
```

Ở bước này:

* lấy số dư hiện tại của tài khoản
* dùng giá trị này làm cơ sở tính rủi ro

Đây là dữ liệu đầu vào, không phải thao tác giao dịch.

---

### 2️⃣ Chuyển tỷ lệ rủi ro thành số tiền

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Ví dụ:

* số dư = $10.000
* mức rủi ro = 2%
* số tiền rủi ro chấp nhận được = $200

Đây là **Logic nghiệp vụ hoàn toàn thuộc ứng dụng**, không phải chức năng của API.

---

### 3️⃣ Tạo giao dịch giả định

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Điều cần hiểu rõ:

* giao dịch **không được mở**
* các tham số chỉ dùng để tính toán
* `open_price` có thể là giá trị giả định

Request mô tả một thao tác *dự kiến*, không phải giao dịch thật.

---

### 4️⃣ Tính ký quỹ cần thiết

```python
result = await account.order_calc_margin(request)
```

Ở bước này:

* máy chủ tính ký quỹ
* các thiết lập tài khoản, mã giao dịch và loại lệnh được tính đến
* phương thức trả về một con số duy nhất — `result.margin`

Trạng thái tài khoản không thay đổi trong quá trình này.

---

### 5️⃣ So sánh với mức rủi ro chấp nhận được

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Ở đây, mã ứng dụng:

* so sánh ký quỹ đã tính với mức rủi ro chấp nhận được
* quyết định khối lượng này có phù hợp hay không

API không tham gia vào bước này.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`order_calc_margin()`**:

* tính ký quỹ ở phía máy chủ
* không mở giao dịch
* không ảnh hưởng đến tài khoản

**User code**:

* xác định mức rủi ro
* chọn khối lượng
* diễn giải kết quả
* đưa ra quyết định giao dịch

---

## Tóm tắt

Ví dụ này minh họa quy trình an toàn và đúng cách:

> **lập kế hoạch giao dịch → tính ký quỹ → đánh giá rủi ro → đưa ra quyết định**

Phương thức `order_calc_margin()` được thiết kế cho giai đoạn lập kế hoạch và nên được dùng **trước khi mở giao dịch**, không phải sau đó.

Phương thức giúp đưa ra quyết định dựa trên thông tin mà không làm rủi ro trạng thái tài khoản.
