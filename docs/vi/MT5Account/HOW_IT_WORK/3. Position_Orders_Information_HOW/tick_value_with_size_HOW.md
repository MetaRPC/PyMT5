## tick_value_with_size — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách dùng phương thức bất đồng bộ cấp thấp `tick_value_with_size()` để lấy **giá trị tick và kích thước tick của công cụ giao dịch**, sau đó dùng dữ liệu này để **tính khoảng cách SL phù hợp** với mức lỗ tối đa đã cho.

Phương thức cung cấp các tham số thị trường của công cụ; mọi phép tính rủi ro đều được thực hiện ở phía mã ứng dụng.

---

## Chữ ký phương thức

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* phương thức bất đồng bộ và được gọi bằng `await`
* nhận danh sách mã giao dịch (kể cả khi chỉ cần một mã giao dịch)
* trả về các tham số giá trị tick và kích thước tick
* không tính rủi ro hoặc SL

---

## 🧩 Ví dụ mã — Tính khoảng cách SL

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Tính khoảng cách SL tối đa ứng với mức lỗ tối đa đã cho"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Không tìm thấy mã giao dịch {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Tính số pip cho phép
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nTính SL cho {symbol}:")
    print(f"  Khối lượng: {lots} lot")
    print(f"  Mức lỗ tối đa: ${max_loss:.2f}")
    print(f"  Lợi nhuận mỗi pip: ${profit_per_pip:.2f}")
    print(f"  Khoảng cách SL tối đa: {max_pips:.1f} pip")

    return max_pips
```

Ví dụ này minh họa cách ứng dụng tính tham số SL hoàn chỉnh dựa trên dữ liệu thị trường.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy tham số tick của công cụ

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Ở bước này:

* một request bất đồng bộ được gửi
* máy chủ trả về các tham số của công cụ
* dữ liệu được nhận dưới dạng danh sách `symbol_tick_size_infos`

Phương thức không biết các giá trị này sẽ được sử dụng ra sao.

---

### 2️⃣ Kiểm tra dữ liệu mã giao dịch có khả dụng không

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Không tìm thấy mã giao dịch {symbol}")
```

Đây là bước bảo vệ ở phía ứng dụng:

* kiểm tra máy chủ có trả về dữ liệu hay không
* dừng phép tính nếu thiếu dữ liệu

---

### 3️⃣ Trích xuất dữ liệu mã giao dịch

```python
info = data.symbol_tick_size_infos[0]
```

Mỗi phần tử chứa:

* `TradeTickValue` — giá trị của một tick
* kích thước tick và các tham số hợp đồng

Ứng dụng tự chọn các trường cần dùng.

---

### 4️⃣ Tính giá trị pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Logic nghiệp vụ bắt đầu tại đây:

* điều chỉnh giá trị tick theo hệ số
* tính đến khối lượng vị thế theo lot
* áp dụng giả định về kích thước pip

API không thực hiện phép tính này.

---

### 5️⃣ Tính khoảng cách SL phù hợp

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Ở bước này:

* chuyển mức lỗ tối đa cho phép sang pip
* thêm bước bảo vệ khi chia cho 0

Đây hoàn toàn là quyết định ở phía ứng dụng.

---

### 6️⃣ Hiển thị và trả về kết quả

```python
return max_pips
```

Hàm trả về giá trị đã được diễn giải, sẵn sàng dùng để đưa ra quyết định giao dịch.

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`tick_value_with_size()`**:

* trả về tham số giá trị và kích thước tick
* không biết khối lượng vị thế
* không biết mức rủi ro chấp nhận được
* không tính SL

**User code**:

* đặt khối lượng và mức rủi ro
* thực hiện mọi phép tính
* đưa ra quyết định giao dịch

---

## Tóm tắt

Ví dụ này minh họa quy trình quản lý rủi ro cơ bản:

> **lấy thông số thị trường → tính rủi ro → xác định các mức giao dịch**

Phương thức `tick_value_with_size()` cung cấp dữ liệu đầu vào; toàn bộ logic quản lý rủi ro được triển khai ở phía ứng dụng.
