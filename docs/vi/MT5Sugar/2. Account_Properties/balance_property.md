# Thuộc tính số dư (`balance`)

> **Thuộc tính bất đồng bộ:** Cú pháp thay thế cho `get_balance()`.

**Thông tin API:**

* **Thuộc tính:** `await sugar.balance`
* **Giá trị trả về:** Số dư hiện tại dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký thuộc tính

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `balance` | `float` | Số dư hiện tại của tài khoản |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Cú pháp thuộc tính trong Python để lấy số dư.
* **Vì sao nên dùng:** Cú pháp gọn và tự nhiên hơn trong Python so với `get_balance()`.
* **Khác biệt:** `await sugar.balance` và `await sugar.get_balance()` cho kết quả giống hệt nhau.

---

## ⚡ Cơ chế bên trong

```
await sugar.balance
    ↓ gọi bên trong
sugar.get_balance()
    ↓ gọi
MT5Service.get_account_summary()
    ↓ gọi
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**Điều gì xảy ra:**

1. **Thuộc tính:** Chuyển tiếp đến phương thức `get_balance()`
2. **Cùng chuỗi xử lý:** Tương tự hoàn toàn như gọi trực tiếp `get_balance()`

**Tệp liên quan:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Khi nào nên dùng

**Cú pháp gọn hơn** — Khi bạn thích cách viết dạng thuộc tính

**Truy cập nhanh** — Viết ngắn hơn khi kiểm tra số dư

**Code theo phong cách Python** — Cú pháp tự nhiên hơn

---

## 🔗 Ví dụ sử dụng

### 1) Cú pháp thuộc tính và phương thức

```python
# Dùng thuộc tính (gọn hơn)
balance = await sugar.balance
print(f"Số dư: ${balance:.2f}")

# Dùng phương thức (cách thông thường)
balance = await sugar.get_balance()
print(f"Số dư: ${balance:.2f}")

# Hai cách cho kết quả GIỐNG HỆT
```

---

### 2) Dùng trong biểu thức

```python
# Cú pháp thuộc tính gọn hơn
if await sugar.balance < 1000:
    print("Số dư thấp")

# So với cú pháp phương thức
if await sugar.get_balance() < 1000:
    print("Số dư thấp")
```

---

### 3) Dùng nhiều thuộc tính cùng lúc

```python
# Cú pháp rất gọn khi dùng thuộc tính
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Số dư:    ${balance:.2f}")
print(f"Vốn chủ sở hữu:   ${equity:.2f}")
print(f"Lợi nhuận: ${profit:+.2f}")
```

---

## Thuộc tính liên quan

**Các async thuộc tính khác:**

* `equity` - Vốn chủ sở hữu hiện tại
* `margin` - Ký quỹ đã sử dụng
* `free_margin` - Ký quỹ khả dụng
* `margin_level` - Phần trăm tỷ lệ ký quỹ
* `profit` - Lãi/lỗ thả nổi

**Phương thức tương đương:**

* `get_balance()` - Cùng kết quả, khác cú pháp
* `get_account_info()` - Lấy toàn bộ dữ liệu tài khoản trong một lần gọi

---

## Lỗi thường gặp

### 1) Quên await

```python
# SAI — thiếu await
balance = sugar.balance  # Trả về coroutine!

# ĐÚNG — luôn dùng await với thuộc tính
balance = await sugar.balance
```

### 2) Thử gán giá trị cho thuộc tính

```python
# SAI — thuộc tính chỉ đọc
sugar.balance = 10000  # Not allowed!

# Thuộc tính chỉ dùng để ĐỌC
balance = await sugar.balance  # Correct
```

---

## Mẹo hữu ích

1. **Chọn cách viết bạn thích** — Thuộc tính và phương thức hoạt động tương tự nhau

2. **Vẫn là async** — Phải await thuộc tính giống như phương thức

3. **Chỉ đọc** — Không thể gán giá trị thông qua thuộc tính

4. **Hỗ trợ IDE** — Thuộc tính xuất hiện trong gợi ý tự động

5. **Dùng get_account_info()** — Hiệu quả hơn khi cần nhiều giá trị

---

## 📚 Xem thêm

- [get_balance](get_balance.md) - Lấy số dư bằng cách gọi phương thức
- [get_equity](get_equity.md) - Lấy vốn chủ sở hữu (số dư + P/L thả nổi)
