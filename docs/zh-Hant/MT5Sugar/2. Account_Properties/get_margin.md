# 取得已使用保證金 (`get_margin`)

> **Sugar 方法：** 以一行回傳目前已使用的保證金（鎖定的資金）。

**API 資訊：**

* **方法：** `sugar.get_margin()`
* **回傳：** 已使用保證金，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_margin(self) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `margin` | `float` | 目前已使用的保證金 |

---

## 🏛️ 要點

* **它是什麼：** 你所有未平倉部位所鎖定的保證金總和。
* **為什麼需要它：** 在開新交易前檢查可用保證金、計算保證金比率。
* **公式：** 維持目前未平倉部位所需的保證金總額。

---

## ⚡ 幕後原理

```
MT5Sugar.get_margin()
    ↓ 呼叫
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ 呼叫
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 以 ACCOUNT_MARGIN 常數呼叫 service
2. **Service 層：** 以保證金的 property_id 呼叫 account
3. **Account 層：** 以特定的 property enum 發出 gRPC 呼叫
4. **結果：** 已使用保證金，型別為 float

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用時機

**交易前** - 檢查你是否有可用保證金可開新部位

**風險管理** - 監控保證金使用量與帳戶規模的比例

**保證金比率計算** - 計算 (Equity / Margin) * 100

**部位大小計算** - 確保不超出保證金限額

**多個部位** - 追蹤總保證金佔用量

---

## 🔗 使用範例

### 1) 基本用法

```python
margin = await sugar.get_margin()
print(f"已使用保證金：${margin:.2f}")
# 輸出：已使用保證金：$500.00
```

---

### 2) 交易前檢查可用保證金

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity：        ${equity:.2f}")
print(f"已使用保證金：   ${margin:.2f}")
print(f"可用保證金：   ${free_margin:.2f}")

if free_margin < 100:
    print("可用保證金不足以交易")
```

---

### 3) 計算保證金比率

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"保證金比率：{margin_level:.2f}%")

    if margin_level < 200:
        print("警告：保證金比率過低")
    elif margin_level < 100:
        print("危險：有強制平倉風險！")
else:
    print("沒有未平倉部位")
```

---

## 相關方法

**保證金相關方法：**

* `get_free_margin()` - 可用於交易的保證金
* `get_margin_level()` - 保證金比率百分比
* `get_equity()` - 目前的帳戶價值
* `calculate_required_margin()` - 計算計畫交易所需的保證金
* `get_account_info()` - 包含保證金在內的所有帳戶資料

**保證金計算：**

```python
# 手動計算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# 或使用專用方法
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## 常見陷阱

### 1) 將保證金與餘額混淆

```python
# 錯誤 - 保證金不是餘額
margin = await sugar.get_margin()
print(f"我有 ${margin:.2f}")  # 這是鎖定的，並非可用！

# 正確 - 使用餘額或 equity
balance = await sugar.get_balance()
print(f"餘額：${balance:.2f}")
```

### 2) 交易前未檢查保證金

```python
# 錯誤 - 未檢查保證金就開交易
ticket = await sugar.buy_market("EURUSD", 1.0)  # 可能失敗！

# 正確 - 先驗證可用保證金
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("保證金不足")
```

---

## 專家提示

1. **零保證金 = 沒有部位** - 當你沒有未平倉部位時，保證金為 0

2. **保證金隨槓桿變化** - 槓桿越低 = 所需保證金越多

3. **留意保證金比率** - 為安全起見，讓保證金比率維持在 200% 以上

4. **使用 get_free_margin()** - 比 equity - margin 的計算更簡單

5. **交易前先計算** - 使用 `calculate_required_margin()` 來規劃交易

---

## 📚 另請參閱

- [get_free_margin](get_free_margin.md) - 取得可用於交易的保證金
- [get_margin_level](get_margin_level.md) - 取得保證金比率百分比
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 計算交易所需的保證金
