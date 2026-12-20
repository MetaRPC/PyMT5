# 取得帳戶資訊 (`get_account_info`)

> **Sugar 方法：** 以結構化的 dataclass 回傳完整的帳戶資訊。

**API 資訊：**

* **方法：** `sugar.get_account_info()`
* **回傳：** 具有 10 個欄位的 `AccountInfo` dataclass
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | 完整的帳戶資訊 |

**AccountInfo 欄位：**

- `login` (int) - 帳號
- `balance` (float) - 帳戶餘額
- `equity` (float) - 目前的 equity
- `profit` (float) - 浮動 P/L
- `margin` (float) - 已使用保證金
- `free_margin` (float) - 可用保證金
- `margin_level` (float) - 保證金比率 %
- `leverage` (int) - 帳戶槓桿
- `currency` (str) - 帳戶貨幣
- `company` (str) - 經紀商名稱

---

## 🏛️ 要點

* **它是什麼：** 以單一方法一次取得「所有」帳戶資料。
* **為什麼需要它：** 比呼叫 10 個以上的個別方法更有效率。
* **優勢：** 一次 API 呼叫取代多次請求。

---

## ⚡ 幕後原理

```
MT5Sugar.get_account_info()
    ↓ 呼叫
MT5Service.get_account_summary()
    ↓ 呼叫多個
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf（內部 5 次呼叫）
AccountHelperService + AccountInformationService
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 呼叫 service，將結果包裝進 AccountInfo dataclass
2. **Service 層：** 進行 5 次內部 gRPC 呼叫，回傳 AccountSummary
3. **Account 層：** 結合 account_summary() + 4 次 account_info_double() 呼叫
4. **結果：** 單一 dataclass 內的完整帳戶快照

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## 使用時機

**帳戶儀表板** - 顯示所有帳戶指標

**風險檢查** - 一次驗證多個參數

**記錄** - 記錄完整的帳戶狀態

**決策** - 取用所有資料供交易邏輯使用

**效率** - 取代多次個別呼叫

---

## 🔗 使用範例

### 1) 一次取得所有帳戶資料

```python
info = await sugar.get_account_info()

print(f"帳戶：      {info.login}")
print(f"餘額：      ${info.balance:.2f}")
print(f"Equity：       ${info.equity:.2f}")
print(f"獲利：       ${info.profit:+.2f}")
print(f"可用保證金：  ${info.free_margin:.2f}")
print(f"保證金比率： {info.margin_level:.2f}%")
print(f"槓桿：     1:{info.leverage}")
print(f"貨幣：     {info.currency}")
```

---

### 2) 有效率 vs 無效率的做法

```python
# 無效率 - 6 次個別呼叫
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# 有效率 - 1 次呼叫取得全部
info = await sugar.get_account_info()
# 存取：info.balance、info.equity、info.margin 等等。
```

---

### 3) 完整的帳戶健康檢查

```python
info = await sugar.get_account_info()

print("=" * 50)
print("帳戶健康報告")
print("=" * 50)
print(f"經紀商：        {info.company}")
print(f"帳戶：       {info.login}")
print(f"貨幣：      {info.currency}")
print(f"槓桿：      1:{info.leverage}")
print("-" * 50)
print(f"餘額：       ${info.balance:>12,.2f}")
print(f"Equity：        ${info.equity:>12,.2f}")
print(f"獲利/虧損：   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"已使用保證金：   ${info.margin:>12,.2f}")
print(f"可用保證金：   ${info.free_margin:>12,.2f}")
print(f"保證金比率：  {info.margin_level:>11.2f}%")
print("=" * 50)

# 健康狀況評估
if info.margin_level < 100:
    status = "危急"
elif info.margin_level < 200:
    status = "警告"
elif info.free_margin < 100:
    status = "保證金偏低"
else:
    status = "健康"

print(f"狀態：{status}")
```

---

## 相關方法

**個別取值方法（較低效率）：**

* `get_balance()` - 僅餘額
* `get_equity()` - 僅 equity
* `get_margin()` - 僅保證金
* `get_free_margin()` - 僅可用保證金
* `get_margin_level()` - 僅保證金比率
* `get_floating_profit()` - 僅浮動 P/L

**最佳實務：**

```python
# 若你只需要 1-2 個值：
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# 若你需要 3 個以上的值：
info = await sugar.get_account_info()
# 使用 info.balance、info.equity、info.margin 等等。
```

---

## 常見陷阱

### 1) 一次呼叫就足夠時卻多次呼叫

```python
# 錯誤 - 浪費資源
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 次個別的 gRPC 往返！

# 正確 - 有效率
info = await sugar.get_account_info()
# 1 次呼叫，取用所有欄位
```

### 2) 未正確使用 dataclass

```python
# 錯誤 - 重新建立已經存在的東西
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# 直接使用 info 就好！

# 正確 - 照原樣使用 dataclass
info = await sugar.get_account_info()
print(f"餘額：${info.balance:.2f}")
print(f"Equity：${info.equity:.2f}")
```

---

## 專家提示

1. **用於儀表板** - 非常適合顯示完整的帳戶狀態

2. **快取以提升效率** - 若你需要多個欄位，呼叫一次後重複使用

3. **dataclass 的好處** - 型別提示、IDE 中的自動完成

4. **檢查保證金健康** - 使用 `margin_level` 與 `free_margin` 進行風險監控

5. **單次呼叫的優勢** - 比多次個別方法呼叫更有效率

---

## 📚 另請參閱

- [get_balance](get_balance.md) - 取得目前的帳戶餘額
- [get_equity](get_equity.md) - 取得 equity（餘額 + 浮動 P/L）
- [get_margin](get_margin.md) - 取得已使用保證金
