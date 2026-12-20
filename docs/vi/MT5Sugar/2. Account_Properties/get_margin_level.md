# Lấy tỷ lệ ký quỹ (`get_margin_level`)

> **Sugar phương thức:** Trả về phần trăm tỷ lệ ký quỹ (Vốn chủ sở hữu/Ký quỹ × 100) chỉ cần một lời gọi.

**Thông tin API:**

* **Phương thức:** `sugar.get_margin_level()`
* **Giá trị trả về:** Tỷ lệ ký quỹ dưới dạng `float` (phần trăm)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `margin_level` | `float` | Phần trăm tỷ lệ ký quỹ |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Tỷ lệ vốn chủ sở hữu so với ký quỹ đã sử dụng, biểu thị bằng phần trăm.
* **Vì sao cần dùng:** Theo dõi tình trạng tài khoản và tránh cảnh báo ký quỹ.
* **Công thức:** Tỷ lệ ký quỹ = (Vốn chủ sở hữu / Ký quỹ đã sử dụng) × 100

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_margin_level()
    ↓ gọi
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ gọi
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Gọi service với constant ACCOUNT_MARGIN_LEVEL
2. **Tầng Service:** Yêu cầu thuộc tính tỷ lệ ký quỹ
3. **Tầng Account:** Gửi lời gọi gRPC đến terminal
4. **Kết quả:** Tỷ lệ ký quỹ đã được MT5 tính sẵn

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Khi nào nên dùng

**Theo dõi rủi ro** — Liên tục kiểm tra độ an toàn của tài khoản

**Ngăn bị đóng cưỡng bức** — Tránh bị buộc đóng vị thế

**Quản lý vị thế** — Quyết định khi nào nên đóng hoặc giảm vị thế

**Giới hạn giao dịch** — Đặt ngưỡng tỷ lệ ký quỹ tối thiểu

**Hệ thống tự động** — Kích hoạt cảnh báo hoặc hành động dựa trên mức này

---

## 🔗 Ví dụ sử dụng

### 1) Kiểm tra tỷ lệ ký quỹ cơ bản

```python
margin_level = await sugar.get_margin_level()
print(f"Tỷ lệ ký quỹ: {margin_level:.2f}%")

if margin_level < 200:
    print("CẢNH BÁO: Tỷ lệ ký quỹ thấp")
# Kết quả: Tỷ lệ ký quỹ: 450.00%
```

---

### 2) Quản lý vị thế theo mức rủi ro

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("NGUY CẤP: Sắp xảy ra bị đóng cưỡng bức!")
    # Đóng các vị thế đang lỗ
    await sugar.close_all_positions()
elif margin_level < 200:
    print("CẢNH BÁO: Giảm mức độ phơi nhiễm")
    # Đóng 50% số vị thế
elif margin_level > 500:
    print("Có thể giao dịch an toàn")
```

---

### 3) Dashboard ký quỹ đầy đủ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("DASHBOARD TÌNH TRẠNG KÝ QUỸ")
print("=" * 40)
print(f"Vốn chủ sở hữu:        ${equity:>10,.2f}")
print(f"Ký quỹ đã dùng:    ${margin:>10,.2f}")
print(f"Ký quỹ khả dụng:   ${free_margin:>10,.2f}")
print(f"Tỷ lệ ký quỹ:      {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"Trạng thái: {status}")
```

---

## Phương thức liên quan

**Các phương thức phân tích ký quỹ:**

* `get_equity()` - Tổng giá trị tài khoản
* `get_margin()` - Ký quỹ đã sử dụng
* `get_free_margin()` - Ký quỹ khả dụng
* `get_balance()` - Số dư tài khoản
* `get_account_info()` - Lấy toàn bộ dữ liệu tài khoản trong một lần gọi

**Hiểu về tỷ lệ ký quỹ:**
```python
# Tính thủ công
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# Hoặc lấy trực tiếp từ MT5
margin_level = await sugar.get_margin_level()

# Hai giá trị phải khớp nhau
```

---

## Lỗi thường gặp

### 1) Không hiểu các ngưỡng tỷ lệ ký quỹ

```python
# SAI — không nắm rõ giới hạn của nhà môi giới
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("Cần đóng vị thế")  # Đã quá muộn!

# ĐÚNG — hành động sớm
if margin_level < 200:
    print("Giảm mức độ phơi nhiễm ngay")
elif margin_level < 100:
    print("NGUY CẤP: Đóng vị thế ngay lập tức")
```

### 2) Bỏ qua trường hợp ký quỹ bằng 0

```python
# SAI — chia cho 0 khi không có vị thế
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # Error if ký quỹ = 0!

# ĐÚNG — dùng get_margin_level() hoặc kiểm tra trước
margin_level = await sugar.get_margin_level()
# Hoặc tự tính sau khi kiểm tra:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## Mẹo hữu ích

1. **Ngưỡng nhà môi giới** — Stop-out thường ở 20–50%, cảnh báo ký quỹ ở 80–100%

2. **Theo dõi liên tục** — Khi giao dịch thật, kiểm tra vài phút một lần

3. **Đặt cảnh báo** — Phát cảnh báo tại 200%, 150% và 100%

4. **Hành động sớm** — Đừng chờ đến cảnh báo ký quỹ; giảm vị thế khi về 200%

5. **Bằng 0 = Không có vị thế** — Tỷ lệ ký quỹ bằng 0 khi không có vị thế đang mở

---

## 📚 Xem thêm

- [get_margin](get_margin.md) - Lấy ký quỹ đã sử dụng
- [get_free_margin](get_free_margin.md) - Lấy ký quỹ khả dụng để giao dịch
- [get_equity](get_equity.md) - Lấy vốn chủ sở hữu (số dư + P/L thả nổi)
