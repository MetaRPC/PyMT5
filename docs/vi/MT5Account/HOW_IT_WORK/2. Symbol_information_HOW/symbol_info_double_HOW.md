## symbol_info_double — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **thuộc tính dạng số của mã giao dịch** bằng phương thức bất đồng bộ cấp thấp `symbol_info_double()`.

Phương thức này dùng để đọc các tham số mã giao dịch được MetaTrader biểu diễn dưới dạng số thực, chẳng hạn swap, spread, bước giá, khoảng cách tối thiểu và các đặc điểm giao dịch khác.

Mỗi lần gọi phương thức sẽ truy vấn **một thuộc tính dạng số cụ thể của một mã giao dịch**.

---

## Chữ ký phương thức

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và cần được gọi bằng `await`
* `symbol` — tên mã giao dịch (ví dụ: `"GBPUSD"`)
* `property` xác định **thuộc tính dạng số của mã giao dịch** cần lấy
* `deadline` và `cancellation_event` kiểm soát thời gian thực thi
* Phương thức trả về một object chứa giá trị thuộc tính dạng số

---

## 🧩 Ví dụ mã — Lấy swap rate của mã giao dịch

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Lấy swap cho vị thế long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Lấy swap cho vị thế short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap của {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Trong ví dụ này, `symbol_info_double()` được dùng để lấy giá trị swap cho vị thế long và short của một mã giao dịch.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Truy vấn thuộc tính dạng số của mã giao dịch

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Ở bước này, một lời gọi bất đồng bộ được thực hiện.

* Tên mã giao dịch được truyền vào phương thức
* Đối số thứ hai xác định loại thuộc tính dạng số
* Một request được gửi tới terminal

Kết quả là một response object chứa giá trị thuộc tính.

---

### 2️⃣ Gọi lại để lấy thuộc tính khác

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Phương thức được gọi lại với giá trị `property` khác.

Lưu ý:

* Mỗi lần gọi truy vấn **chính xác một thuộc tính**
* Các giá trị không được cache
* Mỗi tham số được lấy bằng một request riêng

---

### 3️⃣ Trích xuất giá trị dạng số

```python
long_swap_data.value
short_swap_data.value
```

Object trả về có trường `value`.

* Trường này chứa giá trị thuộc tính dạng số
* Kiểu dữ liệu của giá trị là `float`

Sau khi trích xuất `.value`, bạn có thể dùng con số này như một giá trị Python thông thường.

---

### 4️⃣ Sử dụng dữ liệu đã lấy

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Các giá trị đã lấy được gom vào một dictionary.

Việc này chỉ nhằm giúp mã gọi phương thức thuận tiện hơn; bản thân `symbol_info_double()`:

* Không gom nhiều thuộc tính
* Không diễn giải giá trị
* Không biết các giá trị sẽ được sử dụng như thế nào

---

## Tóm tắt

Trong ví dụ này, `symbol_info_double()` được dùng làm nguồn cung cấp các tham số dạng số của mã giao dịch.

Phương thức được gọi số lần tương ứng với số thuộc tính cần lấy; mọi logic xử lý và kết hợp dữ liệu đều được thực hiện ở phía ứng dụng.
