## symbol_info_tick — 點樣運作

---

## 📌 總覽

呢個範例示範點樣用底層非同步方法 `symbol_info_tick()` 攞商品目前 tick，再喺**交易前對市場資料做自訂驗證**。

tick 係最新攞到嘅市場資訊（Bid、Ask、時間等）。佢本身唔保證資料適合交易，所以呢個範例即刻示範點樣喺使用者端驗證。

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

* 呢個方法係非同步，要用 `await` 呼叫
* `symbol` — 交易商品名稱
* 呢個方法傳返包含最後已知 tick 嘅物件
* 呢個方法唔會檢查資料啱唔啱

---

## 🧩 程式碼範例 — 交易前驗證 tick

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

呢個範例示範**送出交易操作之前**做嘅典型安全檢查。

---

## 🟢 詳細說明

---

### 1️⃣ 攞最後一個 tick

```python
tick = await account.symbol_info_tick(symbol)
```

呢一步：

* 做一次非同步呼叫
* 終端機傳返該商品最後已知 tick
* `tick` 物件有價格同時間

呢個方法傳返嘅資料「原樣呈現」，唔解讀。

---

### 2️⃣ 檢查 Bid 同 Ask 價格

```python
if tick.bid <= 0 or tick.ask <= 0:
```

檢查有冇有效價格：

* 數值 `<= 0` 表示冇有效報價
* 呢類資料唔可以用嚟交易

---

### 3️⃣ 檢查 spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

檢查價格邏輯啱唔啱：

* Ask 要大過 Bid
* spread 要係正數

---

### 4️⃣ 檢查 tick 新鮮度

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

將 tick 時間同而家時間比較：

* `tick.time_utc` — Unix 時間戳記
* 以秒計 tick 存在咗幾耐

---

```python
if age > 10:
```

呢個範例用自訂規則：

* 超過 10 秒嘅 tick 當唔適合交易

呢個唔係 API 規則，係應用程式碼嘅決定。

---

### 5️⃣ 驗證成功

```python
print("tick 驗證通過")
return True
```

所有檢查都過，tick 當有效。

---

### 6️⃣ error 處理

```python
except Exception:
    return False
```

攞或者檢查 tick 出任何 error 都會禁止交易。

---

## 底層方法嘅作用

清楚嘅職責邊界：

**`symbol_info_tick()`**：

* 傳返最後一個 tick
* 唔檢查啱唔啱
* 唔評估資料新唔新鮮

**`validate_tick()`**：

* 檢查價格
* 檢查 spread
* 檢查 tick 存在時間
* 決定允唔允許交易

---

## 摘要

呢個範例說明處理底層 API 嘅基本模式：

> **底層資料 → 自訂驗證 → 交易決定**

`symbol_info_tick()` 提供原始市場資料，所有解讀同驗證邏輯都留喺使用者端。