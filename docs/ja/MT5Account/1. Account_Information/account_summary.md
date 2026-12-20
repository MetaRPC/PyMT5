# 完全な口座サマリーを取得する

> **Request:** **すべての必須プロパティ**を含む完全な口座スナップショットを1回の呼び出しで取得します (残高、Equity、レバレッジ、通貨、サーバー時刻など)。

**API情報:**

* **低レベルAPI:** `MT5Account.account_summary(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.AccountHelper`
* **Proto定義:** `AccountSummary` (defined in `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **低レベルクライアント (生成):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** すべての必須プロパティを含む完全な口座スナップショットを1回の呼び出しで取得します。
* **なぜ必要か。** 複数の口座プロパティ (残高、Equity、レバレッジなど) を取得する最も効率的な方法です。
* **いつ使うか。** 一般的な口座情報にはこれを使用してください。`account_info_*` メソッドは特定の単一プロパティにのみ使用します。

---

## 🎯 目的

包括的な口座情報を取得するために使用します:

* 口座概要を取得するための**推奨**メソッド
* 残高、Equity、クレジットを1回の呼び出しで取得
* 口座のlogin、名前、サーバー、会社を確認
* レバレッジとトレードモード (demo/real) を取得
* 口座通貨を取得
* UTCオフセット付きのサーバー時刻を取得
* 効率的 - 複数の呼び出しではなく1回のラウンドトリップ

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [account_summary - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## メソッドシグネチャ

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**リクエストメッセージ:**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**レスポンスメッセージ:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                  | 説明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | gRPC呼び出しの期限 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント               |

**`property_id` は不要** - このメソッドは利用可能なすべてのプロパティを返します。

**期限のオプション:**

```python
from datetime import datetime, timedelta, timezone

# 1. 期限あり (推奨)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. キャンセルイベントあり
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. 期限なし (設定されていればデフォルトのタイムアウトを使用)
summary = await account.account_summary()
```

---

## ⬆️ 出力 - `AccountSummaryData`

| フィールド                             | タイプ                      | Python型    | 説明                                                 |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | 口座番号                                             |
| `account_balance`                      | `double`                    | `float`     | 預託通貨での口座残高                                 |
| `account_equity`                       | `double`                    | `float`     | 口座Equity (残高 + 含み益/含み損)                    |
| `account_user_name`                    | `string`                    | `str`       | 口座の所有者名                                       |
| `account_leverage`                     | `int64`                     | `int`       | 口座のレバレッジ (例: 1:100 の場合は 100)           |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | トレードモード: 0=DEMO, 1=CONTEST, 2=REAL           |
| `account_company_name`                 | `string`                    | `str`       | ブローカー/会社名                                    |
| `account_currency`                     | `string`                    | `str`       | 口座通貨 (USD、EURなど)                              |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | 現在のサーバー時刻                                   |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | UTCからのサーバーのタイムゾーンオフセット (分単位)   |
| `account_credit`                       | `double`                    | `float`     | 預託通貨での口座クレジット                           |
| `account_margin`                       | `double`                    | `float`     | 現在使用中の証拠金 (預託通貨)                        |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | UTCからのサーバーのタイムゾーンオフセット (秒単位)   |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | UTCでの現在のサーバー時刻                            |
| `account_margin_free`                  | `double`                    | `float`     | 利用可能な余剰証拠金 (預託通貨)                      |
| `account_margin_level`                 | `double`                    | `float`     | パーセント単位での証拠金維持率                       |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | 証拠金計算モード                                     |
| `account_trade_allowed`                | `bool`                      | `bool`      | 口座で取引が許可されているか                         |
| `account_trade_expert`                 | `bool`                      | `bool`      | Expert Advisorの取引が許可されているか               |
| `terminal_connected`                   | `bool`                      | `bool`      | ターミナルがサーバーに接続されているか               |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | ターミナルで取引が許可されているか                   |

**返り値:** このメソッドは、すべてのフィールドに属性としてアクセスできる `AccountSummaryData` オブジェクトを返します。

---

## 🧱 関連するenum (protoから)

> **注意:** テーブルは読みやすさのために簡略化した定数名を示しています。
> Pythonコードでは、account_helperモジュールの完全なenumパスを使用してください。

### `MrpcEnumAccountTradeMode`

`mt5-term-api-account-helper.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | demo口座 |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | contest口座 |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | real口座 |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 定数にアクセス
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# 口座モードを確認
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("real口座 - 注意してください!")
```

---

## 🧩 メモとヒント

* **推奨メソッド:** これは口座情報を取得する最も効率的な方法です。複数の `account_info_*` 呼び出しの代わりに使用してください。
* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **接続が必要:** このメソッドを使用する前に `connect_by_host_port()` または `connect_by_server_name()` を呼び出す必要があります。
* **証拠金情報を含む:** このメソッドはすでに `account_margin`、`account_margin_free`、`account_margin_level` (および `account_margin_mode`) を返します。これらのために別途 `account_info_double()` を呼び出す必要はありません。
* **サーバー時刻:** `server_time` フィールドはprotobufのTimestampです。`.ToDatetime()` または `.seconds` で変換してください。

---

## 🔗 使用例

### 1) 完全な口座サマリーを取得

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    # 口座インスタンスを作成
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # まず接続
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # 期限を設定
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # サマリーを取得
        summary = await account.account_summary(deadline=deadline)

        # フィールドにアクセス
        print(f"口座サマリー:")
        print(f"  Login: {summary.account_login}")
        print(f"  名前: {summary.account_user_name}")
        print(f"  残高: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  クレジット: ${summary.account_credit:.2f}")
        print(f"  通貨: {summary.account_currency}")
        print(f"  レバレッジ: 1:{summary.account_leverage}")
        print(f"  ブローカー: {summary.account_company_name}")

        # トレードモード
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  モード: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 整形した口座情報を表示

```python
async def print_account_info(account: MT5Account):
    """口座情報をきれいに整形して表示する"""
    summary = await account.account_summary()

    # 口座タイプを判定
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # 含み P/L を計算
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"口座情報")
    print(f"{'='*60}")
    print(f"口座:        #{summary.account_login} ({summary.account_user_name})")
    print(f"タイプ:      {mode}")
    print(f"ブローカー:  {summary.account_company_name}")
    print(f"通貨:        {summary.account_currency}")
    print(f"レバレッジ:  1:{summary.account_leverage}")
    print(f"")
    print(f"残高:        ${summary.account_balance:,.2f}")
    print(f"クレジット:  ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"含み:        ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# 使用方法:
await print_account_info(account)
```

### 3) 口座の健全性を確認

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    包括的な口座の健全性チェック。

    Returns:
        健全性メトリクスとステータスを含む辞書
    """
    summary = await account.account_summary()

    # メトリクスを計算
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # 健全性ステータスを判定
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # 健全性の評価
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"口座の健全性: {status}")
    print(f"  残高: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# 使用方法:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] 口座に注意が必要です!")
```

### 4) サーバー時刻を取得

```python
async def get_server_time(account: MT5Account):
    """サーバー時刻とタイムゾーン情報を取得する"""
    summary = await account.account_summary()

    # UTCでのサーバーの現在時刻 (曖昧さがなく、タイムゾーン対応)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # UTCからのサーバーのタイムゾーンオフセット
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # サーバーのローカルの実時間 = サーバーUTC + オフセット
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"サーバー時刻 (UTC): {server_utc}")
    print(f"UTCオフセット: {tz_offset_hours:+.1f} 時間")
    print(f"サーバーのローカル時刻: {server_local}")

    return server_utc

# 使用方法:
server_time = await get_server_time(account)
```

### 5) 取引前に口座を検証

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    口座が取引の準備ができているか検証する。

    Returns:
        口座がすべてのチェックに合格すれば True
    """
    summary = await account.account_summary()

    # チェック1: 最低残高
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] 残高が低すぎます: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # チェック2: Equity > 残高 (大きな損失なし)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] 大きな損失: ${pnl:.2f}")
        return False

    # チェック3: 妥当なレバレッジ
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] 異常なレバレッジ: 1:{summary.account_leverage}")

    # チェック4: サポートされている通貨
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] サポートされていない通貨: {summary.account_currency}")

    print(f"[OK] 口座の検証に合格しました:")
    print(f"   残高: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   レバレッジ: 1:{summary.account_leverage}")

    return True

# 使用方法:
if await validate_for_trading(account):
    # 取引を開始
    pass
else:
    print("この口座では取引できません")
```

### 6) セッション開始をログに記録

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """口座の全詳細とともにセッション開始をログに記録する"""
    summary = await account.account_summary()

    # ログの設定
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # モード名を取得
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # セッション情報をログに記録
    logging.info("=" * 60)
    logging.info("取引セッション開始")
    logging.info(f"口座: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"ブローカー: {summary.account_company_name}")
    logging.info(f"モード: {mode}")
    logging.info(f"残高: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"レバレッジ: 1:{summary.account_leverage}")

    # サーバー時刻
    server_time = summary.server_time.ToDatetime()
    logging.info(f"サーバー時刻: {server_time}")
    logging.info("=" * 60)

# 使用方法:
await log_session_start(account)
```

### 7) 口座Equityを監視

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    口座Equityの変化を監視する。

    Args:
        account: MT5Account インスタンス
        interval: 更新間隔 (秒)
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # 変化を計算
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"含み: ${floating:+,.2f} | "
                      f"変化: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"含み: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"エラー: {e}")

        await asyncio.sleep(interval)

# 使用方法:
# await monitor_equity(account, interval=10.0)  # 10秒ごとに更新
```

### 8) 複数の口座を比較

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    複数の口座のサマリーを取得する。

    Args:
        accounts: MT5Account インスタンスのリスト

    Returns:
        AccountSummary オブジェクトのリスト
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # 比較を表示
    print("\n口座の比較:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# 使用方法:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## 一般的なパターン

### 口座の初期化チェック

```python
async def initialize_account(account: MT5Account):
    """口座接続を初期化して検証する"""
    # 接続
    await account.connect_by_server_name("MetaQuotes-Demo")

    # 接続を確認するためサマリーを取得
    summary = await account.account_summary()

    print(f"[OK] 口座 #{summary.account_login} に接続しました")
    print(f"   残高: ${summary.account_balance:.2f} {summary.account_currency}")

    # あとで使うためサマリーを返す
    return summary
```

### リスク評価

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """取引のリスクレベルを評価する"""
    summary = await account.account_summary()

    # リスク要因を計算
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # リスクスコア
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # 現在の損失を確認
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"リスク評価: {risk}")
    print(f"  レバレッジ: 1:{leverage}")
    print(f"  残高: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 関連項目

* [account_info_double](./account_info_double.md) - 特定のdouble型の口座プロパティを取得 (証拠金など)
* [account_info_integer](./account_info_integer.md) - 特定の整数型の口座プロパティを取得
* [account_info_string](./account_info_string.md) - 特定の文字列型の口座プロパティを取得
