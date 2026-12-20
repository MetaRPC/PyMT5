# 取得帳戶餘額 (`get_balance`)

> **Sugar 方法：** 以一行回傳目前的帳戶餘額。

**API 資訊：**

* **方法：** `sugar.get_balance()`
* **回傳：** 目前的餘額，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_balance(self) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `balance` | `float` | 目前的帳戶餘額 |

---

## 🏛️ 要點

* **它是什麼：** 取得你的帳戶餘額 - 在考量未平倉部位之前你擁有的資金。
* **為什麼需要它：** 檢查可用資金、計算風險金額、交易前驗證。
* **合理性檢查：** 餘額 <= Equity（equity 包含浮動 P/L）。

---

## ⚡ 幕後原理

此方法展示三層架構的實際運作：

```
MT5Sugar.get_balance()
    ↓ 呼叫
MT5Service.get_account_summary()
    ↓ 呼叫
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 簡單的非同步方法，無參數
2. **Service 層：** 呼叫 `account_summary()` 並從 AccountSummary dataclass 擷取 `balance` 欄位
3. **Account 層：** 向 MT5 終端機發出 gRPC 呼叫，回傳 protobuf Data 物件
4. **結果：** 乾淨、可直接使用的 float 值

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 使用時機

**交易前** - 檢查你是否有足夠資金

**風險計算** - 根據餘額計算部位大小

**監控** - 追蹤帳戶價值

**報告** - 產生帳戶報告

**驗證** - 確保有足夠的交易資金

---

## 🔗 使用範例

### 1) 基本用法

```python
balance = await sugar.get_balance()
print(f"餘額：${balance:.2f}")
# 輸出：餘額：$10000.00
```

---

### 2) 交易前檢查

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("餘額不足以交易")
    return

print("餘額足夠 - 繼續進行交易")
```

---

### 3) 計算風險金額

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"餘額：     ${balance:.2f}")
print(f"風險 (2%)：   ${risk_amount:.2f}")

# 更好：使用 calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lot 大小：    {lot_size:.2f}")
```

---

## 相關方法

**其他餘額方法：**

* `get_equity()` - 餘額 + 浮動 P/L
* `get_margin()` - 已使用保證金
* `get_free_margin()` - 可用於交易的保證金
* `get_floating_profit()` - 目前的浮動獲利/虧損
* `get_account_info()` - 一次取得所有帳戶資料

**建議模式：**

```python
# 與其個別呼叫 get_balance、get_equity 等等：
account_info = await sugar.get_account_info()
# 現在你擁有：balance、equity、margin、free_margin、profit 等等。
```

---

## 常見陷阱

### 1) 混淆 Balance 與 Equity

```python
# 錯誤 - 在需要 Equity 時卻使用 Balance
balance = await sugar.get_balance()  # 不包含未平倉部位！

# 正確 - 使用 Equity 代表帳戶總價值
equity = await sugar.get_equity()  # 包含浮動 P/L
```

### 2) 未使用 await

```python
# 錯誤 - 忘記 await
balance = sugar.get_balance()  # 回傳 coroutine，而非 float！

# 正確 - 務必 await 非同步方法
balance = await sugar.get_balance()
```

---

## 專家提示

1. **使用 get_account_info()** - 比呼叫多個方法更有效率

2. **以餘額計算風險** - 部位大小計算請使用餘額（而非 equity）

3. **交易前檢查** - 務必驗證餘額是否足夠

4. **追蹤變化** - 監控餘額以衡量績效

5. **Equity 才是實況** - Balance 是歷史值，Equity 是目前值

---

## 📚 另請參閱

- [get_equity](get_equity.md) - 取得 equity（餘額 + 浮動 P/L）
- [get_account_info](get_account_info.md) - 一次取得所有帳戶資料
