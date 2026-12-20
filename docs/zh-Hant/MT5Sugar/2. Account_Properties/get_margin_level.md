# 取得保證金比率 (`get_margin_level`)

> **Sugar 方法：** 以一行回傳保證金比率百分比（Equity/Margin × 100）。

**API 資訊：**

* **方法：** `sugar.get_margin_level()`
* **回傳：** 保證金比率，型別為 `float`（百分比）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ 輸入 / 輸出

| 輸入 | 型別 | 說明 |
|-------|------|-------------|
| *無* | - | 不需要參數 |

| 輸出 | 型別 | 說明 |
|--------|------|-------------|
| `margin_level` | `float` | 保證金比率百分比 |

---

## 🏛️ 要點

* **它是什麼：** equity 對已使用保證金的比值，以百分比表示。
* **為什麼需要它：** 監控帳戶健康狀況並避免追繳保證金。
* **公式：** 保證金比率 = (Equity / 已使用保證金) × 100

---

## ⚡ 幕後原理

```
MT5Sugar.get_margin_level()
    ↓ 呼叫
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ 呼叫
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 終端機
```

**運作過程：**

1. **Sugar 層：** 以 ACCOUNT_MARGIN_LEVEL 常數呼叫 service
2. **Service 層：** 請求保證金比率 property
3. **Account 層：** 向終端機發出 gRPC 呼叫
4. **結果：** 來自 MT5 的預先計算保證金比率

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 使用時機

**風險監控** - 持續檢查帳戶安全性

**預防強制平倉** - 避免被迫平倉

**部位管理** - 決定何時平倉或減少部位

**交易限制** - 設定最低保證金比率門檻

**自動化系統** - 依比率觸發警示或動作

---

## 🔗 使用範例

### 1) 基本的保證金比率檢查

```python
margin_level = await sugar.get_margin_level()
print(f"保證金比率：{margin_level:.2f}%")

if margin_level < 200:
    print("警告：保證金比率過低")
# 輸出：保證金比率：450.00%
```

---

### 2) 以風險為基礎的部位管理

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("危急：即將強制平倉！")
    # 平掉虧損的部位
    await sugar.close_all_positions()
elif margin_level < 200:
    print("警告：降低曝險")
    # 平掉 50% 的部位
elif margin_level > 500:
    print("可安全交易")
```

---

### 3) 完整的保證金儀表板

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("保證金健康儀表板")
print("=" * 40)
print(f"Equity：        ${equity:>10,.2f}")
print(f"已使用保證金：   ${margin:>10,.2f}")
print(f"可用保證金：   ${free_margin:>10,.2f}")
print(f"保證金比率：  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "危險"
elif margin_level < 200:
    status = "警告"
else:
    status = "健康"

print(f"狀態：{status}")
```

---

## 相關方法

**保證金分析方法：**

* `get_equity()` - 帳戶總價值
* `get_margin()` - 已使用保證金
* `get_free_margin()` - 可用保證金
* `get_balance()` - 帳戶餘額
* `get_account_info()` - 一次取得所有帳戶資料

**理解保證金比率：**
```python
# 手動計算
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# 或直接從 MT5 取得
margin_level = await sugar.get_margin_level()

# 兩者應該相符
```

---

## 常見陷阱

### 1) 不了解保證金比率門檻

```python
# 錯誤 - 不知道經紀商的限制
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("需要平倉")  # 太遲了！

# 正確 - 及早行動
if margin_level < 200:
    print("現在就降低曝險")
elif margin_level < 100:
    print("危急：立即平倉")
```

### 2) 忽略零保證金的情況

```python
# 錯誤 - 沒有部位時會除以零
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # 若 margin = 0 則發生錯誤！

# 正確 - 使用 get_margin_level() 或先檢查
margin_level = await sugar.get_margin_level()
# 或手動並加上檢查：
level = (equity / margin * 100) if margin > 0 else 0
```

---

## 專家提示

1. **經紀商門檻** - 典型的強制平倉比率：20-50%，追繳保證金：80-100%

2. **持續監控** - 在實盤交易中，每隔幾分鐘檢查一次

3. **設定警示** - 在 200%、150%、100% 觸發警告

4. **及早行動** - 別等到追繳保證金 - 在 200% 時就減少部位

5. **零 = 沒有部位** - 當你沒有未平倉部位時，保證金比率為 0

---

## 📚 另請參閱

- [get_margin](get_margin.md) - 取得已使用保證金
- [get_free_margin](get_free_margin.md) - 取得可用於交易的保證金
- [get_equity](get_equity.md) - 取得 equity（餘額 + 浮動 P/L）
