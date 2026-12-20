## tick_value_with_size — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `tick_value_with_size()` 攞**商品嘅 tick 值同房 tick 大小**，再用呢啲資料**計算喺指定最大虧損下可接受嘅 Stop Loss 距離**。

呢個方法當商品市場參數來源，所有風險計算都喺使用者程式碼度做。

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

* 呢個方法係非同步，要用 `await` 呼叫
* 接受商品清單（就算只需要一個）
* 傳返 tick 值同房 tick 大小參數
* 唔做風險或者 SL 計算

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

呢個範例示範砌喺市場資料上面嘅完整使用者層級 Stop Loss 參數計算。

---

## 🟢 詳細說明

---

### 1️⃣ 攞商品 tick 參數

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

呢一步：

* 執行一個非同步請求
* 伺服器傳返商品參數
* 資料以 `symbol_tick_size_infos` 清單形式送到

呢個方法唔知呢啲數值點用。

---

### 2️⃣ 檢查商品資料係咪存在

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"找不到商品 {symbol}")
```

呢個係使用者層級保護：

* 檢查伺服器有冇傳返資料
* 資料缺漏就停止計算

---

### 3️⃣ 擷取商品資料

```python
info = data.symbol_tick_size_infos[0]
```

每個元素包含：

* `TradeTickValue` — 一個 tick 嘅值
* tick 大小同房合約參數

使用者揀要用邊啲欄位。

---

### 4️⃣ 計算 pip 值

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

業務邏輯由呢度開始：

* 縮放 tick 值
* 計入以 lots 計嘅部位數量
* 用關於 pip 大小嘅假設

API 唔做呢個計算。

---

### 5️⃣ 計算可接受 Stop Loss 距離

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

呢一步：

* 將最大可接受虧損換算成 pips
* 有防除以零保護

完全係使用者層級決定。

---

### 6️⃣ 輸出同房傳返結果

```python
return max_pips
```

呢個函式傳返已解讀數值，俾交易決定用。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`tick_value_with_size()`**：

* 傳返 tick 值同房大小參數
* 唔知部位數量
* 唔知可接受風險
* 唔計 Stop Loss

**使用者程式碼**：

* 設定數量同房風險
* 做晒計算
* 作交易決定

---

## 摘要

呢個範例說明基本風險模式：

> **攞市場參數 → 計算風險 → 決定交易價位**

`tick_value_with_size()` 提供來源資料，所有風險管理邏輯都喺使用者端實作。