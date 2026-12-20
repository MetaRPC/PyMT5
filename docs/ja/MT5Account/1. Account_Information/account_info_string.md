# 口座の文字列プロパティを取得する

> **Request:** プロパティ識別子を使って、**MT5** ターミナルから特定の文字列型の口座プロパティを取得します。

**API情報:**

* **低レベルAPI:** `MT5Account.account_info_string(...)` (defined in `package/MetaRpcMT5/mt5_account.py`)
* **gRPCサービス:** `mt5_term_api.AccountInformation`
* **Proto定義:** `AccountInfoString` (defined in `mt5-term-api-account-information.proto`)

### RPC

* **Service:** `mt5_term_api.AccountInformation`
* **Method:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **低レベルクライアント (生成):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 要点だけ

* **何なのか。** 特定の文字列型の口座プロパティをID指定で取得します (名前、サーバー、通貨、会社)。
* **なぜ必要か。** すべてのデータを取得せずに個別の口座テキストプロパティを取得します。ログ記録や設定に便利です。
* **いつ使うか。** 複数のプロパティには `account_summary()` を使用してください。単一のプロパティのクエリにはこのメソッドを使用します。

---

## 🎯 目的

特定の文字列の口座プロパティを照会するために使用します:

* 口座の所有者名を取得する
* 取引サーバー名を取得する
* 口座通貨を取得する (USD、EURなど)
* ブローカー/会社名を取得する
* サーバー接続を検証する
* 口座の詳細をログに記録する

---

## 📚 チュートリアル

例付きの詳しい行ごとの説明については、次を参照してください:
**-> [account_info_string - How it works](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## メソッドシグネチャ

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**リクエストメッセージ:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**レスポンスメッセージ:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 入力

| パラメータ    | タイプ                            | 説明                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | どのプロパティを取得するかを指定するプロパティ識別子 |
| `deadline`    | `datetime` (optional)             | gRPC呼び出しの期限 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 操作をキャンセルするためのイベント                      |

**期限のオプション:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. 期限あり (推奨)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. キャンセルイベントあり
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. 期限なし (設定されていればデフォルトのタイムアウトを使用)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ 出力

| フィールド        | タイプ   | Python型    | 説明                                             |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | 要求された口座プロパティの値                      |

**返り値:** このメソッドは `str` を直接返します (`AccountInfoStringData.requested_value` から抽出)。

---

## 🧱 関連するenum (protoから)

> **注意:** Pythonコードでは、型安全性と明確さのために、完全なenumクラスパスを使用することを推奨します:
>
> **推奨:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **こちらも有効:** `account_info_pb2.ACCOUNT_CURRENCY` (直接アクセス)
>
> IDEのサポートを向上させ、異なるプロパティタイプ間の混同を避けるため、**完全形**を推奨します。

### `AccountInfoStringPropertyType`

`mt5-term-api-account-information.proto` で定義されています。

| 定数 | 値 | 説明 |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | クライアント名 |
| `ACCOUNT_SERVER` | 1 | 取引サーバー名 |
| `ACCOUNT_CURRENCY` | 2 | 口座通貨 (USD、EURなど) |
| `ACCOUNT_COMPANY` | 3 | 口座を提供する会社の名前 |

**Pythonでの使用方法:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 推奨: 完全なenumクラスパスを使用
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# こちらも有効: 直接アクセス (ただし明確さに欠ける)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 メモとヒント

* **account_summaryを優先:** 複数のプロパティについては、複数回のラウンドトリップを避けるため、代わりに `account_summary()` を使用してください。
* **接続が必要:** このメソッドを使用する前に `connect_by_host_port()` または `connect_by_server_name()` を呼び出す必要があります。
* **通貨の形式:** 通貨は3文字のコードで返されます (USD、EUR、GBPなど)。

---

## 🔗 使用例

### 1) 口座通貨を取得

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

        # 通貨を取得
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"口座通貨: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 口座の所有者名を取得

```python
async def get_account_name(account: MT5Account) -> str:
    """口座の所有者名を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# 使用方法:
name = await get_account_name(account)
print(f"口座名: {name}")
```

### 3) 取引サーバー名を取得

```python
async def get_server_name(account: MT5Account) -> str:
    """取引サーバー名を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# 使用方法:
server = await get_server_name(account)
print(f"取引サーバー: {server}")
```

### 4) ブローカーの会社名を取得

```python
async def get_broker_name(account: MT5Account) -> str:
    """ブローカー/会社名を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# 使用方法:
broker = await get_broker_name(account)
print(f"ブローカー: {broker}")
```

### 5) 口座の詳細をログに記録

```python
async def log_account_details(account: MT5Account):
    """口座のすべての文字列プロパティをログに記録する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # すべての文字列プロパティを取得
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # 詳細をログに記録
    print(f"=" * 50)
    print(f"口座詳細:")
    print(f"  所有者: {name}")
    print(f"  サーバー: {server}")
    print(f"  通貨: {currency}")
    print(f"  ブローカー: {company}")
    print(f"=" * 50)

# 使用方法:
await log_account_details(account)
```

### 6) サーバー接続を検証

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    期待したサーバーに接続されているか検証する。

    Args:
        account: MT5Account インスタンス
        expected_server: 期待するサーバー名

    Returns:
        正しいサーバーに接続されていれば True
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] {server} に接続中、期待したのは {expected_server}")
        return False

    print(f"[OK] 確認: {server} に接続済み")
    return True

# 使用方法:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("サーバーが違います!")
```

### 7) 通貨ベースのフォーマット

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    口座通貨の記号を使って残高をフォーマットする。

    Args:
        account: MT5Account インスタンス
        balance: 残高の金額

    Returns:
        フォーマット済みの残高文字列
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # 通貨コードを記号にマッピング
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # 通貨に応じてフォーマット
    if currency == "JPY":
        # JPYは小数点以下を使わない
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# 使用方法:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"残高: {formatted}")  # 出力: 残高: $10000.50
```

### 8) セッションヘッダーを生成

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """ログ記録用に包括的なセッション情報を取得する"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # すべての文字列プロパティを取得
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# 使用方法:
session = await get_session_info(account)
print(f"セッション開始: {session.timestamp}")
print(f"口座: {session.account_name}")
print(f"ブローカー: {session.broker} ({session.server})")
print(f"通貨: {session.currency}")
```

---

## 一般的なパターン

### 口座の識別

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    ログ記録用に一意の口座識別子を生成する。

    Returns:
        識別子文字列: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# 使用方法:
account_id = await get_account_identifier(account)
print(f"取引名義: {account_id}")
# 出力: 取引名義: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### 通貨バリデータ

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    口座通貨が許可リストに含まれているか検証する。

    Args:
        account: MT5Account インスタンス
        allowed_currencies: 許可される通貨コードのリスト (例: ["USD", "EUR"])

    Returns:
        通貨が許可されていれば True
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] 通貨 {currency} は許可されていません。許可: {allowed_currencies}")
        return False

    print(f"[OK] 通貨 {currency} は有効です")
    return True

# 使用方法:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("口座通貨はサポートされていません")
```

### サーバー環境のチェッカー

```python
async def get_environment(account: MT5Account) -> str:
    """
    サーバー名に基づいて環境 (production/demo) を判定する。

    Returns:
        "PRODUCTION"、"DEMO"、または "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# 使用方法:
env = await get_environment(account)
print(f"環境: {env}")

if env == "PRODUCTION":
    print("[WARNING] PRODUCTIONサーバーで取引中!")
```

---

## 📚 関連項目

* [account_summary](./account_summary.md) - すべての口座プロパティを1回の呼び出しで取得 (推奨)
* [account_info_double](./account_info_double.md) - 特定のdouble型の口座プロパティを取得
* [account_info_integer](./account_info_integer.md) - 特定の整数型の口座プロパティを取得
