# 取得浮動獲利 (`get_floating_profit`)

> **Sugar 方法：** 回傳所有未平倉部位的未實現 P/L 總計。

**API 資訊：**

* **方法：** `sugar.get_floating_profit()`
* **回傳：** 浮動獲利/虧損，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `profit` | `float` | 浮動獲利（正值）或虧損（負值）總計 |

---

## 🏛️ 要點

* **它是什麼：** 所有未平倉部位的未實現獲利/虧損總和。
* **為什麼需要它：** 不必平倉即可追蹤即時績效。
* **公式：** 浮動 P/L = Equity - 餘額

---

## ⚡ 幕後原理

```
MT5Sugar.get_floating_profit()
    ↓ 呼叫
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ 呼叫
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 以 ACCOUNT_PROFIT 常數呼叫 service
2. **Service 層：** 向 account 請求 profit property
3. **Account 層：** 向終端機發出 gRPC 呼叫
4. **結果：** 所有未平倉部位的 P/L 總和，隨每一次 tick 更新

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用時機

**績效追蹤** - 不必平倉即可監控獲利

**風險管理** - 檢查虧損是否超出限額

**獲利了結決策** - 決定何時平掉獲利部位

**停損監控** - 追蹤虧損是否在可接受範圍內

**儀表板顯示** - 顯示即時的帳戶 P/L

---

## 🔗 使用範例

### 1) 基本的浮動 P/L 檢查

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"獲利：+${profit:.2f}")
else:
    print(f"虧損：${profit:.2f}")

# 輸出：獲利：+$125.50
```

---

### 2) 追蹤績效相對於餘額

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# 驗證：equity 應等於 balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"起始餘額：${balance:.2f}")
print(f"浮動 P/L：     ${floating_pl:+.2f}")
print(f"目前 Equity：   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"報酬：           {profit_percent:+.2f}%")
```

---

### 3) 風險管理 - 超過虧損限額就平倉

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"餘額：      ${balance:.2f}")
print(f"浮動 P/L： ${floating_pl:+.2f}")
print(f"最大虧損：     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("超過虧損限額 - 平倉所有部位")
    await sugar.close_all_positions()
```

---

## 相關方法

**P/L 追蹤方法：**

* `get_balance()` - 起始資金 + 已平倉交易
* `get_equity()` - 餘額 + 浮動 P/L
* `get_total_profit()` - get_floating_profit() 的別名
* `get_profit_by_symbol()` - 特定商品的 P/L
* `get_profit()` - 指定期間的歷史獲利

**P/L 之間的關係：**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# 以下兩者等價：
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## 常見陷阱

### 1) 混淆浮動獲利與已實現獲利

```python
# 錯誤 - 浮動獲利「尚未」實現
floating_pl = await sugar.get_floating_profit()
print(f"我賺了 ${floating_pl:.2f}")  # 還沒！

# 正確 - 只有在部位平倉後才算
balance_before = await sugar.get_balance()
# ... 平掉部位 ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"已實現獲利：${realized_profit:.2f}")
```

### 2) 未處理負值

```python
# 錯誤 - 假設獲利永遠為正
profit = await sugar.get_floating_profit()
print(f"獲利：${profit:.2f}")  # 若為負值會造成混淆！

# 正確 - 明確顯示正負號
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"獲利：+${profit:.2f}")
else:
    print(f"虧損：${profit:.2f}")
```

---

## 專家提示

1. **即時更新** - 浮動 P/L 會隨每一次價格 tick 變化

2. **平倉前並未實現** - 浮動獲利可能在平倉前就消失

3. **用於監控** - 可追蹤，但別依賴它做決策

4. **Equity 公式** - Equity = 餘額 + 浮動 P/L（永遠成立）

5. **特定商品追蹤** - 針對個別商品請使用 `get_profit_by_symbol()`

---

## 📚 另請參閱

- [get_equity](get_equity.md) - 取得 equity（餘額 + 浮動 P/L）
- [get_balance](get_balance.md) - 取得目前的帳戶餘額
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - 取得特定商品的獲利
