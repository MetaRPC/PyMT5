# Lấy ký quỹ khả dụng (`get_free_margin`)

> **Sugar phương thức:** Trả về ký quỹ khả dụng để mở vị thế mới chỉ cần một lời gọi.

**Thông tin API:**

* **Phương thức:** `sugar.get_free_margin()`
* **Giá trị trả về:** Ký quỹ khả dụng dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| *None* | - | Không cần tham số |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `free_margin` | `float` | Ký quỹ khả dụng để giao dịch |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Vốn chủ sở hữu trừ ký quỹ đã sử dụng — khoản tiền còn khả dụng để mở vị thế mới.
* **Vì sao cần dùng:** Xác minh ký quỹ còn đủ trước khi mở giao dịch.
* **Công thức:** Ký quỹ khả dụng = Vốn chủ sở hữu − Ký quỹ đã sử dụng

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_free_margin()
    ↓ gọi
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ gọi
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **Tầng Sugar:** Gọi service với constant ACCOUNT_MARGIN_FREE
2. **Tầng Service:** Yêu cầu tài khoản trả về thuộc tính cụ thể
3. **Tầng Account:** Gửi lời gọi gRPC kèm thuộc tính enum
4. **Kết quả:** Ký quỹ khả dụng do MT5 tính toán

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Khi nào nên dùng

**Trước khi giao dịch** — Luôn kiểm tra trước khi mở vị thế mới

**Tính khối lượng vị thế** — Tính khối lượng tối đa an toàn

**Quản lý rủi ro** — Đảm bảo vùng đệm ký quỹ đủ lớn

**Nhiều lệnh** — Xác minh ký quỹ cho giao dịch dự kiến

**Ngăn lỗi** — Tránh lỗi "not enough money"

---

## 🔗 Ví dụ sử dụng

### 1) Kiểm tra trước khi mở vị thế

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Không đủ ký quỹ để giao dịch")
    return

# Có thể tiếp tục an toàn
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Tính kích thước vị thế tối đa

```python
free_margin = await sugar.get_free_margin()
# Giả sử 1 lot cần khoảng 1000 ký quỹ
max_lots = free_margin / 1000

print(f"Ký quỹ khả dụng: ${free_margin:.2f}")
print(f"Số lot tối đa:   {max_lots:.2f}")

# Tốt hơn: dùng calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Theo dõi tình trạng ký quỹ

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Vốn chủ sở hữu:          ${equity:.2f}")
print(f"Ký quỹ đã dùng:  ${margin:.2f}")
print(f"Ký quỹ khả dụng: ${free_margin:.2f}")
print(f"Tỷ lệ ký quỹ:    {margin_level:.0f}%")

if free_margin < 500:
    print("CẢNH BÁO: Ký quỹ khả dụng thấp!")
```

---

## Phương thức liên quan

**Các phương thức liên quan đến ký quỹ:**

* `get_margin()` - Ký quỹ đang sử dụng
* `get_equity()` - Tổng giá trị tài khoản
* `get_margin_level()` - Phần trăm tỷ lệ ký quỹ
* `calculate_required_margin()` - Tính ký quỹ cần cho giao dịch dự kiến
* `can_open_position()` - Xác minh có thể mở giao dịch hay không

**Mẫu kiểm tra ký quỹ:**
```python
# Kiểm tra thủ công
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Có thể giao dịch an toàn
    pass

# Hoặc dùng helper
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Lỗi thường gặp

### 1) Không kiểm tra ký quỹ trước khi giao dịch

```python
# SAI — giao dịch mà không kiểm tra ký quỹ
ticket = await sugar.buy_market("EURUSD", 1.0)  # Có thể thất bại!

# ĐÚNG — xác minh ký quỹ khả dụng trước
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Rough estimate
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Dùng giá trị ký quỹ đã cũ

```python
# SAI — kiểm tra một lần rồi dùng lại
free_margin = await sugar.get_free_margin()
# ... sau đó ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Ký quỹ có thể đã thay đổi!

# ĐÚNG — kiểm tra trước mỗi giao dịch
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Mẹo hữu ích

1. **Luôn kiểm tra** — Không giao dịch nếu chưa xác minh ký quỹ khả dụng

2. **Dùng calculate_required_margin()** — Chính xác hơn ước tính sơ bộ

3. **Giữ vùng đệm** — Không dùng hết ký quỹ khả dụng (nên giữ lại 20–30%)

4. **Ký quỹ thay đổi** — Ký quỹ khả dụng cập nhật theo mỗi tick giá

5. **Dùng can_open_position()** — Kết hợp kiểm tra ký quỹ với các xác minh khác

---

## 📚 Xem thêm

- [get_margin](get_margin.md) - Lấy ký quỹ đã sử dụng
- [get_margin_level](get_margin_level.md) - Lấy phần trăm tỷ lệ ký quỹ
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Tính ký quỹ cần cho giao dịch
