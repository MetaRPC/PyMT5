## symbol_info_margin_rate — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_margin_rate()`，依據交易方向取得**交易商品的保證金要求**。

與不依方向的商品參數（digits、spread、swap 等）不同，保證金要求可能**因 BUY 與 SELL 而不同**。

此方法用於需要了解以下情況時：

* 開倉需要多少保證金
* 買入與賣出的條件是否相同
* 帳戶類型或商品如何影響保證金計算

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

* 此方法為非同步，必須以 `await` 呼叫
* `symbol` — 交易商品名稱（例如 `"XAUUSD"`）
* `order_type` 指定交易方向（`BUY`、`SELL` 等）
* `deadline` 與 `cancellation_event` 控制執行時間
* 此方法回傳一個包含保證金係數的物件

---

## 🧩 程式碼範例 — 比較 BUY 與 SELL 的保證金

```python
# 取得 BUY 的保證金費率
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# 取得 SELL 的保證金費率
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

在此範例中，此方法針對同一個商品被呼叫兩次，但使用不同的交易方向。

---

## 🟢 詳細說明

---

### 1️⃣ 請求 BUY 的保證金參數

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

在此步驟中：

* 執行一次非同步呼叫
* 將商品名稱與 BUY 訂單類型傳給終端機
* 回傳一個包含買入保證金參數的物件

回傳的物件包含終端機在計算 BUY 部位保證金時所使用的係數。

---

### 2️⃣ 請求 SELL 的保證金參數

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

此方法再次被呼叫：

* 相同的商品
* 相同的方法
* 不同的交易方向

結果為第二個包含保證金參數的物件 — 現在是針對 SELL 部位。

每次呼叫：

* 彼此獨立
* 以獨立的請求執行
* 僅回傳指定方向的資料

---

### 3️⃣ 處理取得的資料

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

兩個物件（`buy_rates` 與 `sell_rates`）都包含相同的欄位：

* `initial_margin_rate` — 初始保證金係數
* `maintenance_margin_rate` — 維持保證金係數

這些是可以用於以下用途的數值：

* 比較
* 記錄
* 在你自己的計算中使用

---

### 4️⃣ 比較保證金要求

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

開始應用程式邏輯。

在範例中，比較 BUY 與 SELL 的**初始保證金**：

* 若數值相等 — 保證金條件對稱
* 若不同 — 要求取決於交易方向

此比較不屬於 API 的一部分 — 這是使用者程式碼的決策。

---

### 5️⃣ 解讀結果

```python
print("兩個方向的保證金費率相同（hedge 帳戶）")
```

當數值相符時，通常可以得出以下結論：

* 帳戶以 hedge 模式運作
* BUY 與 SELL 的保證金要求相同

---

```python
print("保證金費率不同（請檢查帳戶類型）")
```

若數值不同：

* 保證金取決於部位方向
* 這可能與帳戶類型或商品有關

程式碼不做任何假設，只記錄差異的事實。

---

## 摘要

在此範例中，`symbol_info_margin_rate()` 被用來取得並比較同一個商品在不同交易方向下的保證金要求。

此方法回傳指定商品與訂單類型的保證金係數，而所有分析與解讀邏輯都保留在呼叫端的程式碼中。
