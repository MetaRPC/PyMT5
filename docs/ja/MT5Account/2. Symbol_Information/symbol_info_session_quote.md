# シンボルの気配値セッション時間を取得する

> **Request:** シンボルの気配値セッションの開始時刻と終了時刻を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_session_quote(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoSessionQuote` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionQuote(SymbolInfoSessionQuoteRequest) -> SymbolInfoSessionQuoteReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoSessionQuote(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** 特定の曜日におけるシンボルの気配値セッションの開始時刻と終了時刻を取得します。
* **なぜ必要か。** シンボルの価格気配値をいつ受け取れるかを知り、マーケット時間を理解します。
* **いつ使うか。** シンボルの気配値の利用可能性を確認したり、自動取引のスケジュールを計画したり、マーケットのオープン時刻を検証したりするために使用します。

---

## 🎯 目的

気配値セッションのスケジュールを照会するために使用します:

* 各曜日のシンボルの気配値セッション時間を取得
* 価格更新がいつ利用できるかを確認
* マーケットのオープン/クローズ時刻を検証
* 気配値監視のスケジュールを計画
* セッションの中断を理解
* 取引セッションと調整

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_session_quote(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionQuoteData
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoSessionQuoteRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoSessionQuoteReply {
  oneof response {
    SymbolInfoSessionQuoteData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionQuoteData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 入力

| パラメータ      | タイプ                    | 説明                         |
| --------------- | ------------------------- | ---------------------------- |
| `symbol`        | `str` (required)          | シンボル名                   |
| `day_of_week`   | `DayOfWeek` (enum)        | 曜日 (SUNDAY、MONDAYなど)    |
| `session_index` | `int` (required)          | セッションインデックス (通常メインセッションは0) |
| `deadline`    | `datetime` (optional)     | gRPC呼び出しの期限 (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント |

---

## ⬆️ 出力

| フィールド | タイプ      | Python型    | 説明                  |
| ------- | ----------- | ----------- | --------------------- |
| `from`  | `Timestamp` | `Timestamp` | セッション開始時刻 (google.protobuf.Timestamp) |
| `to`    | `Timestamp` | `Timestamp` | セッション終了時刻 (google.protobuf.Timestamp)   |

**返り値:** このメソッドは、`from` と `to` のTimestampフィールドを持つ `SymbolInfoSessionQuoteData` オブジェクトを返します。

---

## 🧱 関連するenum (protoから)

> **注意:** Pythonコードでは、market_infoモジュールから定数を直接使用してください。

### `DayOfWeek`

`mt5-term-api-market-info.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `SUNDAY` | 0 | 日曜日 |
| `MONDAY` | 1 | 月曜日 |
| `TUESDAY` | 2 | 火曜日 |
| `WEDNESDAY` | 3 | 水曜日 |
| `THURSDAY` | 4 | 木曜日 |
| `FRIDAY` | 5 | 金曜日 |
| `SATURDAY` | 6 | 土曜日 |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 月曜日の気配値セッションを取得
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"From: {getattr(session, 'from').seconds}s, To: {session.to.seconds}s")
```

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **Timestampの形式:** `from` と `to` のフィールドは `seconds` と `nanos` 属性を持つ `google.protobuf.Timestamp` オブジェクトです。
* **時刻の解釈:** 時刻は、指定した曜日の深夜0時 (00:00) からの秒数を表します。
* **セッションインデックス:** ほとんどのシンボルにはメインセッションが1つあります (インデックス0)。複数のセッション (昼休みなど) を持つものもあります。
* **複数のセッション:** シンボルが1日に複数の気配値セッションを持つ場合、異なる session_index の値 (0、1、2...) を使用してください。
* **タイムゾーン:** 時刻はUTCではなくブローカーのサーバーのタイムゾーンです。
* **セッションなし:** セッションが存在しない場合、メソッドはエラーまたはゼロのタイムスタンプを返すことがあります。

---

## 🔗 使用例

### 1) 月曜日の気配値セッションを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 月曜日の気配値セッションを取得
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"月曜日の気配値セッション:")
print(f"  開始: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  終了: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) 週のすべての気配値セッションを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "日曜日",
    market_info_pb2.MONDAY: "月曜日",
    market_info_pb2.TUESDAY: "火曜日",
    market_info_pb2.WEDNESDAY: "水曜日",
    market_info_pb2.THURSDAY: "木曜日",
    market_info_pb2.FRIDAY: "金曜日",
    market_info_pb2.SATURDAY: "土曜日"
}

print("EURUSDの気配値セッション:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} セッションなし")
```

### 3) タイムスタンプを読みやすい時刻に変換

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import time

def timestamp_to_time(timestamp) -> time:
    """protobufのTimestampをdatetime.timeに変換する"""
    total_seconds = timestamp.seconds
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    return time(hour=hours, minute=minutes, second=seconds)

# セッションを取得
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# timeオブジェクトに変換
from_time = timestamp_to_time(getattr(session, 'from'))
to_time = timestamp_to_time(session.to)

print(f"気配値セッション: {from_time} - {to_time}")
# 出力: 気配値セッション: 00:00:00 - 23:59:59
```

### 4) シンボルが特定の曜日に気配値セッションを持つか確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def has_quote_session(account, symbol: str, day_of_week: int) -> bool:
    """シンボルが指定した曜日に気配値セッションを持つか確認する"""
    try:
        session = await account.symbol_info_session_quote(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # セッションに有効な時刻があるか確認 (ゼロでない)
        if getattr(session, 'from').seconds > 0 or session.to.seconds > 0:
            return True
        return False
    except Exception:
        return False

# 使用方法
if await has_quote_session(account, "EURUSD", market_info_pb2.SATURDAY):
    print("EURUSDは土曜日に気配値があります")
else:
    print("EURUSDは土曜日に気配値がありません")
```

### 5) タイムアウト付きでセッションを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_quote(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"セッションを正常に取得しました")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

### 6) 複数のセッションを確認 (昼休み)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_sessions(account, symbol: str, day_of_week: int):
    """特定の曜日のシンボルのすべての気配値セッションを取得する"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 最大10セッション
        try:
            session = await account.symbol_info_session_quote(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # セッションが有効か確認
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# 使用方法
sessions = await get_all_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} 個の気配値セッションが見つかりました:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  セッション {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

---

## 📚 関連項目

* [symbol_info_session_trade](./symbol_info_session_trade.md) - 取引セッション時間を取得
* [symbol_info_integer](./symbol_info_integer.md) - その他のシンボルの整数プロパティを取得
* [symbol_info_double](./symbol_info_double.md) - シンボルのdoubleプロパティを取得
