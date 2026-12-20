## symbol_info_session_quote — 仕組み

---

## 📌 概要

この例では、低レベルの非同期メソッド `symbol_info_session_quote()` を使って、取引シンボルの**気配値セッション**を取得する方法を示します。

このメソッドは、特定の曜日において、ターミナルが特定のシンボルの**気配値を公開する時間帯**を判定するために使います。

重要:

* これは *気配値* に関するもので、取引の可否ではありません
* セッションは曜日によって異なる場合があります
* 1 日に複数のセッションがある場合があります

---

## メソッドシグネチャ

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

重要なポイント:

* メソッドは非同期であり、`await` を付けて呼び出す必要があります
* `symbol` — 取引シンボル名（例: `"EURUSD"`）
* `day_of_week` — 特定の曜日
* `session_index` — その日の中でのセッションインデックス（番号は `0` から始まります）
* メソッドはセッションの開始時刻と終了時刻を持つオブジェクトを返します

---

## 🧩 コード例 — 週のすべての気配値セッションの取得

```python
days = {
    market_info_pb2.SUNDAY: "日曜日",
    market_info_pb2.MONDAY: "月曜日",
    market_info_pb2.TUESDAY: "火曜日",
    market_info_pb2.WEDNESDAY: "水曜日",
    market_info_pb2.THURSDAY: "木曜日",
    market_info_pb2.FRIDAY: "金曜日",
    market_info_pb2.SATURDAY: "土曜日"
}

print("EURUSD の気配値セッション:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} セッションなし")
```

この例では、各曜日について**最初の気配値セッション（`session_index = 0`）**を要求しています。

---

## 🟢 詳しい説明

---

### 1️⃣ 曜日の反復処理

```python
for day_enum, day_name in days.items():
```

このコードはすべての曜日を順番に反復処理します。

* `day_enum` は API を呼び出すときに使われます
* `day_name` は書式付き出力にのみ使われます

各曜日は独立して処理されます。

---

### 2️⃣ 気配値セッションの要求

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

このステップで 1 回の非同期呼び出しが実行されます。

メソッドは次の問いに答えます。

> *この日のこのシンボルに、インデックス 0 の気配値セッションはあるか？*

セッションが存在する場合:

* 開始時刻と終了時刻を持つオブジェクトが返されます

セッションがない場合:

* サーバーはエラーを返します
* 制御は `except` に移ります

---

### 3️⃣ セッション時刻の形式

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

セッションの開始時刻と終了時刻は、**その日の始まりからの秒数**として返されます。

`HH:MM` 形式への変換は、すべてユーザーコード側で行われます。

API は生の時刻の値だけを返します。

---

### 4️⃣ セッション情報の表示

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

セッションが存在する場合:

* 曜日が表示されます
* 気配値の時間帯が表示されます

これは純粋にデータの視覚的な表現です。

---

### 5️⃣ セッションがない場合の処理

```python
except Exception:
    print(f"  {day_name:10s} セッションなし")
```

指定した日にインデックス `0` の気配値セッションがない場合:

* 例外が捕捉されます
* `セッションなし` というメッセージが表示されます

セッションがないことは通常の状況として扱われます。

---

## まとめ

この例では、`symbol_info_session_quote()` を使って取引シンボルの気配値セッションに関する情報を取得しています。

メソッドは指定した曜日とインデックスの 1 つのセッションについて開始時刻と終了時刻を返します。曜日の反復処理、時刻の整形、セッションがない場合の処理のロジックはすべてユーザーコード側に委ねられます。
