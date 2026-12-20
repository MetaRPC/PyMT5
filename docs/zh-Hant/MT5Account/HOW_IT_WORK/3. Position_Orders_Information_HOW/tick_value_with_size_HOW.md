## tick_value_with_size — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `tick_value_with_size()` 取得**商品的 tick 值與 tick 大小**，並運用這些資料來**計算在給定最大虧損下可接受的 Stop Loss 距離**。

此方法作為商品市場參數的來源，而所有風險計算都在使用者程式碼端執行。

---

## 方法簽章

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* 接受一份商品清單（即使只需要一個）
* 回傳 tick 值與 tick 大小參數
* 不執行任何風險或 SL 計算

---

## 🧩 程式碼範例 — 計算 Stop Loss 距離

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """計算給定最大虧損下的最大 SL 距離"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"找不到商品 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 計算可接受的 pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} 的 Stop Loss 計算：")
    print(f"  數量：{lots} lots")
    print(f"  最大虧損：${max_loss:.2f}")
    print(f"  每 pip 的獲利：${profit_per_pip:.2f}")
    print(f"  最大 SL 距離：{max_pips:.1f} pips")

    return max_pips
```

此範例示範建構於市場資料之上的完整使用者層級 Stop Loss 參數計算。

---

## 🟢 詳細說明

---

### 1️⃣ 取得商品的 tick 參數

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

在此步驟中：

* 執行一個非同步請求
* 伺服器回傳商品參數
* 資料以 `symbol_tick_size_infos` 清單形式送達

此方法並不知道這些數值將如何被使用。

---

### 2️⃣ 檢查商品資料是否存在

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"找不到商品 {symbol}")
```

這是使用者層級的保護：

* 檢查伺服器是否回傳了資料
* 若資料缺漏則停止計算

---

### 3️⃣ 擷取商品資料

```python
info = data.symbol_tick_size_infos[0]
```

每個元素包含：

* `TradeTickValue` — 一個 tick 的值
* tick 大小與合約參數

使用者選擇要使用哪些欄位。

---

### 4️⃣ 計算 pip 值

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

業務邏輯從此處開始：

* 縮放 tick 值
* 計入以 lots 計的部位數量
* 使用關於 pip 大小的假設

API 不執行此計算。

---

### 5️⃣ 計算可接受的 Stop Loss 距離

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

在此步驟中：

* 將最大可接受虧損換算成 pips
* 加入防範除以零的保護

這完全是使用者層級的決策。

---

### 6️⃣ 輸出與回傳結果

```python
return max_pips
```

此函式回傳一個已解讀的數值，可供交易決策使用。

---

## 底層方法的作用

明確的職責邊界：

**`tick_value_with_size()`**：

* 回傳 tick 值與大小參數
* 不知道部位數量
* 不知道可接受的風險
* 不計算 Stop Loss

**使用者程式碼**：

* 設定數量與風險
* 執行所有計算
* 做出交易決策

---

## 摘要

此範例說明了一個基本的風險模式：

> **取得市場參數 → 計算風險 → 決定交易價位**

`tick_value_with_size()` 方法提供來源資料，而所有風險管理邏輯都在使用者端實作。
