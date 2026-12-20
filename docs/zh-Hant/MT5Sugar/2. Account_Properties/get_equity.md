# 取得帳戶 Equity (`get_equity`)

> **Sugar 方法：** 以一行回傳目前的 equity（餘額 + 浮動 P/L）。

**API 資訊：**

* **方法：** `sugar.get_equity()`
* **回傳：** 目前的 equity，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_equity(self) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `equity` | `float` | 目前的 equity（餘額 + 浮動獲利） |

---

## 🏛️ 要點

* **它是什麼：** 目前的帳戶價值，包含未平倉部位的浮動獲利/虧損。
* **為什麼需要它：** 即時的帳戶價值、保證金比率計算、風險管理。
* **公式：** Equity = 餘額 + 浮動獲利 - 浮動虧損

---

## ⚡ 幕後原理

```
MT5Sugar.get_equity()
    ↓ 呼叫
MT5Service.get_account_summary()
    ↓ 呼叫
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 簡單的非同步方法擷取 equity 欄位
2. **Service 層：** 回傳 AccountSummary dataclass
3. **Account 層：** 向終端機發出 gRPC 呼叫
4. **結果：** 餘額 + 所有未平倉部位的 P/L

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 使用時機

**風險管理** - 計算保證金比率與可用資金

**部位監控** - 追蹤即時的帳戶價值

**預防強制平倉** - 監控 equity 以避免追繳保證金

**績效追蹤** - 查看包含未平倉交易的帳戶總價值

**交易前** - 驗證是否有足夠的 equity 開新部位

---

## 🔗 使用範例

### 1) 基本用法

```python
equity = await sugar.get_equity()
print(f"Equity：${equity:.2f}")
# 輸出：Equity：$10250.50
```

---

### 2) 比較 balance 與 equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"餘額：      ${balance:.2f}")
print(f"Equity：       ${equity:.2f}")
print(f"浮動 P/L： ${floating_pl:+.2f}")

# 輸出：
# 餘額：      $10000.00
# Equity：       $10250.50
# 浮動 P/L： +$250.50
```

---

### 3) 監控保證金比率

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity：        ${equity:.2f}")
    print(f"保證金：        ${margin:.2f}")
    print(f"保證金比率：  {margin_level:.2f}%")

    if margin_level < 100:
        print("警告：保證金比率過低！")
```

---

## 相關方法

**帳戶價值方法：**

* `get_balance()` - 不含未平倉部位的餘額
* `get_floating_profit()` - 僅未平倉部位的 P/L
* `get_margin()` - 已使用保證金
* `get_margin_level()` - 保證金比率百分比
* `get_account_info()` - 一次取得所有帳戶資料

**關鍵差異：**
```python
# Balance：你一開始擁有的 + 已平倉交易
balance = await sugar.get_balance()

# Equity：餘額 + 浮動 P/L（實況檢核）
equity = await sugar.get_equity()

# 兩者的差額即為你未平倉部位的 P/L
floating = equity - balance
```

---

## 常見陷阱

### 1) 在保證金檢查時使用餘額而非 equity

```python
# 錯誤 - 餘額未反映未平倉部位
balance = await sugar.get_balance()
if balance < 1000:
    print("資金不足")  # 可能是錯的！

# 正確 - equity 顯示真實的帳戶價值
equity = await sugar.get_equity()
if equity < 1000:
    print("資金不足")  # 準確的檢查
```

### 2) 未考量浮動虧損

```python
# 錯誤 - 只檢查餘額
balance = await sugar.get_balance()
print(f"我有 ${balance:.2f}")  # 若部位在虧損則會誤導

# 正確 - 檢查 equity 以反映實況
equity = await sugar.get_equity()
print(f"實際價值：${equity:.2f}")  # 顯示真實狀況
```

---

## 專家提示

1. **Equity 才是實況** - 目前的帳戶價值一律使用 equity

2. **保證金比率公式** - (Equity / Margin) * 100

3. **留意強制平倉** - 當保證金比率低於門檻（通常為 20-50%）時，經紀商會平掉部位

4. **使用 get_account_info()** - 一次取得 equity、balance、margin

5. **追蹤 equity 變化** - 持續監控 equity 以衡量績效

---

## 📚 另請參閱

- [get_balance](get_balance.md) - 取得目前的帳戶餘額
- [get_floating_profit](get_floating_profit.md) - 取得目前的浮動獲利/虧損
- [get_margin_level](get_margin_level.md) - 取得保證金比率百分比
