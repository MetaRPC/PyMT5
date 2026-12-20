# Balance 屬性 (`balance`)

> **非同步屬性：** `get_balance()` 的替代語法。

**API 資訊：**

* **屬性：** `await sugar.balance`
* **回傳：** 目前的餘額，型別為 `float`
* **層級：** HIGH (MT5Sugar)

---

## 屬性簽章

```python
@property
async def balance(self) -> float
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

* **它是什麼：** 用於取得餘額的 Python 屬性語法。
* **為什麼使用它：** 比 `get_balance()` 更簡潔、更符合 Python 風格的語法。
* **差異：** `await sugar.balance` vs `await sugar.get_balance()` - 兩者完全相同。

---

## ⚡ 幕後原理

```
await sugar.balance
    ↓ 內部呼叫
sugar.get_balance()
    ↓ 呼叫
MT5Service.get_account_summary()
    ↓ 呼叫
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 終端機
```

**運作過程：**

1. **屬性：** 轉發至 `get_balance()` 方法
2. **相同的呼叫鏈：** 與直接呼叫 `get_balance()` 完全相同

**相關檔案：**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## 使用時機

**更簡潔的語法** - 當你偏好屬性風格時

**快速存取** - 檢查餘額的程式碼較短

**符合 Python 風格的程式碼** - 更自然的 Python 語法

---

## 🔗 使用範例

### 1) 屬性語法 vs 方法語法

```python
# 使用屬性（較簡潔）
balance = await sugar.balance
print(f"餘額：${balance:.2f}")

# 使用方法（傳統）
balance = await sugar.get_balance()
print(f"餘額：${balance:.2f}")

# 兩者完全相同
```

---

### 2) 用於運算式中

```python
# 屬性語法看起來更簡潔
if await sugar.balance < 1000:
    print("餘額偏低")

# 相較於方法語法
if await sugar.get_balance() < 1000:
    print("餘額偏低")
```

---

### 3) 一起使用多個屬性

```python
# 使用屬性非常簡潔
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"餘額：${balance:.2f}")
print(f"Equity： ${equity:.2f}")
print(f"獲利： ${profit:+.2f}")
```

---

## 相關屬性

**其他非同步屬性：**

* `equity` - 目前的 equity
* `margin` - 已使用保證金
* `free_margin` - 可用保證金
* `margin_level` - 保證金比率 %
* `profit` - 浮動獲利/虧損

**等效方法：**

* `get_balance()` - 結果相同，語法不同
* `get_account_info()` - 一次取得所有帳戶資料

---

## 常見陷阱

### 1) 忘記 await

```python
# 錯誤 - 缺少 await
balance = sugar.balance  # 回傳 coroutine！

# 正確 - 務必 await 屬性
balance = await sugar.balance
```

### 2) 嘗試設定屬性

```python
# 錯誤 - 屬性為唯讀
sugar.balance = 10000  # 不允許！

# 屬性僅供「讀取」
balance = await sugar.balance  # 正確
```

---

## 專家提示

1. **選擇你的風格** - 屬性 vs 方法 - 兩者運作完全相同

2. **仍為非同步** - 必須像方法一樣 await 屬性

3. **唯讀** - 無法透過屬性設定值

4. **IDE 支援** - 屬性會出現在自動完成中

5. **使用 get_account_info()** - 取得多個值時更有效率

---

## 📚 另請參閱

- [get_balance](get_balance.md) - 以方法風格存取餘額
- [get_equity](get_equity.md) - 取得 equity（餘額 + 浮動 P/L）
