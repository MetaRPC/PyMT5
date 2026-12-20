## order_close — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層方法 `order_close()` **真正平掉已開嘅交易倉位**。

同計算、驗證類方法唔同，`order_close()` 會發起**實際交易操作**，會：

* 改變帳戶狀態
* 平倉
* 鎖定財務結果

倉位已經存在、知道 `ticket` 嗰陣就用佢。

---

## 方法簽章

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

重點：

* 非同步方法
* 執行交易操作
* 針對特定 ticket
* 回傳執行結果

---

## 🧩 程式碼範例 — 全倉平掉

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = 全倉平掉
    slippage=20      # 可接受最大滑點
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Position closed")
else:
    print(f"[FAILED] Code: {result.returned_code}")
    print(f"Description: {result.returned_code_description}")
```

---

## 🟢 詳細說明

---

### 1️⃣ 指定倉位 ticket

```python
ticket=123456
```

ticket 唯一識別倉位：

* 方法唔會自動搵倉
* 唔會事先檢查存唔存在
* ticket 啱唔啱係你負責

ticket 錯，伺服器會回錯誤。

---

### 2️⃣ 用 `volume = 0` 全倉平

```python
volume=0
```

參數意思：

* `0` 即**全倉平掉**
* 伺服器自己睇目前倉量
* 唔使事先知實際大小

`volume > 0` 就會**部分平倉**。

---

### 3️⃣ 滑點控制

```python
slippage=20
```

呢個參數設定：

* 可接受最大價格偏離
* 防不利成交
* 係交易約束，唔係 API 邏輯

價格超出可接受範圍，平倉可能被拒。

---

### 4️⃣ 執行交易操作

```python
result = await account.order_close(request)
```

呢個階段：

* 交易指令送去伺服器
* 嘗試按市價平倉
* 帳戶狀態可能變

對交易結果嚟講係**會影響真錢**嘅操作。

---

### 5️⃣ 檢查執行結果

```python
result.returned_code
```

回傳碼決定結果：

* `10009` — 成功
* 其他 — 拒絕

仲有拒絕原因文字說明。

檢查結果係正確用法嘅必要部分。

---

## 底層方法嘅角色

職責界線要清晰：

**`order_close()`**：

* 送平倉指令
* 嘗試喺伺服器執行
* 回傳技術結果

**你嘅程式碼**：

* 揀要平邊個倉
* 定平倉量
* 設可接受滑點
* 分析結果
* 做下一步決定

---

## 摘要

`order_close()` 用嚟**明確又受控咁平倉**。

正確模式：

> **組請求 → 送出 → 檢查結果 → 再行動**

自動交易、風控同出市策略嘅基本積木之一。