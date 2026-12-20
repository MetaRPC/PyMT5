# Lấy Spread (`get_spread`)

> **Phương thức Sugar:** Trả về Spread hiện tại (ASK − BID) theo đơn vị giá.

**Thông tin API:**

* **Phương thức:** `sugar.get_spread(symbol)`
* **Giá trị trả về:** Spread dưới dạng `float` (theo đơn vị giá, không phải pip)
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Mã giao dịch (ví dụ: "EURUSD"). Nếu là None thì dùng default_symbol |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `spread` | `float` | Spread hiện tại (ASK − BID) theo đơn vị giá |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Spread = ASK − BID, khoản phí nhà môi giới tính trên mỗi giao dịch.
* **Vì sao cần dùng:** Đánh giá chi phí giao dịch và chọn thời điểm Spread thấp.
* **Công thức:** Spread (pip) = (ASK − BID) × 10000 (với EURUSD)

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_spread(symbol)
    ↓ gọi
MT5Service.get_symbol_tick(symbol)
    ↓ gọi
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Cách tính:** tầng Sugar tính `tick.ask - tick.bid`

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Khi nào nên dùng

**Phân tích chi phí** — Nắm được chi phí giao dịch

**Chọn thời điểm giao dịch** — Chọn lúc Spread thấp

**So sánh nhà môi giới** — So sánh chi phí khớp lệnh

**Scalping** — Yếu tố then chốt với strategy ngắn hạn

**Tính rủi ro** — Tính Spread vào P/L

---

## 🔗 Ví dụ sử dụng

### 1) Kiểm tra Spread hiện tại

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Convert to pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pip): {spread_pips:.1f}")
# Kết quả: Spread (pip): 1.2
```

---

### 2) Chờ Spread thấp rồi mới giao dịch

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread tốt: {spread_pips:.1f} pip")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread quá cao: {spread_pips:.1f} pip — đang chờ")
```

---

### 3) Tính giá hòa vốn

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Sau khi mua tại ASK, giá phải tăng bằng Spread thì mới hòa vốn
breakeven = ask + spread

print(f"Giá vào lệnh (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Hòa vốn:      {breakeven:.5f}")
print(f"Cần tăng:     {spread * 10000:.1f} pip để có lời")
```

---

## Phương thức liên quan

**Các phương thức về giá:**

* `get_bid()` - Giá BID
* `get_ask()` - Giá ASK
* `get_price_info()` - Dữ liệu giá đầy đủ, bao gồm Spread
* `get_symbol_info()` - Thông số mã giao dịch, bao gồm Spread thường gặp

**Tính thủ công:**

```python
# Phương thức tự trả về giá trị này:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Hoặc gọi trực tiếp get_spread():
spread = await sugar.get_spread("EURUSD")
```

---

## Lỗi thường gặp

### 1) Nhầm đơn vị giá với pip

```python
# SAI — Spread tính theo đơn vị giá, không phải pip
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pip")  # Sai! Hiển thị 0.00012 chứ không phải 1.2

# ĐÚNG — đổi sang pip
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pip")
```

### 2) Không tính Spread khi tính lợi nhuận

```python
# SAI — bỏ qua Spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Không tính đến Spread!

# ĐÚNG — Spread đã được tính vào
# Khi mua tại ASK và bán tại BID, Spread tự động trở thành chi phí
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Đã tính chi phí Spread
```

---

## Mẹo hữu ích

1. **Thay đổi theo thời điểm** — Spread tăng khi thanh khoản thấp (tin tức, lúc thị trường mở cửa/đóng cửa)

2. **Càng thấp càng tốt** — Spread EURUSD thường ở mức 0.5–2 pip

3. **Chi phí ẩn** — Spread được tính ở mỗi giao dịch, cả lúc vào và thoát lệnh

4. **Bất lợi cho scalping** — Spread cao khiến giao dịch ngắn hạn khó có lãi

5. **Dùng get_price_info()** — Lấy BID, ASK và Spread trong một lần gọi

---

## 📚 Xem thêm

- [get_bid](get_bid.md) - Lấy giá BID
- [get_ask](get_ask.md) - Lấy giá ASK
- [get_price_info](get_price_info.md) - Lấy BID, ASK và Spread cùng lúc
