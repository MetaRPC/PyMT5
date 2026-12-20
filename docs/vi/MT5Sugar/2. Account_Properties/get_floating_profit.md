# Lấy P/L thả nổi (`get_floating_profit`)

> **Sugar phương thức:** Trả về tổng P/L chưa thực hiện của tất cả vị thế đang mở.

**Thông tin API:**

* **Phương thức:** `sugar.get_floating_profit()`
* **Giá trị trả về:** Lãi/lỗ thả nổi dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `profit` | `float` | Tổng lợi nhuận thả nổi (số dương) hoặc khoản lỗ (số âm) |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Tổng lãi/lỗ chưa thực hiện của tất cả vị thế đang mở.
* **Vì sao cần dùng:** Theo dõi hiệu suất theo thời gian thực mà không cần đóng vị thế.
* **Công thức:** P/L thả nổi = Vốn chủ sở hữu − Số dư

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_floating_profit()
    ↓ gọi
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ gọi
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Gọi service với constant ACCOUNT_PROFIT
2. **Tầng Service:** Yêu cầu tài khoản trả về thuộc tính lợi nhuận
3. **Tầng Account:** Gửi lời gọi gRPC đến terminal
4. **Kết quả:** Tổng P/L của mọi vị thế đang mở, cập nhật theo mỗi tick

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Khi nào nên dùng

**Theo dõi hiệu suất** — Theo dõi lợi nhuận mà không cần đóng vị thế

**Quản lý rủi ro** — Kiểm tra khoản lỗ có vượt giới hạn hay không

**Quyết định chốt lời** — Chọn thời điểm đóng vị thế đang có lời

**Theo dõi SL** — Kiểm tra khoản lỗ có còn trong mức chấp nhận được không

**Hiển thị dashboard** — Hiển thị P/L tài khoản theo thời gian thực

---

## 🔗 Ví dụ sử dụng

### 1) Kiểm tra P/L thả nổi cơ bản

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Lợi nhuận: +${profit:.2f}")
else:
    print(f"Khoản lỗ: ${profit:.2f}")

# Kết quả: Lợi nhuận: +$125.50
```

---

### 2) Theo dõi hiệu suất so với số dư

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Xác minh: vốn chủ sở hữu phải bằng số dư + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Số dư ban đầu: ${balance:.2f}")
print(f"P/L thả nổi:     ${floating_pl:+.2f}")
print(f"Vốn chủ sở hữu hiện tại: ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Tỷ suất:          {profit_percent:+.2f}%")
```

---

### 3) Quản lý rủi ro — đóng lệnh nếu vượt giới hạn lỗ

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Số dư:        ${balance:.2f}")
print(f"P/L thả nổi:  ${floating_pl:+.2f}")
print(f"Lỗ tối đa:    -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Đã vượt giới hạn lỗ — đang đóng tất cả vị thế")
    await sugar.close_all_positions()
```

---

## Phương thức liên quan

**Các phương thức theo dõi P/L:**

* `get_balance()` - Vốn ban đầu + giao dịch đã đóng
* `get_equity()` - Số dư + P/L thả nổi
* `get_total_profit()` - Tên gọi khác của get_floating_profit()
* `get_profit_by_symbol()` - P/L của một mã giao dịch cụ thể
* `get_profit()` - Lợi nhuận lịch sử trong một khoảng thời gian

**Mối liên hệ giữa các giá trị P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Hai biểu thức này tương đương:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Lỗi thường gặp

### 1) Nhầm lẫn giữa lợi nhuận thả nổi và lợi nhuận đã chốt

```python
# SAI — lợi nhuận thả nổi CHƯA được chốt
floating_pl = await sugar.get_floating_profit()
print(f"Tôi đã lời ${floating_pl:.2f}")  # Chưa chốt đâu!

# ĐÚNG — chỉ xác định sau khi đóng vị thế
balance_before = await sugar.get_balance()
# ... đóng vị thế ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Lợi nhuận đã chốt: ${realized_profit:.2f}")
```

### 2) Không xử lý giá trị âm

```python
# SAI — cho rằng lợi nhuận luôn dương
profit = await sugar.get_floating_profit()
print(f"Lợi nhuận: ${profit:.2f}")  # Khó hiểu nếu giá trị âm!

# ĐÚNG — hiển thị dấu rõ ràng
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Lợi nhuận: +${profit:.2f}")
else:
    print(f"Khoản lỗ: ${profit:.2f}")
```

---

## Mẹo hữu ích

1. **Cập nhật theo thời gian thực** — P/L thả nổi thay đổi theo mỗi tick giá

2. **Chưa chốt cho đến khi đóng lệnh** — Lợi nhuận thả nổi có thể biến mất trước khi đóng vị thế

3. **Dùng để theo dõi** — Theo dõi giá trị này nhưng đừng chỉ dựa vào nó để quyết định

4. **Công thức vốn chủ sở hữu** — Vốn chủ sở hữu = Số dư + P/L thả nổi (luôn đúng)

5. **Theo dõi từng mã giao dịch** — Dùng `get_profit_by_symbol()` cho từng mã giao dịch riêng

---

## 📚 Xem thêm

- [get_equity](get_equity.md) - Lấy vốn chủ sở hữu (số dư + P/L thả nổi)
- [get_balance](get_balance.md) - Lấy số dư hiện tại của tài khoản
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Lấy lợi nhuận của mã giao dịch cụ thể
