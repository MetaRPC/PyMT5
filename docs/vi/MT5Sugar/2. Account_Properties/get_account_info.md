# Lấy thông tin tài khoản (`get_account_info`)

> **Sugar phương thức:** Trả về toàn bộ thông tin tài khoản dưới dạng dataclass có cấu trúc.

**Thông tin API:**

* **Phương thức:** `sugar.get_account_info()`
* **Giá trị trả về:** Dataclass `AccountInfo` gồm 10 trường
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Toàn bộ thông tin tài khoản |

**Các trường của AccountInfo:**

- `login` (int) - Số tài khoản
- `balance` (kiểu float) - Số dư tài khoản
- `equity` (kiểu float) - Vốn chủ sở hữu hiện tại
- `profit` (kiểu float) - P/L thả nổi
- `margin` (kiểu float) - Ký quỹ đã sử dụng
- `free_margin` (kiểu float) - Ký quỹ khả dụng
- `margin_level` (kiểu float) - Tỷ lệ ký quỹ %
- `leverage` (int) - Đòn bẩy của tài khoản
- `currency` (str) - Tiền tệ của tài khoản
- `company` (str) - Tên nhà môi giới

---

## 🏛️ Nội dung chính

* **Đây là gì:** Một phương thức để lấy TẤT CẢ dữ liệu tài khoản trong một lần gọi.
* **Vì sao nên dùng:** Hiệu quả hơn việc gọi hơn 10 phương thức riêng biệt.
* **Ưu điểm:** Chỉ cần một Lời gọi API thay vì nhiều request.

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_account_info()
    ↓ gọi
MT5Service.get_account_summary()
    ↓ gọi nhiều lần
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Gọi service và bọc kết quả trong dataclass AccountInfo
2. **Tầng Service:** Thực hiện 5 lời gọi gRPC nội bộ, trả về AccountSummary
3. **Tầng Account:** Kết hợp account_summary() với 4 lần gọi account_info_double()
4. **Kết quả:** Bản tóm tắt đầy đủ về tài khoản trong một dataclass

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Khi nào nên dùng

**Dashboard tài khoản** — Hiển thị mọi chỉ số tài khoản

**Kiểm tra rủi ro** — Xác minh nhiều thông số cùng lúc

**Logging** — Ghi lại trạng thái tài khoản đầy đủ

**Ra quyết định** — Truy cập toàn bộ dữ liệu cho logic giao dịch

**Hiệu quả** — Thay thế nhiều lần gọi riêng lẻ

---

## 🔗 Ví dụ sử dụng

### 1) Lấy toàn bộ dữ liệu tài khoản trong một lần gọi

```python
info = await sugar.get_account_info()

print(f"Tài khoản:       {info.login}")
print(f"Số dư:         ${info.balance:.2f}")
print(f"Vốn chủ sở hữu:        ${info.equity:.2f}")
print(f"Lợi nhuận:     ${info.profit:+.2f}")
print(f"Ký quỹ khả dụng: ${info.free_margin:.2f}")
print(f"Tỷ lệ ký quỹ:  {info.margin_level:.2f}%")
print(f"Đòn bẩy:       1:{info.leverage}")
print(f"Tiền tệ:       {info.currency}")
```

---

### 2) Cách làm hiệu quả và kém hiệu quả

```python
# KÉM HIỆU QUẢ — 6 lần gọi riêng biệt
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# HIỆU QUẢ — một lần gọi lấy toàn bộ dữ liệu
info = await sugar.get_account_info()
# Truy cập: info.số dư, info.vốn chủ sở hữu, info.ký quỹ, v.v.
```

---

### 3) Kiểm tra toàn diện tình trạng tài khoản

```python
info = await sugar.get_account_info()

print("=" * 50)
print("BÁO CÁO TÌNH TRẠNG TÀI KHOẢN")
print("=" * 50)
print(f"Nhà môi giới:  {info.company}")
print(f"Tài khoản:       {info.login}")
print(f"Tiền tệ:       {info.currency}")
print(f"Đòn bẩy:       1:{info.leverage}")
print("-" * 50)
print(f"Số dư:         ${info.balance:>12,.2f}")
print(f"Vốn chủ sở hữu:        ${info.equity:>12,.2f}")
print(f"Lãi/Lỗ:        ${info.profit:>12,.2f}")
print("-" * 50)
print(f"Ký quỹ đã dùng: ${info.margin:>12,.2f}")
print(f"Ký quỹ khả dụng: ${info.free_margin:>12,.2f}")
print(f"Tỷ lệ ký quỹ:  {info.margin_level:>11.2f}%")
print("=" * 50)

# Đánh giá tình trạng
if info.margin_level < 100:
    status = "CRITICAL"
elif info.margin_level < 200:
    status = "WARNING"
elif info.free_margin < 100:
    status = "LOW MARGIN"
else:
    status = "HEALTHY"

print(f"Trạng thái: {status}")
```

---

## Phương thức liên quan

**Các getter riêng lẻ (kém hiệu quả hơn):**

* `get_balance()` - Chỉ lấy số dư
* `get_equity()` - Chỉ lấy vốn chủ sở hữu
* `get_margin()` - Chỉ lấy ký quỹ
* `get_free_margin()` - Chỉ lấy ký quỹ khả dụng
* `get_margin_level()` - Chỉ lấy tỷ lệ ký quỹ
* `get_floating_profit()` - Chỉ lấy P/L thả nổi

**Cách nên dùng:**

```python
# Nếu chỉ cần 1–2 giá trị:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Nếu cần từ 3 giá trị trở lên:
info = await sugar.get_account_info()
# Dùng info.số dư, info.vốn chủ sở hữu, info.ký quỹ, v.v.
```

---

## Lỗi thường gặp

### 1) Gọi nhiều lần trong khi chỉ cần một lần

```python
# SAI — lãng phí tài nguyên
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 lượt request-response gRPC riêng biệt!

# ĐÚNG — hiệu quả
info = await sugar.get_account_info()
# Một lần gọi, truy cập mọi trường
```

### 2) Dùng dataclass chưa đúng cách

```python
# SAI — tạo lại dữ liệu đã có
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# Dùng trực tiếp info là đủ!

# ĐÚNG — dùng dataclass như hiện có
info = await sugar.get_account_info()
print(f"Số dư: ${info.balance:.2f}")
print(f"Vốn chủ sở hữu: ${info.equity:.2f}")
```

---

## Mẹo hữu ích

1. **Dùng cho dashboard** — Phù hợp để hiển thị trạng thái tài khoản đầy đủ

2. **Cache để tăng hiệu quả** — Nếu cần nhiều trường, gọi một lần rồi dùng lại

3. **Lợi ích của dataclass** — Gợi ý kiểu dữ liệu và gợi ý tự động trong IDE

4. **Kiểm tra ký quỹ** — Dùng `margin_level` và `free_margin` để theo dõi rủi ro

5. **Ưu điểm của một lần gọi** — Hiệu quả hơn gọi nhiều phương thức riêng lẻ

---

## 📚 Xem thêm

- [get_balance](get_balance.md) - Lấy số dư hiện tại của tài khoản
- [get_equity](get_equity.md) - Lấy vốn chủ sở hữu (số dư + P/L thả nổi)
- [get_margin](get_margin.md) - Lấy ký quỹ đã sử dụng
