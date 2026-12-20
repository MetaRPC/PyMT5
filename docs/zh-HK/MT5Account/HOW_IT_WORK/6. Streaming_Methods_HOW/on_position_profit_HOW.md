## on_position_profit — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層 streaming 方法 `on_position_profit()` **即時對開倉盈虧變化做反應**，滿足指定條件時自動執行交易動作。

呢度實現嘅係邏輯止盈：

> 倉位盈利達到指定數值 — 自動平倉。

重要：呢個**唔係伺服器端 TP**，而係喺更新 stream 上面砌嘅用戶邏輯。

---

## 方法簽章

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

重點：

* 非同步 streaming（`async for`）
* 隨時間運作，唔係一次性呼叫
* 回傳**更新**，唔係完整狀態快照
* 唔做交易決定

---

## 🧩 程式碼範例 — 達標自動止盈

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] Position #{pos.ticket} closed")
            else:
                print(f"[FAILED] Code: {result.returned_code}")
                print(f"Description: {result.returned_code_description}")
```

---

## 🟢 詳細說明

---

### 1️⃣ 訂閱盈利更新 stream

```python
async for update in account.on_position_profit(...):
```

呢個階段：

* 建立盈利更新訂閱
* 伺服器定期送資料
* 迴圈跑到你明確停止

呢個係**stream**，唔係普通請求。

---

### 2️⃣ 更新間隔

```python
interval_ms=500
```

參數設定：

* 伺服器輪詢頻率
* 新鮮度同負載嘅平衡

方法唔係「一有市場事件就推」，而係按指定間隔。

---

### 3️⃣ 過濾空更新

```python
ignore_empty=True
```

開咗之後：

* 跳過冇變化嘅 frame
* 你只收到有意義嘅事件

處理簡單啲，噪聲少啲。

---

### 4️⃣ 只處理有變嘅倉位

```python
for pos in update.updated_positions:
```

重要：

* 唔係每次更新都有全部倉位
* 只有盈利變咗嘅倉位
* 典型事件驅動模式

---

### 5️⃣ 檢查用戶條件

```python
if pos.profit >= target_profit:
```

呢度跑**你嘅業務邏輯**：

* API 唔知目標盈利係幾多
* API 唔會幫你比較數值
* API 只報事實

---

### 6️⃣ 發起交易動作

```python
result = await account.order_close(close_req)
```

條件滿足：

* 送平倉指令
* 帳戶狀態可能變
* 執行真實交易操作

---

### 7️⃣ 檢查平倉結果

```python
if result.returned_code == 10009:
```

就算自動平倉：

* 預設唔當成功
* 要驗證結果（10009 = 成功執行）
* 伺服器仍然可能拒絕

---

## 底層方法嘅角色

職責界線要清晰：

**`on_position_profit()`**：

* 提供盈利更新 stream
* 唔做決定
* 唔平倉

**`order_close()`**：

* 執行交易動作
* 嘗試平倉
* 回傳結果

**你嘅程式碼**：

* 設目標盈利
* 做平倉決定
* 連接事件同動作

---

## 架構模式

呢個範例說明基本模式：

> **stream → 條件 → 動作**

用策略語言講：

> **觀察 → 觸發 → 執行**

---

## 摘要

`on_position_profit()` 用嚟**反應式控制倉位狀態**。

可以砌自定義管理策略：

* 止盈
* 追蹤止蝕邏輯
* 按風險出場

同時嚴格保持低層資料來源，唔係決策機制。