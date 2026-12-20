# MT5 クラスターにクイック接続する (`quick_connect`)

> **Sugar メソッド:** クラスター名で MT5 サーバーに接続する最も簡単な方法です。

**API 情報:**

* **メソッド:** `sugar.quick_connect(cluster_name, timeout_seconds=30)`
* **戻り値:** なし（失敗時に例外を送出）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def quick_connect(
    self,
    cluster_name: str,
    timeout_seconds: int = 30,
    **kwargs
) -> None
```

---

## 🔽 入力パラメータ

| パラメータ | タイプ | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `cluster_name` | `str` | はい | - | MT5 クラスターの識別子（例: "FxPro-MT5 Demo"） |
| `timeout_seconds` | `int` | いいえ | `30` | ターミナルが準備完了になるまで待機する秒数 |
| `**kwargs` | - | いいえ | - | 将来の互換性のための接続オプション用に予約 |

---

## 戻り値

| タイプ | 説明 |
|------|-------------|
| `None` | 成功時には何も返さず、失敗時には例外を送出します |

**送出される例外:**

- `RuntimeError`: MT5Account 内の資格情報にアクセスできない場合
- `Exception`: クラスターへの接続に失敗した場合

---

## 🏛️ 基本事項

**動作内容:**

- クラスター名を使用して MT5 サーバーに接続します
- MT5Account の資格情報を使用します
- ターミナルとの接続を検証します
- ターミナルの準備完了を最大30秒待ちます
- サーバーからセッション GUID を更新します

**主な挙動:**

- 最もシンプルな接続方法です（クラスター名のみ）
- 内部で connect_by_server_name を使用します
- ターミナルが準備完了になるか、タイムアウトするまでブロックします
- 再接続やアカウントの切り替えに最適です

---

## ⚡ 内部動作

```
MT5Sugar.quick_connect()
    ↓ 資格情報を検証
    ↓ 呼び出し
MT5Account.connect_by_server_name()
    ↓ gRPC protobuf
AccountHelperService.ConnectEx()
    ↓ MT5 ターミナル
    ↓ ターミナルの準備完了を待機（30秒のタイムアウト）
    ↓ セッション GUID を更新
```

**呼び出しチェーン:**

1. Sugar が基盤となる MT5Account にアクセスします
2. user と password 属性が存在することを検証します
3. クラスター名を指定して Account.connect_by_server_name() を呼び出します
4. Account がターミナルに ConnectEx gRPC リクエストを送信します
5. ターミナルが資格情報を検証し、接続します
6. 30秒のタイムアウトで terminal_is_alive を待ちます
7. サーバーの応答からセッション GUID を更新します
8. 成功時には処理を終え、失敗時には例外を送出します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:340`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:436`

---

## 使用するタイミング

**次の場合に `quick_connect()` を使用します:**

- MT5 サーバーへの最初の接続
- 切断後の再接続
- デモ/ライブクラスター間の切り替え
- 複雑な設定なしのシンプルな接続

**次の場合は使用しないでください:**

- カスタムの接続パラメータが必要なとき
- クラスター名がわからないとき
- ノンブロッキングの接続が必要なとき

---

## 🔗 例

### 例1: 基本的な接続

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def connect_simple():
    # 資格情報を指定してアカウントを作成
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # FxPro デモクラスターに接続
    await sugar.quick_connect("FxPro-MT5 Demo")

    print("正常に接続しました")

    # 接続を確認
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"残高: ${balance}")
```

### 例2: カスタムタイムアウトで接続する

```python
async def connect_custom_timeout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ターミナルの準備完了を最大60秒待つ
    await sugar.quick_connect(
        cluster_name="ICMarkets-Demo",
        timeout_seconds=60
    )

    print("接続しました")
```

### 例3: 失敗時の自動再接続

```python
import asyncio

async def connect_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    max_retries = 3
    cluster = "FxPro-MT5 Demo"

    for attempt in range(1, max_retries + 1):
        try:
            print(f"接続試行 {attempt}/{max_retries}...")

            await sugar.quick_connect(cluster)

            print("正常に接続しました")
            break

        except Exception as e:
            print(f"試行 {attempt} が失敗しました: {e}")

            if attempt < max_retries:
                wait_time = attempt * 2  # 2、4、6 秒
                print(f"{wait_time} 秒後に再試行します...")
                await asyncio.sleep(wait_time)
            else:
                print("すべての接続試行が失敗しました")
                raise

    # 接続を検証する
    if await sugar.ping():
        print("サーバーは応答しています")
```

---

## よくある落とし穴

**落とし穴1: クラスター名が間違っている**
```python
# エラー: クラスター名が存在しないか、タイプミス
try:
    await sugar.quick_connect("FxPro-MT5-Demo")  # ハイフンが間違っている
except Exception as e:
    print(e)  # 接続に失敗しました
```

**解決策:** ブローカーから提供される正確なクラスター名を使用します
```python
# クラスター名はブローカーのドキュメントで確認する
await sugar.quick_connect("FxPro-MT5 Demo")  # 正しい
```

**落とし穴2: 資格情報が設定されていない**
```python
# エラー: 資格情報なしで MT5Account を作成
account = MT5Account(id_=uuid4())  # user/password なし
service = MT5Service(account)
sugar = MT5Sugar(service)

try:
    await sugar.quick_connect("FxPro-MT5 Demo")
except RuntimeError as e:
    print(e)  # "Cannot connect: credentials not accessible"
```

**解決策:** 常に資格情報とともに create() を使用します
```python
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
```

**落とし穴3: 接続失敗を処理しない**

```python
# エラー処理なし
await sugar.quick_connect("FxPro-MT5 Demo")
# 失敗するとプログラムがクラッシュする
```

**解決策:** try-except で囲みます
```python
try:
    await sugar.quick_connect("FxPro-MT5 Demo")
    print("接続しました")
except Exception as e:
    print(f"接続に失敗しました: {e}")
    # 適切に処理する
```

---

## プロのヒント

**ヒント1: クラスター名を設定に保存する**
```python
# config.py
CLUSTER_NAME = "FxPro-MT5 Demo"
CONNECT_TIMEOUT = 30

# main.py
from config import CLUSTER_NAME, CONNECT_TIMEOUT

await sugar.quick_connect(CLUSTER_NAME, CONNECT_TIMEOUT)
```

**ヒント2: 接続後に接続を検証する**
```python
await sugar.quick_connect("FxPro-MT5 Demo")

# チャネルとサーバーの両方を検証する
assert sugar.is_connected(), "チャネルが接続されていません"
assert await sugar.ping(), "サーバーが応答しません"

print("完全に接続され、検証されました")
```

**ヒント3: デモとライブを切り替える**
```python
# デモに接続
await sugar.quick_connect("FxPro-MT5 Demo")
print("DEMO で取引中")

# 後で: ライブに切り替える（別のアカウントを使用する場合）
# 注意: ライブの資格情報で新しい MT5Account を作成する必要があります
# quick_connect() は既存の資格情報を使用します
```

**ヒント4: 自動クリーンアップのためにコンテキストを使用する**

```python
async def trade_session():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    try:
        await sugar.quick_connect("FxPro-MT5 Demo")

        # 取引操作を実行する
        balance = await sugar.get_balance()
        print(f"残高: ${balance}")

    finally:
        # 必要に応じてクリーンアップ
        print("セッションが終了しました")
```

---

## 📚 関連項目

- [is_connected](is_connected.md) - 接続状態を確認する
- [ping](ping.md) - サーバーの応答性をテストする
