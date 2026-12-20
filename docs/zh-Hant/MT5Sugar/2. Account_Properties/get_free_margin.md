# 取得可用保證金 (`get_free_margin`)

> **Sugar 方法：** 以一行回傳可用於新部位的保證金。

**API 資訊：**

* **方法：** `sugar.get_free_margin()`
* **回傳：** 可用保證金，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `free_margin` | `float` | 可用於交易的保證金 |

---

## 🏛️ 要點

* **它是什麼：** Equity 減去已使用保證金 - 可用於開新部位的資金。
* **為什麼需要它：** 在開交易前驗證你是否有足夠的保證金。
* **公式：** 可用保證金 = Equity - 已使用保證金

---

## ⚡ 幕後原理

```
MT5Sugar.get_free_margin()
    ↓ 呼叫
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ 呼叫
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 以 ACCOUNT_MARGIN_FREE 常數呼叫 service
2. **Service 層：** 向 account 請求特定的 property
3. **Account 層：** 以 property enum 發出 gRPC 呼叫
4. **結果：** 由 MT5 計算出的可用保證金

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用時機

**交易前** - 在開新部位前務必檢查

**部位大小計算** - 計算最大安全交易量

**風險管理** - 確保有足夠的保證金緩衝

**多筆訂單** - 為計畫交易驗證保證金

**預防失敗** - 避免「資金不足」的錯誤

---

## 🔗 使用範例

### 1) 開部位前檢查

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("保證金不足以交易")
    return

# 可安全繼續
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) 計算最大部位大小

```python
free_margin = await sugar.get_free_margin()
# 假設 1 lot 約需 1000 保證金
max_lots = free_margin / 1000

print(f"可用保證金：  ${free_margin:.2f}")
print(f"最大 Lots：     {max_lots:.2f}")

# 更好：使用 calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) 監控保證金健康狀況

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity：       ${equity:.2f}")
print(f"已使用保證金：  ${margin:.2f}")
print(f"可用保證金：  ${free_margin:.2f}")
print(f"保證金比率： {margin_level:.0f}%")

if free_margin < 500:
    print("警告：可用保證金過低！")
```

---

## 相關方法

**保證金相關方法：**

* `get_margin()` - 目前已使用的保證金
* `get_equity()` - 帳戶總價值
* `get_margin_level()` - 保證金比率百分比
* `calculate_required_margin()` - 計算計畫交易所需的保證金
* `can_open_position()` - 驗證交易是否可行

**保證金檢查模式：**
```python
# 手動檢查
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # 可安全交易
    pass

# 或使用輔助方法
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## 常見陷阱

### 1) 交易前未檢查保證金

```python
# 錯誤 - 未檢查保證金就交易
ticket = await sugar.buy_market("EURUSD", 1.0)  # 可能失敗！

# 正確 - 先驗證可用保證金
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # 概略估計
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) 使用過時的保證金數值

```python
# 錯誤 - 檢查一次後重複使用
free_margin = await sugar.get_free_margin()
# ... 稍後 ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # 保證金可能已變動！

# 正確 - 每次交易前都檢查
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## 專家提示

1. **務必檢查** - 未驗證可用保證金前絕不交易

2. **使用 calculate_required_margin()** - 比概略估計更準確

3. **保留緩衝** - 不要用掉 100% 的可用保證金（保留 20-30% 安全空間）

4. **保證金會變動** - 可用保證金會隨每一次價格 tick 更新

5. **使用 can_open_position()** - 將保證金檢查與其他驗證結合在一起

---

## 📚 另請參閱

- [get_margin](get_margin.md) - 取得已使用保證金
- [get_margin_level](get_margin_level.md) - 取得保證金比率百分比
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 計算交易所需的保證金
