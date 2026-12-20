# Lấy vốn chủ sở hữu của tài khoản (`get_equity`)

> **Sugar phương thức:** Trả về vốn chủ sở hữu hiện tại (số dư + P/L thả nổi) chỉ cần một lời gọi.

**Thông tin API:**

* **Phương thức:** `sugar.get_equity()`
* **Giá trị trả về:** Vốn chủ sở hữu hiện tại dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_equity(self) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `equity` | `float` | Vốn chủ sở hữu hiện tại (số dư + lợi nhuận thả nổi) |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Giá trị tài khoản hiện tại, bao gồm lãi/lỗ thả nổi của các vị thế đang mở.
* **Vì sao cần dùng:** Theo dõi giá trị tài khoản theo thời gian thực, tính tỷ lệ ký quỹ và quản lý rủi ro.
* **Công thức:** Vốn chủ sở hữu = Số dư + Lợi nhuận thả nổi − Khoản lỗ thả nổi

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_equity()
    ↓ gọi
MT5Service.get_account_summary()
    ↓ gọi
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Phương thức async đơn giản, lấy trường vốn chủ sở hữu
2. **Tầng Service:** Trả về dataclass AccountSummary
3. **Tầng Account:** Gửi lời gọi gRPC đến terminal
4. **Kết quả:** Số dư cộng P/L của tất cả vị thế đang mở

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Khi nào nên dùng

**Quản lý rủi ro** — Tính tỷ lệ ký quỹ và tiền khả dụng

**Theo dõi vị thế** — Theo dõi giá trị tài khoản theo thời gian thực

**Ngăn bị đóng cưỡng bức** — Theo dõi vốn chủ sở hữu để tránh cảnh báo ký quỹ

**Theo dõi hiệu suất** — Xem tổng giá trị tài khoản, bao gồm các giao dịch đang mở

**Trước khi giao dịch** — Xác minh vốn chủ sở hữu đủ để mở vị thế mới

---

## 🔗 Ví dụ sử dụng

### 1) Cách dùng cơ bản

```python
equity = await sugar.get_equity()
print(f"Vốn chủ sở hữu: ${equity:.2f}")
# Kết quả: Vốn chủ sở hữu: $10250.50
```

---

### 2) So sánh số dư và vốn chủ sở hữu

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Số dư:        ${balance:.2f}")
print(f"Vốn chủ sở hữu:       ${equity:.2f}")
print(f"P/L thả nổi:  ${floating_pl:+.2f}")

# Kết quả:
# Số dư:        $10000.00
# Vốn chủ sở hữu:       $10250.50
# P/L thả nổi:  +$250.50
```

---

### 3) Theo dõi tỷ lệ ký quỹ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Vốn chủ sở hữu:        ${equity:.2f}")
    print(f"Ký quỹ:        ${margin:.2f}")
    print(f"Tỷ lệ ký quỹ:  {margin_level:.2f}%")

    if margin_level < 100:
        print("CẢNH BÁO: Tỷ lệ ký quỹ thấp!")
```

---

## Phương thức liên quan

**Các phương thức về giá trị tài khoản:**

* `get_balance()` - Số dư không tính vị thế đang mở
* `get_floating_profit()` - Chỉ lấy P/L của vị thế đang mở
* `get_margin()` - Ký quỹ đã sử dụng
* `get_margin_level()` - Phần trăm tỷ lệ ký quỹ
* `get_account_info()` - Lấy toàn bộ dữ liệu tài khoản trong một lần gọi

**Khác biệt chính:**
```python
# Số dư: Số vốn ban đầu + các giao dịch đã đóng
balance = await sugar.get_balance()

# Vốn chủ sở hữu: Số dư + P/L thả nổi (giá trị thực tế hiện tại)
equity = await sugar.get_equity()

# Chênh lệch chính là P/L của các vị thế đang mở
floating = equity - balance
```

---

## Lỗi thường gặp

### 1) Dùng số dư thay cho vốn chủ sở hữu để kiểm tra ký quỹ

```python
# SAI — số dư không phản ánh các vị thế đang mở
balance = await sugar.get_balance()
if balance < 1000:
    print("Không đủ tiền")  # Có thể chưa chính xác!

# ĐÚNG — vốn chủ sở hữu thể hiện giá trị tài khoản thực tế
equity = await sugar.get_equity()
if equity < 1000:
    print("Không đủ tiền")  # Kiểm tra chính xác hơn
```

### 2) Bỏ qua khoản lỗ thả nổi

```python
# SAI — chỉ kiểm tra số dư
balance = await sugar.get_balance()
print(f"Tôi có ${balance:.2f}")  # Có thể gây hiểu nhầm nếu vị thế đang lỗ

# ĐÚNG — kiểm tra vốn chủ sở hữu để biết giá trị thực tế
equity = await sugar.get_equity()
print(f"Giá trị thực: ${equity:.2f}")  # Thể hiện đúng tình trạng hiện tại
```

---

## Mẹo hữu ích

1. **Vốn chủ sở hữu phản ánh giá trị thực tế** — Luôn dùng vốn chủ sở hữu để biết giá trị tài khoản hiện tại

2. **Công thức tỷ lệ ký quỹ** — (Vốn chủ sở hữu / Ký quỹ) * 100

3. **Theo dõi bị đóng cưỡng bức** — Nhà môi giới đóng vị thế khi tỷ lệ ký quỹ thấp hơn ngưỡng (thường là 20–50%)

4. **Dùng get_account_info()** — Lấy vốn chủ sở hữu, số dư và ký quỹ trong một lần gọi

5. **Theo dõi biến động vốn chủ sở hữu** — Theo dõi vốn chủ sở hữu theo thời gian để đánh giá hiệu suất

---

## 📚 Xem thêm

- [get_balance](get_balance.md) - Lấy số dư hiện tại của tài khoản
- [get_floating_profit](get_floating_profit.md) - Lấy lãi/lỗ thả nổi hiện tại
- [get_margin_level](get_margin_level.md) - Lấy phần trăm tỷ lệ ký quỹ
