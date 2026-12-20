## symbol_info_tick — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_tick()` を使ってシンボルの現在の tick を取得し、**取引の前に市場データを独自に検証する**方法を示します。

tick は入手可能な最新の市場情報(Bid、Ask、時刻など)です。それ自体では、データが取引に適していることを保証しないため、この例ではそのデータをユーザー側で検証する方法をすぐに示します。

---

## メソッドシグネチャ

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点:

* メソッドは非同期であり、`await` を付けて呼び出します
* `symbol` — 取引シンボル名
* メソッドは最後に判明している tick を持つオブジェクトを返します
* メソッドはデータの正しさのチェックを行いません

---

## 🧩 コード例 — 取引前の tick 検証

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"無効な価格: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"無効な Spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"tick が古すぎます: {age} 秒")
                return False

        print("tick の検証に合格しました")
        return True

    except Exception as e:
        print(f"検証エラー: {e}")
        return False
```

この例は、**取引操作を送信する前に**行われる典型的な安全チェックを示しています。

---

## 🟢 詳細な解説

---

### 1️⃣ 最新 tick の取得

```python
tick = await account.symbol_info_tick(symbol)
```

このステップでは:

* 非同期呼び出しが 1 回行われます
* ターミナルがそのシンボルの最後に判明している tick を返します
* `tick` オブジェクトには価格と時刻が含まれます

メソッドはデータを解釈せず「そのまま」返します。

---

### 2️⃣ Bid と Ask の価格チェック

```python
if tick.bid <= 0 or tick.ask <= 0:
```

有効な価格が存在するかをチェックします:

* `<= 0` の値は有効な気配値が存在しないことを示します
* そのようなデータは取引に使用できません

---

### 3️⃣ Spread のチェック

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

ここでは価格の論理的な正しさをチェックします:

* Ask は Bid より大きくなければなりません
* spread は正の値でなければなりません

---

### 4️⃣ tick の鮮度チェック

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

tick の時刻を現在時刻と比較します:

* `tick.time_utc` — Unix タイムスタンプ
* tick の経過時間が秒単位で計算されます

---

```python
if age > 10:
```

この例では独自のルールを使用します:

* 10 秒より古い tick は取引に適さないとみなされます

これは API のルールではなく、アプリケーションコードの判断です。

---

### 5️⃣ 検証成功

```python
print("tick の検証に合格しました")
return True
```

すべてのチェックに合格すると、その tick は有効とみなされます。

---

### 6️⃣ エラー処理

```python
except Exception:
    return False
```

tick の取得やチェック時のあらゆるエラーは、取引の禁止につながります。

---

## 低レベルメソッドの役割

責任範囲は明確です:

**`symbol_info_tick()`**:

* 最後の tick を返します
* その正しさをチェックしません
* データの鮮度を評価しません

**`validate_tick()`**:

* 価格をチェックします
* spread をチェックします
* tick の経過時間をチェックします
* 取引を許可するかどうかを判断します

---

## まとめ

この例は、低レベル API を扱う基本的なパターンを示しています:

> **低レベルデータ → 独自の検証 → 取引の判断**

`symbol_info_tick()` メソッドは生の市場データを提供し、その解釈と検証のロジックはすべてユーザー側に残ります。
