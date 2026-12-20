## symbol_info_tick — 運作方式

---

## 📌 總覽

此範例示範如何使用底層非同步方法 `symbol_info_tick()` 取得商品的目前 tick，並在**交易前對市場資料進行自訂驗證**。

tick 是最新可取得的市場資訊（Bid、Ask、時間等）。它本身並不保證資料適合交易，因此此範例立即示範如何在使用者端驗證這些資料。

---

## 方法簽章

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重點：

* 此方法為非同步，並以 `await` 呼叫
* `symbol` — 交易商品名稱
* 此方法回傳一個包含最後已知 tick 的物件
* 此方法不執行資料正確性檢查

---

## 🧩 程式碼範例 — 交易前的 tick 驗證

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"價格無效：bid={tick.bid}，ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread 無效：{spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick 過舊：{age} 秒")
                return False

        print("tick 驗證通過")
        return True

    except Exception as e:
        print(f"驗證 error：{e}")
        return False
```

此範例示範在**送出交易操作之前**所執行的典型安全檢查。

---

## 🟢 詳細說明

---

### 1️⃣ 取得最後一個 tick

```python
tick = await account.symbol_info_tick(symbol)
```

在此步驟中：

* 執行一次非同步呼叫
* 終端機回傳該商品最後已知的 tick
* `tick` 物件包含價格與時間

此方法回傳的資料「如實呈現」，不加以解讀。

---

### 2️⃣ 檢查 Bid 與 Ask 價格

```python
if tick.bid <= 0 or tick.ask <= 0:
```

檢查是否存在有效價格：

* 數值 `<= 0` 表示沒有有效報價
* 此類資料不能用於交易

---

### 3️⃣ 檢查 spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

此處檢查價格的邏輯正確性：

* Ask 必須大於 Bid
* spread 必須為正值

---

### 4️⃣ 檢查 tick 的新鮮度

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

將 tick 時間與目前時間比較：

* `tick.time_utc` — Unix 時間戳記
* 以秒計算 tick 的存在時間

---

```python
if age > 10:
```

此範例使用一條自訂規則：

* 超過 10 秒的 tick 被視為不適合交易

這不是 API 規則，而是應用程式碼的決策。

---

### 5️⃣ 驗證成功

```python
print("tick 驗證通過")
return True
```

若所有檢查都通過，則該 tick 被視為有效。

---

### 6️⃣ error 處理

```python
except Exception:
    return False
```

取得或檢查 tick 時發生的任何 error 都會導致禁止交易。

---

## 底層方法的作用

明確的職責邊界：

**`symbol_info_tick()`**：

* 回傳最後一個 tick
* 不檢查其正確性
* 不評估資料的新鮮度

**`validate_tick()`**：

* 檢查價格
* 檢查 spread
* 檢查 tick 的存在時間
* 決定是否允許交易

---

## 摘要

此範例說明了處理底層 API 的基本模式：

> **底層資料 → 自訂驗證 → 交易決策**

`symbol_info_tick()` 方法提供原始市場資料，而所有解讀與驗證的邏輯都保留在使用者端。
