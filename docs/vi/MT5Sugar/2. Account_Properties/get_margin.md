# Lấy ký quỹ đã sử dụng (`get_margin`)

> **Sugar phương thức:** Trả về ký quỹ đang sử dụng (khoản tiền đã khóa) chỉ cần một lời gọi.

**Thông tin API:**

* **Phương thức:** `sugar.get_margin()`
* **Giá trị trả về:** Ký quỹ đã sử dụng dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_margin(self) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `margin` | `float` | Ký quỹ đang sử dụng |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Tổng ký quỹ bị khóa bởi tất cả vị thế đang mở.
* **Vì sao cần dùng:** Kiểm tra ký quỹ khả dụng trước khi mở giao dịch và tính tỷ lệ ký quỹ.
* **Công thức:** Tổng ký quỹ cần để duy trì các vị thế đang mở.

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_margin()
    ↓ gọi
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ gọi
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Gọi service với constant ACCOUNT_MARGIN
2. **Tầng Service:** Gọi tài khoản với property_id tương ứng với ký quỹ
3. **Tầng Account:** Gửi lời gọi gRPC với thuộc tính enum cụ thể
4. **Kết quả:** Ký quỹ đã sử dụng dưới dạng kiểu float

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Khi nào nên dùng

**Trước khi giao dịch** — Kiểm tra còn ký quỹ khả dụng để mở vị thế mới

**Quản lý rủi ro** — Theo dõi ký quỹ đang dùng so với quy mô tài khoản

**Tính tỷ lệ ký quỹ** — Tính (Vốn chủ sở hữu / Ký quỹ) * 100

**Tính khối lượng vị thế** — Đảm bảo không vượt giới hạn ký quỹ

**Nhiều vị thế** — Theo dõi tổng ký quỹ đã cam kết

---

## 🔗 Ví dụ sử dụng

### 1) Cách dùng cơ bản

```python
margin = await sugar.get_margin()
print(f"Ký quỹ đã dùng: ${margin:.2f}")
# Kết quả: Ký quỹ đã dùng: $500.00
```

---

### 2) Kiểm tra ký quỹ khả dụng trước khi giao dịch

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Vốn chủ sở hữu:            ${equity:.2f}")
print(f"Ký quỹ đã dùng:    ${margin:.2f}")
print(f"Ký quỹ khả dụng:   ${free_margin:.2f}")

if free_margin < 100:
    print("Không đủ ký quỹ khả dụng để giao dịch")
```

---

### 3) Tính tỷ lệ ký quỹ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Tỷ lệ ký quỹ: {margin_level:.2f}%")

    if margin_level < 200:
        print("CẢNH BÁO: Tỷ lệ ký quỹ thấp")
    elif margin_level < 100:
        print("NGUY HIỂM: Có nguy cơ bị đóng cưỡng bức!")
else:
    print("Không có vị thế nào đang mở")
```

---

## Phương thức liên quan

**Các phương thức liên quan đến ký quỹ:**

* `get_free_margin()` - Ký quỹ khả dụng để giao dịch
* `get_margin_level()` - Phần trăm tỷ lệ ký quỹ
* `get_equity()` - Giá trị tài khoản hiện tại
* `calculate_required_margin()` - Tính ký quỹ cần cho giao dịch dự kiến
* `get_account_info()` - Toàn bộ dữ liệu tài khoản, bao gồm ký quỹ

**Tính ký quỹ:**

```python
# Tính thủ công
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Hoặc dùng phương thức chuyên biệt
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Lỗi thường gặp

### 1) Nhầm ký quỹ với số dư

```python
# SAI — ký quỹ không phải số dư
margin = await sugar.get_margin()
print(f"Tôi có ${margin:.2f}")  # Khoản này đã bị khóa, không phải tiền khả dụng!

# ĐÚNG — dùng số dư hoặc vốn chủ sở hữu
balance = await sugar.get_balance()
print(f"Số dư: ${balance:.2f}")
```

### 2) Không kiểm tra ký quỹ trước khi giao dịch

```python
# SAI — mở giao dịch mà không kiểm tra ký quỹ
ticket = await sugar.buy_market("EURUSD", 1.0)  # Có thể thất bại!

# ĐÚNG — xác minh ký quỹ khả dụng trước
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Ký quỹ không đủ")
```

---

## Mẹo hữu ích

1. **Ký quỹ bằng 0 = Không có vị thế** — Ký quỹ bằng 0 khi không có vị thế đang mở

2. **Ký quỹ phụ thuộc đòn bẩy** — Đòn bẩy càng thấp thì ký quỹ cần càng cao

3. **Theo dõi tỷ lệ ký quỹ** — Giữ tỷ lệ ký quỹ trên 200% để an toàn

4. **Dùng get_free_margin()** — Đơn giản hơn tự tính vốn chủ sở hữu trừ ký quỹ

5. **Tính trước khi giao dịch** — Dùng `calculate_required_margin()` để lên kế hoạch

---

## 📚 Xem thêm

- [get_free_margin](get_free_margin.md) - Lấy ký quỹ khả dụng để giao dịch
- [get_margin_level](get_margin_level.md) - Lấy phần trăm tỷ lệ ký quỹ
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Tính ký quỹ cần cho giao dịch
