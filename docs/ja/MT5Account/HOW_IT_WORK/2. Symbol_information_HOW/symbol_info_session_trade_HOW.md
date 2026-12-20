## symbol_info_session_trade — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_session_trade()` を使って、**現時点でそのシンボルの取引が許可されているかどうか**を判定する方法を示します。

気配値セッションとは異なり、取引セッションは別の問いに答えます。

> *今このシンボルで**取引を開いたり閉じたり**できるか？*

これは注文を送信する前に使う典型的な安全確認です。

---

## メソッドシグネチャ

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* メソッドは非同期であり、`await` を付けて呼び出します
* `symbol` — 取引シンボル名
* `day_of_week` — 取引セッションを確認する曜日
* `session_index` — その日の中での取引セッションインデックス（番号は `0` から始まります）
* メソッドは取引セッションの開始時刻と終了時刻を持つオブジェクトを返します

---

## 🧩 コード例 — 今すぐ取引が許可されているかの確認

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # 日曜日
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

この例では、このメソッドを使って現時点における**1 つの取引セッション**を確認しています。

---

## 🟢 詳しい説明

---

### 1️⃣ 現在の曜日の判定

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

ここでは API 呼び出しのためのデータを準備しています。

* `datetime.weekday()` は `0`（月曜日）から `6`（日曜日）までの数値を返します
* MT5 の `DayOfWeek` enum は次のように使います。

  * `0` — 日曜日
  * `1` — 月曜日
  * …

このコードは値を `symbol_info_session_trade()` メソッドが期待する形式に変換します。

---

### 2️⃣ 取引セッションの要求

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

このステップで 1 回の非同期呼び出しが実行されます。

メソッドは次の問いに答えます。

> *この日のこのシンボルに、インデックス 0 の取引セッションはあるか？*

セッションが存在する場合:

* 取引の開始時刻と終了時刻を持つオブジェクトが返されます

セッションが存在しない場合:

* サーバーはエラーを返します
* 制御は `except` ブロックに移ります

---

### 3️⃣ 現在時刻の API 形式への変換

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

取引セッションの時刻は、**その日の始まりからの秒数**として返されます。

現在時刻をセッションの境界と正しく比較するために、同じ形式に変換します。

---

### 4️⃣ 時間帯への該当確認

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

これがこの例の中心的な確認です。

* 現在時刻が取引セッションの中にあれば
* 取引は許可されているとみなされます

現在時刻が時間帯の外にある場合、取引はクローズしています。

---

### 5️⃣ 取引セッションがない場合の処理

```python
except Exception:
    return False
```

次の場合:

* 取引セッションが存在しない
* その日が非取引日である
* そのセッションインデックスが存在しない

関数は `False` を返します。

取引セッションがないことは通常の状況として扱われます。

---

## まとめ

この例では、`symbol_info_session_trade()` を使って、現時点でそのシンボルの取引が許可されているかどうかを確認しています。

メソッドは 1 つの取引セッションの時間境界を返します。現在時刻の判定、比較、結果の解釈のロジックはすべてユーザーコード側で実行されます。
