# Lấy giá ASK (`get_ask`)

> **Phương thức Sugar:** Trả về giá ASK hiện tại của một mã giao dịch.

**Thông tin API:**

* **Phương thức:** `sugar.get_ask(symbol)`
* **Giá trị trả về:** Giá ASK dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Mã giao dịch (ví dụ: "EURUSD"). Nếu là None thì dùng default_symbol |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `ask` | `float` | Giá ASK hiện tại |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Giá ASK — mức giá bạn có thể BUY (mở vị thế mua / đóng vị thế bán).
* **Vì sao cần dùng:** Mở vị thế mua, đóng vị thế bán và kiểm tra giá khớp lệnh.
* **Cần nhớ:** ASK luôn lớn hơn BID (bạn trả Spread).

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_ask(symbol)
    ↓ gọi
MT5Service.get_symbol_tick(symbol)
    ↓ gọi
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Khi nào nên dùng

**Mở vị thế mua** — Mua tại giá ASK

**Đóng vị thế bán** — Giá thoát vị thế bán

**Tính chi phí vào lệnh** — ASK + Spread

**Theo dõi Spread** — ASK − BID

**Xác minh lệnh** — Kiểm tra giá có thuận lợi hay không

---

## 🔗 Ví dụ sử dụng

### 1) Mở vị thế mua tại giá ASK hiện tại

```python
ask = await sugar.get_ask("EURUSD")
print(f"Đang mở vị thế mua tại ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Vị thế được mở tại giá ASK
```

---

### 2) Tính tổng chi phí vào lệnh có tính Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Chi phí: ASK + Spread = {ask:.5f}")
```

---

### 3) Chờ giá ASK thuận lợi

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Giá tốt! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Phương thức liên quan

**Các phương thức về giá:**

* `get_bid()` - Giá BID (giá bán)
* `get_spread()` - Spread tính theo point
* `get_price_info()` - Dữ liệu giá đầy đủ
* `wait_for_price()` - Chờ cập nhật giá

**Mối quan hệ giữa các mức giá:**
```python
# ASK = giá bạn mua vào
ask = await sugar.get_ask("EURUSD")

# BID = giá bạn bán ra
bid = await sugar.get_bid("EURUSD")

# Luôn đúng:
assert ask > bid
```

---

## Lỗi thường gặp

### 1) Dùng ASK trong khi cần BID

```python
# SAI — dùng ASK để đóng vị thế mua
ask = await sugar.get_ask("EURUSD")
# Vị thế mua được đóng tại BID, không phải ASK!

# ĐÚNG — đóng vị thế mua tại BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Quên tính chi phí Spread

```python
# SAI — không tính Spread
ask = await sugar.get_ask("EURUSD")
# Để hòa vốn, giá phải di chuyển ít nhất bằng Spread!

# ĐÚNG — tính đến Spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Cần {spread_pips:.1f} pip chỉ để hòa vốn")
```

---

## Mẹo hữu ích

1. **Dùng ASK để mở vị thế mua** — Bạn mua tại giá ASK

2. **Dùng ASK để đóng vị thế bán** — Lệnh vị thế bán thoát tại ASK

3. **Luôn cao hơn BID** — ASK = BID + Spread

4. **Spread là chi phí giao dịch** — Giá phải vượt qua Spread thì mới có lời

5. **Dùng get_price_info()** — Lấy BID và ASK cùng lúc

---

## 📚 Xem thêm

- [get_bid](get_bid.md) - Lấy giá BID
- [get_spread](get_spread.md) - Lấy chênh lệch Bid-Ask
- [get_price_info](get_price_info.md) - Lấy BID, ASK và Spread cùng lúc
