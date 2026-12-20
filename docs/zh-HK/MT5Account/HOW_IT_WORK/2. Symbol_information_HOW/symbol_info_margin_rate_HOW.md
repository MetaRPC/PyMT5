## symbol_info_margin_rate — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_margin_rate()`，按交易方向攞**交易商品嘅保證金要求**。

同唔分方向嘅商品參數（digits、spread、swap 等）唔同，保證金要求可能**BUY 同 SELL 唔同**。

需要了解以下情況時會用呢個方法：

* 開倉要幾多保證金
* 買入同賣出條件係咪一樣
* 帳戶類型或者商品點影響保證金計算

---

## 方法簽章

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"XAUUSD"`）
* `order_type` 指定交易方向（`BUY`、`SELL` 等）
* `deadline` 同 `cancellation_event` 控制執行時間
* 呢個方法傳返包含保證金係數嘅物件

---

## 🧩 程式碼範例 — 比較 BUY 同 SELL 保證金

```python
# 攞 BUY 保證金費率
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# 攞 SELL 保證金費率
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD 保證金費率：")
print(f"  BUY  - 初始：{buy_rates.initial_margin_rate}，維持：{buy_rates.maintenance_margin_rate}")
print(f"  SELL - 初始：{sell_rates.initial_margin_rate}，維持：{sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  兩個方向的保證金費率相同（hedge 帳戶）")
else:
    print("  保證金費率不同（請檢查帳戶類型）")
```

喺呢個範例入面，同一商品呼叫呢個方法兩次，但交易方向唔同。

---

## 🟢 詳細說明

---

### 1️⃣ 請求 BUY 保證金參數

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

呢一步：

* 做一次非同步呼叫
* 將商品名稱同 BUY 訂單類型傳俾終端機
* 傳返包含買入保證金參數嘅物件

傳返物件有終端機計 BUY 部位保證金用嘅係數。

---

### 2️⃣ 請求 SELL 保證金參數

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

再呼叫一次：

* 同一商品
* 同一方法
* 唔同交易方向

結果係第二個保證金參數物件 — 而家係 SELL 部位。

每次呼叫：

* 互相獨立
* 獨立請求執行
* 只傳返指定方向嘅資料

---

### 3️⃣ 處理攞到嘅資料

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

兩個物件（`buy_rates` 同 `sell_rates`）都有相同欄位：

* `initial_margin_rate` — 初始保證金係數
* `maintenance_margin_rate` — 維持保證金係數

呢啲數值可以用嚟：

* 比較
* 記錄
* 你自己嘅計算

---

### 4️⃣ 比較保證金要求

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

開始應用程式邏輯。

範例入面比較 BUY 同 SELL 嘅**初始保證金**：

* 數值相等 — 保證金條件對稱
* 唔同 — 要求視乎交易方向

呢個比較唔屬於 API — 係使用者程式碼嘅決定。

---

### 5️⃣ 解讀結果

```python
print("兩個方向的保證金費率相同（hedge 帳戶）")
```

數值相符時，通常可以話：

* 帳戶以 hedge 模式運作
* BUY 同 SELL 保證金要求相同

---

```python
print("保證金費率不同（請檢查帳戶類型）")
```

數值唔同：

* 保證金視乎部位方向
* 可能同帳戶類型或者商品有關

程式碼唔假設，只記錄差異。

---

## 摘要

喺呢個範例入面，`symbol_info_margin_rate()` 用嚟攞同比較同一商品喺唔同交易方向下嘅保證金要求。

呢個方法傳返指定商品同訂單類型嘅保證金係數，所有分析同解讀邏輯都留喺呼叫端程式碼。