# 取得 Spread (`get_spread`)

> **Sugar 方法：** 以價格單位回傳目前的 spread（ASK - BID）。

**API 資訊：**

* **方法：** `sugar.get_spread(symbol)`
* **回傳：** Spread，型別為 `float`（以價格單位計，非 pips）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 交易商品（例如 "EURUSD"）。若為 None 則使用 default_symbol |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `spread` | `float` | 目前的 spread（ASK - BID），以價格單位計 |

---

## 🏛️ 要點

* **它是什麼：** Spread = ASK - BID，經紀商每筆交易收取的費用。
* **為什麼需要它：** 評估交易成本、選擇低 spread 的時段。
* **公式：** Spread (pips) = (ASK - BID) × 10000（以 EURUSD 為例）

---

## ⚡ 幕後原理

```
MT5Sugar.get_spread(symbol)
    ↓ 呼叫
MT5Service.get_symbol_tick(symbol)
    ↓ 呼叫
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 終端機
```

**計算：** Sugar 層計算 `tick.ask - tick.bid`

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 使用時機

**成本分析** - 了解交易費用

**交易時機** - 選擇低 spread 的時段

**經紀商比較** - 比較成交成本

**剝頭皮** - 對短線策略至關重要

**風險計算** - 將 spread 納入 P/L 考量

---

## 🔗 使用範例

### 1) 檢查目前的 spread

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # 換算為 pips

print(f"EURUSD Spread：{spread:.5f}")
print(f"Spread (pips)：{spread_pips:.1f}")
# 輸出：Spread (pips)：1.2
```

---

### 2) 交易前等待低 spread

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"好的 spread：{spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread 太高：{spread_pips:.1f} pips - 等待中")
```

---

### 3) 計算損益兩平價格

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# 以 ASK 買進後，價格必須上漲一個 spread 才能損益兩平
breakeven = ask + spread

print(f"進場 (ASK)：  {ask:.5f}")
print(f"Spread：       {spread:.5f}")
print(f"損益兩平：   {breakeven:.5f}")
print(f"須移動：    {spread * 10000:.1f} pips 才能獲利")
```

---

## 相關方法

**價格方法：**

* `get_bid()` - BID 價格
* `get_ask()` - ASK 價格
* `get_price_info()` - 包含 spread 在內的完整價格資料
* `get_symbol_info()` - 包含典型 spread 在內的商品參數

**手動計算：**

```python
# 此方法會自動回傳這個值：
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# 或直接使用 get_spread()：
spread = await sugar.get_spread("EURUSD")
```

---

## 常見陷阱

### 1) 將價格單位與 pips 混淆

```python
# 錯誤 - spread 以價格單位計，而非 pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread：{spread} pips")  # 錯誤！顯示 0.00012，而非 1.2

# 正確 - 換算為 pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread：{spread_pips:.1f} pips")
```

### 2) 在獲利計算中未計入 spread

```python
# 錯誤 - 忽略 spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # 未計入 spread！

# 正確 - spread 已自動計入
# 當你以 ASK 買進、以 BID 賣出時，spread 即為自動產生的成本
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # 已含 spread 成本
```

---

## 專家提示

1. **隨時段變化** - 流動性低時（新聞、開/收盤）spread 會擴大

2. **越低越好** - 典型的 EURUSD spread：0.5-2 pips

3. **隱藏成本** - 每筆交易的進場與出場都要付 spread

4. **剝頭皮殺手** - 高 spread 會使短線交易無法獲利

5. **使用 get_price_info()** - 一次呼叫取得 BID、ASK 與 spread

---

## 📚 另請參閱

- [get_bid](get_bid.md) - 取得 BID 價格
- [get_ask](get_ask.md) - 取得 ASK 價格
- [get_price_info](get_price_info.md) - 一併取得 BID、ASK 與 spread
