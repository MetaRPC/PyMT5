# Lấy giá BID (`get_bid`)

> **Phương thức Sugar:** Trả về giá BID hiện tại của một mã giao dịch.

**Thông tin API:**

* **Phương thức:** `sugar.get_bid(symbol)`
* **Giá trị trả về:** Giá BID dưới dạng `float`
* **Tầng:** HIGH (MT5Sugar)

---

## Chữ ký phương thức

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Đầu vào / Đầu ra

| Đầu vào | Kiểu | Mô tả |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Mã giao dịch (ví dụ: "EURUSD"). Nếu là None thì dùng default_symbol |

| Đầu ra | Kiểu | Mô tả |
|--------|------|-------------|
| `bid` | `float` | Giá BID hiện tại |

---

## 🏛️ Nội dung chính

* **Đây là gì:** Giá BID — mức giá bạn có thể SELL (đóng vị thế mua / mở vị thế bán).
* **Vì sao cần dùng:** Kiểm tra giá thị trường hiện tại và tính điểm vào/thoát lệnh.
* **Cần nhớ:** BID luôn nhỏ hơn ASK (Spread = ASK − BID).

---

## ⚡ Cơ chế bên trong

```
MT5Sugar.get_bid(symbol)
    ↓ gọi
MT5Service.get_symbol_tick(symbol)
    ↓ gọi
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Điều gì xảy ra:**

1. **tầng Sugar:** Xác thực mã giao dịch và lấy trường Bid từ tick
2. **tầng Service:** Trả về dataclass SymbolTick
3. **tầng Account:** Gửi lời gọi gRPC để lấy tick mới nhất
4. **Kết quả:** Giá BID hiện tại

**Tệp liên quan:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Tài khoản: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Khi nào nên dùng

**Đóng vị thế mua** — Bán tại giá BID

**Mở vị thế bán** — Giá vào vị thế bán

**Theo dõi giá** — Theo dõi giá thị trường hiện tại

**Tính Spread** — So sánh BID và ASK

**Xác minh lệnh** — Kiểm tra giá có thuận lợi hay không

---

## 🔗 Ví dụ sử dụng

### 1) Lấy giá BID hiện tại

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Kết quả: EURUSD BID: 1.08530
```

---

### 2) Kiểm tra giá có thuận lợi trước khi đóng vị thế mua

```python
# Bạn đang có vị thế mua tại 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Đã đạt mục tiêu! Lợi nhuận: {profit_pips:.1f} pip")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Đang chờ... Lợi nhuận hiện tại: {profit_pips:.1f} pip")
```

---

### 3) Tính Spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Convert to pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pip")
```

---

## Phương thức liên quan

**Các phương thức về giá:**

* `get_ask()` - Giá ASK (giá mua)
* `get_spread()` - Spread tính theo point
* `get_price_info()` - Dữ liệu giá đầy đủ (BID, ASK, Spread, thời gian)
* `wait_for_price()` - Chờ cập nhật giá

**BID và ASK:**

```python
# BID = giá bạn bán ra (đóng vị thế mua, mở vị thế bán)
bid = await sugar.get_bid("EURUSD")

# ASK = giá bạn mua vào (mở vị thế mua, đóng vị thế bán)
ask = await sugar.get_ask("EURUSD")

# Spread = phí nhà môi giới thu
spread = ask - bid
```

---

## Lỗi thường gặp

### 1) Dùng BID trong khi cần ASK

```python
# SAI — dùng BID để mở vị thế mua
bid = await sugar.get_bid("EURUSD")
# Vị thế mua được mở tại ASK, không phải BID!

# ĐÚNG — dùng ASK để mở vị thế mua
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Không chỉ định mã giao dịch

```python
# SAI — chưa đặt mã giao dịch mặc định
sugar = MT5Sugar(service)  # Chưa đặt default_symbol
bid = await sugar.get_bid()  # ValueError!

# ĐÚNG — chỉ định mã giao dịch hoặc đặt giá trị mặc định
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Works
# HOẶC
bid = await sugar.get_bid("EURUSD")  # Always works
```

---

## Mẹo hữu ích

1. **Dùng BID để đóng vị thế mua** — Bạn bán tại giá BID

2. **Dùng BID để mở vị thế bán** — Lệnh vị thế bán vào tại BID

3. **Luôn thấp hơn ASK** — BID + Spread = ASK

4. **Dùng get_price_info()** — Lấy BID, ASK và Spread cùng lúc

5. **Cập nhật theo thời gian thực** — Giá thay đổi theo từng tick

---

## 📚 Xem thêm

- [get_ask](get_ask.md) - Lấy giá ASK
- [get_spread](get_spread.md) - Lấy chênh lệch Bid-Ask
- [get_price_info](get_price_info.md) - Lấy BID, ASK và Spread cùng lúc
