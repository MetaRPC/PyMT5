## symbol_name — Cách hoạt động

---

## 📌 Tổng quan

Ví dụ này minh họa cách lấy **tên mã giao dịch theo chỉ số** bằng phương thức bất đồng bộ cấp thấp `symbol_name()`, đồng thời dựa vào đó tạo danh sách mã giao dịch an toàn có xử lý error.

Bản thân `symbol_name()` khá đơn giản — phương thức trả về tên mã giao dịch tại chỉ số được chỉ định. Tuy nhiên, trong thực tế, phương thức hầu như luôn được dùng **kết hợp với `symbols_total()`** bên trong vòng lặp.

---

## Chữ ký phương thức

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Điểm chính:

* Phương thức bất đồng bộ và được gọi bằng `await`
* `index` — chỉ số của mã giao dịch (bắt đầu từ `0`)
* `selected` xác định danh sách mã giao dịch được lấy từ đâu:

  * `True` — chỉ lấy mã giao dịch trong Market Watch
  * `False` — lấy tất cả mã giao dịch khả dụng
* Phương thức trả về object chứa tên mã giao dịch

---

## 🧩 Ví dụ mã — Lấy danh sách mã giao dịch an toàn

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Lỗi khi lấy mã giao dịch tại chỉ số {i}: {e}")
                continue

        print(f"Đã lấy thành công {len(symbols)} trên tổng số {total} mã giao dịch")

    except Exception as e:
        print(f"Lỗi khi lấy số lượng mã giao dịch: {e}")

    return symbols
```

Ví dụ này minh họa cách duyệt danh sách mã giao dịch có khả năng xử lý error.

---

## 🟢 Giải thích chi tiết

---

### 1️⃣ Lấy số lượng mã giao dịch

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Ở bước này:

* một lời gọi cấp thấp riêng được thực hiện
* máy chủ trả về tổng số mã giao dịch
* giá trị này được dùng làm giới hạn vòng lặp

Không có bước này thì không thể sử dụng `symbol_name()` đúng cách.

---

### 2️⃣ Duyệt các chỉ số

```python
for i in range(total):
```

Đoạn mã duyệt qua tất cả chỉ số có thể có:

* mỗi chỉ số tương ứng với một mã giao dịch
* thứ tự do máy chủ quyết định

Chỉ số không phải là định danh cố định của mã giao dịch.

---

### 3️⃣ Lấy tên mã giao dịch theo chỉ số

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Ở bước này:

* một lời gọi bất đồng bộ được thực hiện
* máy chủ trả về tên mã giao dịch tại chỉ số đã cho
* tên mã giao dịch nằm trong trường `symbol_data.name`

Phương thức không trả về thông tin bổ sung nào về mã giao dịch.

---

### 4️⃣ Xử lý error cục bộ

```python
except Exception as e:
    print(f"error khi lấy mã giao dịch tại chỉ số {i}: {e}")
    continue
```

Ở đây triển khai logic bảo vệ quan trọng:

* error khi lấy một mã giao dịch không làm gián đoạn toàn bộ quá trình
* chỉ số gặp sự cố được bỏ qua
* vòng lặp tiếp tục chạy

Điều này đặc biệt hữu ích khi làm việc với danh sách mã giao dịch lớn.

---

### 5️⃣ Xử lý error khi lấy số lượng mã giao dịch

```python
except Exception as e:
    print(f"error khi lấy số lượng mã giao dịch: {e}")
```

Nếu không thể lấy tổng số mã giao dịch:

* không thể tiếp tục duyệt danh sách
* hàm trả về danh sách rỗng

---

## Vai trò của phương thức cấp thấp

Phân định rõ trách nhiệm:

**`symbol_name()`**:

* trả về tên mã giao dịch theo chỉ số
* không biết tổng số mã giao dịch
* không quản lý việc duyệt danh sách
* không xử lý error trong quá trình duyệt

**`get_symbols_safe()`**:

* lấy số lượng mã giao dịch
* quản lý vòng lặp
* xử lý error
* tạo danh sách cuối cùng

---

## Tóm tắt

Ví dụ này minh họa quy trình tiêu chuẩn khi làm việc với phương thức cấp thấp dùng chỉ số:

> **lấy số lượng → lặp qua dữ liệu → xử lý lỗi → tổng hợp kết quả**

Phương thức `symbol_name()` chỉ cung cấp khả năng truy cập dữ liệu cơ bản; toàn bộ logic duyệt và xử lý lỗi được triển khai ở phía mã ứng dụng.
