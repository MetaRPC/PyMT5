# Lấy số dư tài khoản (`get_balance`)

> **Sugar phương thức:** Trả về số dư hiện tại của tài khoản chỉ cần một lời gọi.

**Thông tin API:**

* **Phương thức:** `sugar.get_balance()`
* **Giá trị trả về:** Số dư hiện tại dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_balance(self) -> float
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

* **Đây là gì:** Lấy số dư của tài khoản — số tiền hiện có trước khi tính P/L của các vị thế đang mở.
* **Vì sao cần dùng:** Kiểm tra tiền khả dụng, tính mức rủi ro và xác minh trước khi giao dịch.
* **Kiểm tra hợp lý:** Số dư <= Vốn chủ sở hữu (vốn chủ sở hữu bao gồm P/L thả nổi).

---

## ⚡ Cơ chế bên trong

Phương thức này minh họa cách hoạt động của kiến trúc ba lớp:

```
MT5Sugar.get_balance()
    ↓ gọi
MT5Service.get_account_summary()
    ↓ gọi
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Phương thức async đơn giản, không cần tham số
2. **Tầng Service:** Gọi `account_summary()` và lấy trường `balance` từ dataclass AccountSummary
3. **Tầng Account:** Gửi lời gọi gRPC đến MT5 terminal và trả về đối tượng Data của protobuf
4. **Kết quả:** Giá trị kiểu float rõ ràng, sẵn sàng để sử dụng

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Khi nào nên dùng

**Trước khi giao dịch** — Kiểm tra tài khoản có đủ tiền hay không

**Tính rủi ro** — Tính kích thước vị thế dựa trên số dư

**Theo dõi** — Theo dõi giá trị tài khoản

**Báo cáo** — Tạo báo cáo tài khoản

**Xác minh** — Đảm bảo có đủ tiền để giao dịch

---

## 🔗 Ví dụ sử dụng

### 1) Cách dùng cơ bản

```python
balance = await sugar.get_balance()
print(f"Số dư: ${balance:.2f}")
# Kết quả: Số dư: $10000.00
```

---

### 2) Kiểm tra trước khi giao dịch

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Số dư không đủ để giao dịch")
    return

print("Số dư đủ — tiếp tục giao dịch")
```

---

### 3) Tính số tiền chịu rủi ro

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Số dư:       ${balance:.2f}")
print(f"Rủi ro (2%): ${risk_amount:.2f}")

# Tốt hơn: dùng calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Kích thước lot: {lot_size:.2f}")
```

---

## Phương thức liên quan

**Các phương thức khác về số dư:**

* `get_equity()` - Số dư + P/L thả nổi
* `get_margin()` - Ký quỹ đã sử dụng
* `get_free_margin()` - Ký quỹ khả dụng để giao dịch
* `get_floating_profit()` - Lãi/lỗ thả nổi hiện tại
* `get_account_info()` - Lấy toàn bộ dữ liệu tài khoản trong một lần gọi

**Cách dùng được khuyến nghị:**

```python
# Thay vì gọi riêng get_balance, get_equity, v.v.:
account_info = await sugar.get_account_info()
# Lúc này bạn có: số dư, vốn chủ sở hữu, ký quỹ, thuộc tính free_margin, lợi nhuận, v.v.
```

---

## Lỗi thường gặp

### 1) Nhầm lẫn giữa Số dư và Vốn chủ sở hữu

```python
# SAI — dùng Số dư trong khi cần Vốn chủ sở hữu
balance = await sugar.get_balance()  # Không tính các vị thế đang mở!

# ĐÚNG — dùng Vốn chủ sở hữu để biết tổng giá trị tài khoản
equity = await sugar.get_equity()  # Bao gồm P/L thả nổi
```

### 2) Quên dùng await

```python
# SAI — quên await
balance = sugar.get_balance()  # Trả về coroutine, không phải kiểu float!

# ĐÚNG — luôn await các phương thức async
balance = await sugar.get_balance()
```

---

## Mẹo hữu ích

1. **Dùng get_account_info()** — Hiệu quả hơn gọi nhiều phương thức

2. **Dùng Số dư để tính rủi ro** — Dùng số dư (không phải vốn chủ sở hữu) để tính tính khối lượng vị thế

3. **Kiểm tra trước khi giao dịch** — Luôn xác minh số dư có đủ

4. **Theo dõi biến động** — Theo dõi số dư để đánh giá hiệu suất

5. **Vốn chủ sở hữu phản ánh hiện trạng** — Số dư là số liệu nền, còn Vốn chủ sở hữu thay đổi theo thời điểm hiện tại

---

## 📚 Xem thêm

- [get_equity](get_equity.md) - Lấy vốn chủ sở hữu (số dư + P/L thả nổi)
- [get_account_info](get_account_info.md) - Lấy toàn bộ dữ liệu tài khoản trong một lần gọi
