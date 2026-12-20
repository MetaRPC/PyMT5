# シンボルの取引セッション時間を取得する

> **Request:** シンボルの取引セッションの開始時刻と終了時刻を取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.symbol_info_session_trade(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.MarketInfo`
* **Proto定義:** `SymbolInfoSessionTrade` (defined in `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **低レベルクライアント (生成):** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** 特定の曜日におけるシンボルの取引セッションの開始時刻と終了時刻を取得します。
* **なぜ必要か。** シンボルの取引をいつ発注できるかを知り、取引時間と気配値時間の違いを理解します。
* **いつ使うか。** 取引がいつ許可されているかを確認したり、注文の発注時刻を検証したり、自動取引のスケジュールを計画したりするために使用します。

---

## 🎯 目的

取引セッションのスケジュールを照会するために使用します:

* 各曜日のシンボルの取引セッション時間を取得
* 注文の発注がいつ許可されるかを確認
* 取引時間と気配値時間を検証
* 自動取引のスケジュールを計画
* セッションの中断を理解
* マーケット時間と調整

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## メソッドシグネチャ

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**リクエストメッセージ:**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**レスポンスメッセージ:**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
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

**返り値:** このメソッドは、`from` と `to` のTimestampフィールドを持つ `SymbolInfoSessionTradeData` オブジェクトを返します。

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

# 月曜日の取引セッションを取得
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"取引時間: {getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 メモとヒント

* **自動再接続:** `execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **Timestampの形式:** `from` と `to` のフィールドは `seconds` と `nanos` 属性を持つ `google.protobuf.Timestamp` オブジェクトです。
* **時刻の解釈:** 時刻は、指定した曜日の深夜0時 (00:00) からの秒数を表します。
* **セッションインデックス:** ほとんどのシンボルにはメインセッションが1つあります (インデックス0)。複数のセッション (昼休みなど) を持つものもあります。
* **複数のセッション:** シンボルが1日に複数の取引セッションを持つ場合、異なる session_index の値 (0、1、2...) を使用してください。
* **タイムゾーン:** 時刻はUTCではなくブローカーのサーバーのタイムゾーンです。
* **セッションなし:** セッションが存在しない場合、メソッドはエラーまたはゼロのタイムスタンプを返すことがあります。
* **取引セッション vs 気配値セッション:** 取引セッション (注文を発注できるとき) は、気配値セッション (価格が更新されるとき) と異なることがあります。マーケットの完全なスケジュールを理解するには両方のメソッドを使用してください。

---

## 🔗 使用例

### 1) 月曜日の取引セッションを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 月曜日の取引セッションを取得
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"月曜日の取引セッション:")
print(f"  開始: {getattr(session, 'from').seconds}s ({getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m)")
print(f"  終了: {session.to.seconds}s ({session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m)")
```

### 2) 週のすべての取引セッションを取得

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

print("EURUSDの取引セッション:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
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

### 3) 取引セッションと気配値セッションを比較

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取引セッションを取得
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# 気配値セッションを取得
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSDの月曜日のセッション:")
print(f"  取引: {getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  気配値: {getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  取引セッションと気配値セッションが異なります!")
```

### 4) 今取引が許可されているか確認

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """現在の時刻で取引が許可されているか確認する"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetimeではMonday=1、enumでもMonday=1
    if day_of_week == 7:  # 日曜日
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # 深夜0時からの秒数での現在時刻
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # 取引セッション内か確認
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# 使用方法
if await is_trading_allowed(account, "EURUSD"):
    print("取引は許可されています")
else:
    print("取引はクローズしています")
```

### 5) 1日のすべてのセッションを取得 (複数セッション)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """特定の曜日のシンボルのすべての取引セッションを取得する"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 最大10セッション
        try:
            session = await account.symbol_info_session_trade(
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
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"{len(sessions)} 個の取引セッションが見つかりました:")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  セッション {s['index']}: {from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6) タイムアウト付きでセッションを取得

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"セッションを正常に取得しました")
except Exception as e:
    print(f"タイムアウトまたはエラー: {e}")
```

---

## 📚 関連項目

* [symbol_info_session_quote](./symbol_info_session_quote.md) - 気配値セッション時間を取得
* [symbol_info_integer](./symbol_info_integer.md) - その他のシンボルの整数プロパティを取得
* [symbol_info_double](./symbol_info_double.md) - シンボルのdoubleプロパティを取得
