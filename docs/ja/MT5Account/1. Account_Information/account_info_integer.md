# 口座の整数プロパティを取得する

> **Request:** プロパティ識別子を使って、**MT5** ターミナルから特定の整数型の口座プロパティを取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.account_info_integer(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.AccountInformation`
* **Proto定義:** `AccountInfoInteger` (defined in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **低レベルクライアント (生成):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** 特定の整数型の口座プロパティをID指定で取得します (login、レバレッジ、トレードモードなど)。
* **なぜ必要か。** すべてのデータを取得せずに個別の口座設定を取得します。設定の確認に便利です。
* **いつ使うか。** 複数のプロパティには `account_summary()` を使用してください。単一のプロパティのクエリにはこのメソッドを使用します。

---

## 🎯 目的

特定の整数の口座プロパティを照会するために使用します:

* 口座のlogin番号を取得する
* 口座のレバレッジを確認する
* 取引権限を検証する (トレード許可、expert許可)
* 口座のトレードモードを確認する (demo/real/contest)
* 待機注文の最大数の上限を取得する
* 証拠金計算モードを検証する
* FIFOクローズとhedge設定を確認する

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [account_info_integer - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## メソッドシグネチャ

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**リクエストメッセージ:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                            | 説明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | どのプロパティを取得するかを指定するプロパティ識別子 |
| `deadline`    | `datetime` (optional)             | gRPC呼び出しの期限 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント                      |

**期限のオプション:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 期限あり (推奨)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. キャンセルイベントあり
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. 期限なし (設定されていればデフォルトのタイムアウトを使用)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ 出力

| フィールド        | タイプ  | Python型    | 説明                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | 要求された口座プロパティの値                      |

**返り値:** このメソッドは `int` を直接返します (`AccountInfoIntegerData.requested_value` から抽出)。

---

## 🧱 関連するenum (protoから)

> **注意:** テーブルは読みやすさのために簡略化した定数名を示しています。
> Pythonコードでは、完全形または短縮形のどちらも使用できます:
>
> **完全形:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **短縮形:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> どちらの形もPython protobufで有効です。簡潔さのため**短縮形**を推奨します。

### `AccountInfoIntegerPropertyType`

`mt5-term-api-account-information.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | 口座番号 |
| `ACCOUNT_TRADE_MODE` | 1 | 口座のトレードモード (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | 口座のレバレッジ |
| `ACCOUNT_LIMIT_ORDERS` | 3 | 有効な待機注文の許可される最大数 |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | 許可される最小証拠金の設定モード |
| `ACCOUNT_TRADE_ALLOWED` | 5 | 現在の口座での取引が許可されているか |
| `ACCOUNT_TRADE_EXPERT` | 6 | Expert Advisorの取引が許可されているか |
| `ACCOUNT_MARGIN_MODE` | 7 | 証拠金計算モード |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | 口座通貨の小数点以下の桁数 |
| `ACCOUNT_FIFO_CLOSE` | 9 | ポジションをFIFOルールでのみクローズできるフラグ |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | hedgingが許可されている |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 定数に直接アクセス
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# または完全なenum名を使用
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **account_summaryを優先:** 複数のプロパティについては、複数回のラウンドトリップを避けるため、代わりに `account_summary()` を使用してください。
* **接続が必要:** このメソッドを使用する前に `connect_by_host_port()` または `connect_by_server_name()` を呼び出す必要があります。
* **ブール値:** `TRADE_ALLOWED`、`TRADE_EXPERT`、`FIFO_CLOSE`、`HEDGE_ALLOWED` のようなプロパティは 1 (true) または 0 (false) を返します。
* **スレッドセーフティ:** すべての非同期メソッドは、複数のasyncioタスクから同時に安全に呼び出せます。
* **UUIDの扱い:** ターミナルインスタンスのUUIDは、指定されなければサーバーによって自動生成されます。
  明示的に制御する場合 (例: ストリーミングのシナリオ) は、コンストラクタに `id_=uuid4()` を渡してください。

---

## 🔗 使用例

### 1) 口座のレバレッジを取得

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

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

        # レバレッジを取得
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"口座のレバレッジ: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 口座のlogin番号を取得

```python
async def get_account_login(account: MT5Account) -> int:
    """口座のlogin番号を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# 使用方法:
login = await get_account_login(account)
print(f"口座のlogin: {login}")
```

### 3) 取引が許可されているか確認

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    この口座で取引が許可されているか確認する。

    Returns:
        取引が許可されていれば True、それ以外は False
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # 1 (true) または 0 (false) を返す
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] 取引が許可されています")
    else:
        print("[ERROR] 取引が無効になっています")

    return is_allowed

# 使用方法:
if await is_trading_allowed(account):
    # 注文を発注
    pass
else:
    print("この口座では取引できません")
```

### 4) Expert Advisorの権限を確認

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Expert Advisorの取引が許可されているか確認する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# 使用方法:
if await is_ea_allowed(account):
    print("[OK] Expert Advisorは取引できます")
else:
    print("[ERROR] Expert Advisorは無効になっています")
```

### 5) 待機注文の最大数の上限を取得

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """許可される待機注文の最大数を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# 使用方法:
max_orders = await get_max_pending_orders(account)
print(f"待機注文の最大数: {max_orders}")

if max_orders == 0:
    print("[WARNING] 待機注文に上限がありません (または無制限)")
```

### 6) 口座タイプを確認 (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    口座のトレードモードを取得する。

    Returns:
        "DEMO"、"CONTEST"、または "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # 読みやすい名前にマッピング
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"口座タイプ: {mode_name}")

    return mode_name

# 使用方法:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] demo口座で実行中")
elif account_type == "REAL":
    print("[CRITICAL] real口座で実行中 - 注意してください!")
```

### 7) hedging設定を確認

```python
async def check_hedging_settings(account: MT5Account):
    """hedgingとFIFOクローズが有効かどうか確認する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # hedgingが許可されているか確認
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # FIFOクローズルールを確認
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"hedging設定:")
    print(f"  hedging許可: {'Yes' if hedge_allowed else 'No'}")
    print(f"  FIFOクローズ: {'Enabled' if fifo_close else 'Disabled'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# 使用方法:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] 同じシンボルで反対のポジションを開けます")
else:
    print("[INFO] hedgingできません - nettingモードのみ")
```

---

## 一般的なパターン

### 取引前の検証

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    口座が取引の準備ができているか検証する。

    Returns:
        口座が取引の準備ができていれば True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # 取引が許可されているか確認
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] この口座では取引が無効になっています")
        return False

    # レバレッジが妥当か確認
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] 無効なレバレッジ設定")
        return False

    print(f"[OK] 口座は取引の準備ができました (レバレッジ: 1:{leverage})")
    return True
```

### 口座タイプのチェッカー

```python
async def require_demo_account(account: MT5Account):
    """demo口座で実行していることを保証する (安全チェック)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] このスクリプトにはDEMO口座が必要です! 現在のモード: {trade_mode}"
        )

    print("[OK] 確認: DEMO口座で実行中")
```

---

## 📚 関連項目

* [account_summary](./account_summary.md) - すべての口座プロパティを1回の呼び出しで取得 (推奨)
* [account_info_double](./account_info_double.md) - 特定のdouble型の口座プロパティを取得
* [account_info_string](./account_info_string.md) - 特定の文字列型の口座プロパティを取得
