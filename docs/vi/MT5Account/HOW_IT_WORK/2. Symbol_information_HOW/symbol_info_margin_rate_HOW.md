## symbol_info_margin_rate — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **yêu cầu ký quỹ của một mã giao dịch** theo hướng giao dịch bằng phương thức bất đồng bộ cấp thấp `symbol_info_margin_rate()`.

Khác với các tham số mã giao dịch không phụ thuộc hướng giao dịch (digits, spread, swap, v.v.), yêu cầu ký quỹ có thể **khác nhau giữa BUY và SELL**.

Phương thức này hữu ích khi bạn cần biết:

* Cần bao nhiêu ký quỹ để mở một vị thế
* Điều kiện mua và bán có giống nhau hay không
* Loại tài khoản hoặc công cụ ảnh hưởng thế nào đến phép tính ký quỹ

---

## Chữ ký phương thức

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* `symbol` — tên mã giao dịch (ví dụ: `"XAUUSD"`)
* `order_type` xác định hướng giao dịch (`BUY`, `SELL`, v.v.)
* `deadline` và `cancellation_event` kiểm soát thời gian thực thi
* Phương thức trả về object chứa các hệ số ký quỹ

---

## 🧩 Ví dụ mã — So sánh ký quỹ cho BUY và SELL

```python
# Lấy tỷ lệ ký quỹ cho BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Lấy tỷ lệ ký quỹ cho SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Tỷ lệ ký quỹ của XAUUSD:")
print(f"  BUY  - Ban đầu: {buy_rates.initial_margin_rate}, Duy trì: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Ban đầu: {sell_rates.initial_margin_rate}, Duy trì: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Tỷ lệ ký quỹ giống nhau ở cả hai hướng (tài khoản hedge)")
else:
    print("  Tỷ lệ ký quỹ khác nhau (hãy kiểm tra loại tài khoản)")
```

Trong ví dụ này, phương thức được gọi hai lần cho cùng một mã giao dịch nhưng theo các hướng giao dịch khác nhau.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Truy vấn tham số ký quỹ cho BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Ở bước này:

* Một lời gọi bất đồng bộ được thực hiện
* Tên mã giao dịch và loại order BUY được gửi tới terminal
* Phương thức trả về object chứa tham số ký quỹ cho lệnh mua

Object trả về chứa các hệ số terminal sử dụng khi tính ký quỹ cho vị thế BUY.

---

### 2️⃣ Truy vấn tham số ký quỹ cho SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Phương thức được gọi lại với:

* Cùng mã giao dịch
* Cùng phương thức
* Hướng giao dịch khác

Kết quả là object thứ hai chứa tham số ký quỹ, lần này dành cho vị thế SELL.

Mỗi lời gọi:

* Hoạt động độc lập
* Được thực hiện bằng một request riêng
* Chỉ trả về dữ liệu cho hướng đã chỉ định

---

### 3️⃣ Sử dụng dữ liệu đã lấy

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Cả hai object (`buy_rates` và `sell_rates`) đều có các trường giống nhau:

* `initial_margin_rate` — hệ số ký quỹ ban đầu
* `maintenance_margin_rate` — hệ số ký quỹ duy trì

Đây là các giá trị dạng số có thể được:

* So sánh
* Ghi vào log
* Dùng trong phép tính của riêng bạn

---

### 4️⃣ So sánh yêu cầu ký quỹ

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Logic của ứng dụng bắt đầu tại đây.

Trong ví dụ, **ký quỹ ban đầu** của BUY và SELL được đem ra so sánh:

* Nếu các giá trị bằng nhau — điều kiện ký quỹ đối xứng
* Nếu các giá trị khác nhau — yêu cầu ký quỹ phụ thuộc vào hướng giao dịch

Phép so sánh này không thuộc API mà là quyết định trong mã của người dùng.

---

### 5️⃣ Diễn giải kết quả

```python
print("Tỷ lệ ký quỹ giống nhau ở cả hai hướng (tài khoản hedge)")
```

Khi các giá trị trùng khớp, thông thường có thể kết luận rằng:

* Tài khoản đang hoạt động ở chế độ hedge
* Yêu cầu ký quỹ của BUY và SELL giống nhau

---

```python
print("Tỷ lệ ký quỹ khác nhau (hãy kiểm tra loại tài khoản)")
```

Nếu các giá trị khác nhau:

* ký quỹ phụ thuộc vào hướng vị thế
* Điều này có thể liên quan đến loại tài khoản hoặc công cụ giao dịch

Đoạn mã không đưa ra giả định nào mà chỉ ghi nhận sự khác biệt.

---

## Tóm tắt

Trong ví dụ này, `symbol_info_margin_rate()` được dùng để lấy và so sánh yêu cầu ký quỹ của một mã giao dịch theo các hướng giao dịch khác nhau.

Phương thức trả về các hệ số ký quỹ của mã giao dịch và loại order đã chỉ định; toàn bộ logic phân tích và diễn giải vẫn nằm ở phía mã gọi phương thức.
