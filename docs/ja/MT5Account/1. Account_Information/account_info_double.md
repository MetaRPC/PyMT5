# 口座のdoubleプロパティを取得する

> **Request:** プロパティ識別子を使って、**MT5** ターミナルから特定のdouble型の口座プロパティを取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.account_info_double(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.AccountInformation`
* **Proto定義:** `AccountInfoDouble` (defined in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **低レベルクライアント (生成):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** 特定のdouble型の口座プロパティをID指定で取得します (残高、Equity、証拠金など)。
* **なぜ必要か。** すべてのデータを取得せずに個別の口座メトリクスを取得します。的を絞ったチェックに便利です。
* **いつ使うか。** 複数のプロパティには `account_summary()` を使用してください。単一のプロパティのクエリにはこのメソッドを使用します。

---

## 🎯 目的

特定の数値の口座プロパティを照会するために使用します:

* 取引前に口座残高を確認する
* 証拠金の使用状況と証拠金維持率を監視する
* 余剰証拠金の利用可能性を検証する
* 含み益/含み損を追跡する
* margin callとstop outのレベルを監視する

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [account_info_double - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## メソッドシグネチャ

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**リクエストメッセージ:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                            | 説明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | どのプロパティを取得するかを指定するプロパティ識別子 |
| `deadline`    | `datetime` (optional)             | gRPC呼び出しの期限 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント                      |

**期限のオプション:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 期限あり (推奨)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. キャンセルイベントあり
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# 後で: cancel_event.set()

# 3. 期限なし (設定されていればデフォルトのタイムアウトを使用)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ 出力

| フィールド        | タイプ    | Python型    | 説明                                             |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | 要求された口座プロパティの値                      |

**返り値:** このメソッドは `float` を直接返します (`AccountInfoDoubleData.requested_value` から抽出)。

---

## 🧱 関連するenum (protoから)

> **💡 注意:** テーブルは読みやすさのために簡略化した定数名を示しています。
> Pythonコードでは、完全形または短縮形のどちらも使用できます:
>
> **完全形:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **短縮形:** `account_info_pb2.ACCOUNT_BALANCE`
>
> どちらの形もPython protobufで有効です。簡潔さのため**短縮形**を推奨します。

### `AccountInfoDoublePropertyType`

`mt5-term-api-account-information.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | 預託通貨での口座残高 |
| `ACCOUNT_CREDIT` | 1 | 預託通貨での口座クレジット |
| `ACCOUNT_PROFIT` | 2 | 預託通貨での口座の現在の利益 |
| `ACCOUNT_EQUITY` | 3 | 預託通貨での口座Equity |
| `ACCOUNT_MARGIN` | 4 | 預託通貨での口座の使用証拠金 |
| `ACCOUNT_MARGIN_FREE` | 5 | 預託通貨での口座の余剰証拠金 |
| `ACCOUNT_MARGIN_LEVEL` | 6 | パーセント単位での口座の証拠金維持率 |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | margin callレベル (% または預託通貨) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | margin stop outレベル (% または預託通貨) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | 初期証拠金 (待機注文のために確保) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | 維持証拠金 (確保される最小Equity) |
| `ACCOUNT_ASSETS` | 11 | 口座の現在の資産 |
| `ACCOUNT_LIABILITIES` | 12 | 口座の現在の負債 |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | 現在ブロックされている手数料額 |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 定数に直接アクセス
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# または完全なenum名を使用
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 メモとヒント

* **自動再接続:** すべての `MT5Account` メソッドには、`execute_with_reconnect` による自動再接続で、一時的なgRPCエラーに対する保護が組み込まれています。
* **デフォルトのタイムアウト:** `deadline` が `None` の場合、メソッドは無期限に (またはサーバーのタイムアウトまで) 待機します。
* **プロパティの型:** margin callとstop outのレベルは、口座設定に応じてパーセントまたは預託通貨で表されることがあります。
* **スレッドセーフティ:** すべての非同期メソッドは、複数のasyncioタスクから同時に安全に呼び出せます。

---

## 🔗 使用例

### 1) 口座残高を取得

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

        # 残高を取得
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"口座残高: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 現在のEquityを取得

```python
async def get_equity(account: MT5Account) -> float:
    """現在の口座Equityを取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# 使用方法:
equity = await get_equity(account)
print(f"現在のEquity: ${equity:.2f}")
```

### 3) 取引前に証拠金維持率を確認

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    証拠金維持率が最小しきい値を上回っているか確認する。

    Args:
        account: MT5Account インスタンス
        min_level: 必要な最小証拠金維持率 (%)

    Returns:
        証拠金維持率が十分であれば True

    Raises:
        ValueError: 証拠金維持率が最小値を下回っている場合
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"証拠金維持率: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"証拠金維持率 {margin_level:.2f}% は最小値 {min_level:.2f}% を下回っています"
        )

    return True

# 使用方法:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] 取引しても安全です")
except ValueError as e:
    print(f"[ERROR] 取引できません: {e}")
```

### 4) 余剰証拠金を取得

```python
async def get_free_margin(account: MT5Account) -> float:
    """利用可能な余剰証拠金を取得する"""
    # 期限なし - デフォルトのタイムアウトを使用
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# 使用方法:
free_margin = await get_free_margin(account)
print(f"余剰証拠金: ${free_margin:.2f}")
```

### 5) 含み益/含み損を監視

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """N秒ごとに含み P/L を監視する"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] 含み P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"エラー: {e}")

        await asyncio.sleep(interval)

# 使用方法:
# await monitor_profit(account, interval=5.0)  # 5秒ごとに更新
```

### 6) 複数のプロパティを順番に確認

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """包括的な証拠金情報を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # 使用証拠金を取得
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # 余剰証拠金を取得
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # 証拠金維持率を取得
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# 使用方法:
info = await get_margin_info(account)
print(f"証拠金情報:")
print(f"  使用: ${info.used_margin:.2f}")
print(f"  余剰: ${info.free_margin:.2f}")
print(f"  維持率: {info.margin_level:.2f}%")

# 注意: パフォーマンス向上のため、代わりに account_summary() を使用して
# すべてのプロパティを1回の呼び出しで取得してください
```

### 7) キャンセルイベントあり

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """キャンセル対応で残高を取得する"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("操作がキャンセルされました")
        raise

# 使用方法:
cancel_event = asyncio.Event()

# 操作を開始
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# 1秒後にキャンセル
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("ユーザーによってキャンセルされました")
```

---

## 🔧 一般的なパターン

### 安全な取引チェック

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    口座に取引するのに十分な余剰証拠金があるか確認する。

    Args:
        account: MT5Account インスタンス
        required_margin: 取引に必要な証拠金

    Returns:
        十分な証拠金が利用可能であれば True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] 証拠金が不足しています: ${required_margin:.2f} 必要、${free_margin:.2f} 保有")
        return False

    print(f"[OK] 証拠金は十分です: ${free_margin:.2f} 利用可能")
    return True
```

### 証拠金維持率の警告システム

```python
async def check_margin_warning(account: MT5Account):
    """証拠金維持率を確認し、低すぎる場合は警告する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] 証拠金維持率 {level:.2f}% - stop outが差し迫っています!")
    elif level < 200:
        print(f"[WARNING] 証拠金維持率 {level:.2f}% - margin callゾーン")
    elif level < 500:
        print(f"[CAUTION] 証拠金維持率 {level:.2f}% - 注意して監視")
    else:
        print(f"[OK] 証拠金維持率 {level:.2f}%")
```

### 口座の健全性チェック

```python
async def check_account_health(account: MT5Account):
    """包括的な口座の健全性チェック"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # すべての重要なメトリクスを取得
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"口座健全性レポート:")
    print(f"  残高: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  含み P/L: ${profit:+.2f}")
    print(f"  証拠金維持率: {margin_level:.2f}%")

    # 健全性スコア
    if margin_level > 500 and equity >= balance:
        print("  ステータス: [HEALTHY]")
    elif margin_level > 200:
        print("  ステータス: [MODERATE]")
    else:
        print("  ステータス: [RISKY]")
```

---

## 📚 関連項目

* [account_summary](./account_summary.md) - すべての口座プロパティを1回の呼び出しで取得 (推奨)
* [account_info_integer](./account_info_integer.md) - 特定の整数型の口座プロパティを取得
* [account_info_string](./account_info_string.md) - 特定の文字列型の口座プロパティを取得
