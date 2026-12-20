# 取得 BID 價格 (`get_bid`)

> **Sugar 方法：** 回傳商品目前的 BID 價格。

**API 資訊：**

* **方法：** `sugar.get_bid(symbol)`
* **回傳：** BID 價格，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 交易商品（例如 "EURUSD"）。若為 None 則使用 default_symbol |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `bid` | `float` | 目前的 BID 價格 |

---

## 🏛️ 要點

* **它是什麼：** BID 價格 - 你可以 SELL 的價格（平多倉 / 開空倉）。
* **為什麼需要它：** 檢查目前的市場價格、計算進出場點。
* **記住：** BID < ASK 永遠成立（spread = ASK - BID）

---

## ⚡ 幕後原理

```
MT5Sugar.get_bid(symbol)
    ↓ 呼叫
MT5Service.get_symbol_tick(symbol)
    ↓ 呼叫
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 驗證商品，從 tick 擷取 bid 欄位
2. **Service 層：** 回傳 SymbolTick dataclass
3. **Account 層：** 以 gRPC 呼叫取得最後一筆 tick
4. **結果：** 目前的 BID 價格

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 使用時機

**平多倉** - 以 BID 價格賣出

**開空倉** - 空單的進場價格

**價格監控** - 追蹤目前的市場價格

**Spread 計算** - 比較 BID 與 ASK

**訂單驗證** - 檢查價格是否有利

---

## 🔗 使用範例

### 1) 取得目前的 BID 價格

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID：{bid:.5f}")
# 輸出：EURUSD BID：1.08530
```

---

### 2) 平多倉前檢查價格是否有利

```python
# 你在 1.08000 有一個多頭部位
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"已達目標！獲利：{profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"等待中... 目前獲利：{profit_pips:.1f} pips")
```

---

### 3) 計算 spread

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # 換算為 pips

print(f"BID：    {bid:.5f}")
print(f"ASK：    {ask:.5f}")
print(f"Spread：{spread:.1f} pips")
```

---

## 相關方法

**價格方法：**

* `get_ask()` - ASK 價格（買進價格）
* `get_spread()` - 以 points 表示的 Spread
* `get_price_info()` - 完整的價格資料（BID、ASK、spread、time）
* `wait_for_price()` - 等待價格更新

**BID vs ASK：**

```python
# BID = 你 SELL 的價格（平多倉、開空倉）
bid = await sugar.get_bid("EURUSD")

# ASK = 你 BUY 的價格（開多倉、平空倉）
ask = await sugar.get_ask("EURUSD")

# Spread = 經紀商的手續費
spread = ask - bid
```

---

## 常見陷阱

### 1) 在需要 ASK 時使用 BID

```python
# 錯誤 - 用 BID 開多頭部位
bid = await sugar.get_bid("EURUSD")
# 多頭部位以 ASK 開倉，而非 BID！

# 正確 - 開多倉請使用 ASK
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) 未指定商品

```python
# 錯誤 - 未設定預設商品
sugar = MT5Sugar(service)  # 無 default_symbol
bid = await sugar.get_bid()  # ValueError！

# 正確 - 指定商品或設定預設值
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # 可運作
# 或
bid = await sugar.get_bid("EURUSD")  # 永遠可運作
```

---

## 專家提示

1. **平多倉用 BID** - 你以 BID 價格賣出

2. **開空倉用 BID** - 空單以 BID 進場

3. **永遠低於 ASK** - BID + spread = ASK

4. **使用 get_price_info()** - 一次取得 BID、ASK、spread

5. **即時更新** - 價格每一個 tick 都會變化

---

## 📚 另請參閱

- [get_ask](get_ask.md) - 取得 ASK 價格
- [get_spread](get_spread.md) - 取得 bid-ask spread
- [get_price_info](get_price_info.md) - 一併取得 BID、ASK 與 spread
