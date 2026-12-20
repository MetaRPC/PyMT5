# 接続状態を確認する (`is_connected`)

> **Sugar メソッド:** MT5 サーバーへの gRPC 接続が有効かどうかを確認します。

**API 情報:**

* **メソッド:** `sugar.is_connected()`
* **戻り値:** 接続されていれば `True`、そうでなければ `False`
* **レイヤー:** HIGH (MT5Sugar)
* **タイプ:** 同期メソッド（async/await は不要）

---

## メソッドシグネチャ

```python
def is_connected(self) -> bool
```

---

## 🔽 入力パラメータ

なし

---

## 戻り値

| タイプ | 説明 |
|------|-------------|
| `bool` | gRPC チャネルが READY または IDLE なら `True`、そうでなければ `False` |

---

## 🏛️ 基本事項

**動作内容:**

- gRPC チャネルの接続状態を確認します
- READY または IDLE の状態では True を返します
- チャネルが利用できない場合やエラー状態の場合は False を返します
- 接続を試みません（ノンブロッキングの確認）

**主な挙動:**

- 同期メソッド（await は不要）
- いつでも安全に呼び出せます（例外を捕捉します）
- 接続状態を変更しません
- 例外が発生した場合は False を返します

---

## ⚡ 内部動作

```
MT5Sugar.is_connected()
    ↓ アクセス
MT5Service.get_account()
    ↓ チャネル状態を確認
grpc.Channel.get_state(try_to_connect=False)
    ↓ 戻り値
ChannelConnectivity enum (READY/IDLE/...)
```

**呼び出しチェーン:**

1. Sugar がサービスから基盤となる MT5Account にアクセスします
2. account に channel 属性があるかを確認します
3. try_to_connect=False を指定して channel.get_state() を呼び出します
4. 状態を READY または IDLE と比較します
5. 接続されていれば True、そうでなければ False を返します
6. すべての例外を捕捉し、False を返します

**関連ファイル:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## 使用するタイミング

**次の場合に `is_connected()` を使用します:**

- 操作の前に接続を確認するとき
- 接続の健全性を監視するとき
- 重要な操作の前に状態を検証するとき
- 接続の再試行ロジックを構築するとき

**次の場合は使用しないでください:**

- サーバーに ping を送りたいとき（`ping()` を使用）
- サーバーが実際に応答するかをテストする必要があるとき
- 接続を確立したいとき（quick_connect() を使用）

---

## 🔗 例

### 例1: 基本的な接続確認

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# MT5Sugar インスタンスを作成
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# 接続を確認（同期メソッドなので await は不要）
if sugar.is_connected():
    print("MT5 サーバーに接続しました")
else:
    print("接続されていません")

# 出力:
# MT5 サーバーに接続しました
```

### 例2: 条件付きの操作

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # まず接続する
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 操作の前に確認する
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"残高: ${balance}")
    else:
        print("残高を取得できません - 接続されていません")
```

### 例3: 接続監視ループ

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 10秒ごとに接続を監視
    while True:
        if sugar.is_connected():
            print("接続は正常です")
        else:
            print("接続が切断されました - 再接続しています...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## よくある落とし穴

**落とし穴1: ping との混同**
```python
# is_connected() はチャネル状態のみを確認し、サーバーの健全性は確認しません
if sugar.is_connected():
    # チャネルは開いていますが、サーバーが応答しない可能性があります
    pass
```

**解決策:** 実際のサーバーの健全性を確認するには ping() を使用します
```python
# チャネル状態を確認
channel_ok = sugar.is_connected()

# サーバーの応答性を確認
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("完全に接続され、応答しています")
```

**落とし穴2: await の使用（これは同期メソッドです）**
```python
# エラー: is_connected() は非同期ではありません
connected = await sugar.is_connected()  # SyntaxError
```

**解決策:** await を付けずに呼び出します
```python
# 正しい: 同期呼び出し
connected = sugar.is_connected()
```

**落とし穴3: False が恒久的な失敗を意味すると考える**
```python
if not sugar.is_connected():
    print("接続が恒久的に失われました")
    # 必ずしもそうではありません - 初期化中の可能性もあります
```

**解決策:** 再試行ロジックと組み合わせます
```python
if not sugar.is_connected():
    print("接続されていません - 接続を試みています")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## プロのヒント

**ヒント1: 開始前の簡単なチェック**
```python
# 重要な操作の前に確認する
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# 操作を続行する
balance = await sugar.get_balance()
```

**ヒント2: デバッグ用のアサーションで使用する**
```python
# テストの前に接続を確認する
assert sugar.is_connected(), "テストの前に接続している必要があります"

# テスト操作を実行する
await sugar.buy_market(volume=0.01)
```

**ヒント3: 接続状態の変化をログに記録する**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("接続が回復しました")
        else:
            print("接続が切断されました")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 関連項目

- [ping](ping.md) - サーバーの応答性をテストする
- [quick_connect](quick_connect.md) - MT5 クラスターに接続する
