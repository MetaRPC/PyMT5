# 取得 ASK 價格 (`get_ask`)

> **Sugar 方法：** 回傳商品目前的 ASK 價格。

**API 資訊：**

* **方法：** `sugar.get_ask(symbol)`
* **回傳：** ASK 價格，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 交易商品（例如 "EURUSD"）。若為 None 則使用 default_symbol |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `ask` | `float` | 目前的 ASK 價格 |

---

## 🏛️ 要點

* **它是什麼：** ASK 價格 - 你可以 BUY 的價格（開多倉 / 平空倉）。
* **為什麼需要它：** 開多頭部位、平空頭部位、檢查成交價格。
* **記住：** ASK > BID 永遠成立（你要付出 spread）

---

## ⚡ 幕後原理

```
MT5Sugar.get_ask(symbol)
    ↓ 呼叫
MT5Service.get_symbol_tick(symbol)
    ↓ 呼叫
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 終端機
```

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 使用時機

**開多頭部位** - 以 ASK 價格買進

**平空頭部位** - 空單的出場價格

**計算進場成本** - ASK + spread

**Spread 監控** - ASK - BID

**訂單驗證** - 驗證價格是否有利

---

## 🔗 使用範例

### 1) 以目前的 ASK 開多頭部位

```python
ask = await sugar.get_ask("EURUSD")
print(f"以 ASK 開多倉：{ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# 部位以 ASK 價格開倉
```

---

### 2) 計算含 spread 的總進場成本

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID：    {bid:.5f}")
print(f"ASK：    {ask:.5f}")
print(f"Spread：{spread:.5f}")
print(f"成本：   ASK + spread = {ask:.5f}")
```

---

### 3) 等待有利的 ASK 價格

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"好價格！ASK：{ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## 相關方法

**價格方法：**

* `get_bid()` - BID 價格（賣出價格）
* `get_spread()` - 以 points 表示的 Spread
* `get_price_info()` - 完整的價格資料
* `wait_for_price()` - 等待價格更新

**價格之間的關係：**
```python
# ASK = 你 BUY 的價格
ask = await sugar.get_ask("EURUSD")

# BID = 你 SELL 的價格
bid = await sugar.get_bid("EURUSD")

# 永遠成立：
assert ask > bid
```

---

## 常見陷阱

### 1) 在需要 BID 時使用 ASK

```python
# 錯誤 - 用 ASK 平多倉
ask = await sugar.get_ask("EURUSD")
# 多頭部位以 BID 平倉，而非 ASK！

# 正確 - 以 BID 平多倉
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) 忘記 spread 成本

```python
# 錯誤 - 未計入 spread
ask = await sugar.get_ask("EURUSD")
# 要達到損益兩平，價格必須移動一個 spread 的幅度！

# 正確 - 將 spread 納入考量
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"光是達到損益兩平就需要 {spread_pips:.1f} pips")
```

---

## 專家提示

1. **開多倉用 ASK** - 你以 ASK 價格買進

2. **平空倉用 ASK** - 空單以 ASK 出場

3. **永遠高於 BID** - ASK = BID + spread

4. **Spread 是你的成本** - 必須克服 spread 才能獲利

5. **使用 get_price_info()** - 一併取得 BID 與 ASK

---

## 📚 另請參閱

- [get_bid](get_bid.md) - 取得 BID 價格
- [get_spread](get_spread.md) - 取得 bid-ask spread
- [get_price_info](get_price_info.md) - 一併取得 BID、ASK 與 spread
