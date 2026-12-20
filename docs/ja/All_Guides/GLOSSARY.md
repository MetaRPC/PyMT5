# PyMT5 用語集

> プロジェクト固有の用語と概念。この用語集は、コードベース全体で使われる PyMT5 のアーキテクチャ、コンポーネント、取引自動化の用語を扱います。

---

## 🏗️ アーキテクチャ用語

### 3 層アーキテクチャ

3 つの抽象レベルを持つ PyMT5 の中核的な設計パターンです。

- **Tier 1（MT5Account）:** MT5 ターミナルとの低レベルな gRPC 通信
- **Tier 2（MT5Service）:** dataclass と Python 型を持つラッパーメソッド
- **Tier 3（MT5Sugar）:** 既成のパターンを備えた高レベルの利便性メソッド

---

### MT5Account

**🔹 Tier 1 - 低レベル API**

gRPC プロトコル経由で MT5 ターミナルへの直接アクセスを提供するベース層です。

**主な特徴:**

- MT5 ターミナルへの生の gRPC 呼び出し
- 自動再接続を備えた組み込みの接続回復力
- protobuf の Request/Response オブジェクトを扱う
- 完全な制御、最大の複雑さ
- **43 個の async メソッド**、すべての MT5 操作をカバー
- protobuf の Data オブジェクトを返す
- 指数バックオフによる自動再接続
- UUID 追跡によるセッション管理

**使うべきとき:** きめ細かい制御、カスタム連携、カスタムラッパーの構築を必要とする上級ユーザー。

**場所:** `package/MetaRpcMT5/mt5_account.py`（約 1900 行） — `MetaRpcMT5` がエクスポートするクラス

**ドキュメント:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Tier 2 - ラッパー API**

proto の複雑さなしに、簡素化されたメソッドシグネチャを提供する中間層です。

**主な特徴:**

- きれいな Python 型（float, int, str, datetime）を返す
- protobuf の .data ラッパーを自動的にアンパック
- Timestamp を datetime オブジェクトに変換
- 型変換（proto から Python のプリミティブ/dataclass へ）
- 簡素化されたメソッド名
- 自動正規化なし（精度はあなたが制御）
- よくあるシナリオ向けの **37 メソッド**
- 主な目的: MT5Sugar のためのアーキテクチャ上のミドルウェア層

**価値の分布:**

- ✅ **11 個の HIGH/VERY HIGH 価値メソッド** - 複数の RPC 呼び出しの集約、複雑な protobuf のアンパック、datetime 変換

- ⚪ **25 個の NONE/LOW 価値メソッド** - 直接のパススルー、または単一フィールドの単純な抽出

**使うべきとき:** Sugar より多くの制御が必要だが、MT5Account より複雑さを抑えたいカスタムストラテジーの構築。

**場所:** `src/pymt5/mt5_service.py`（1200 行以上）

**ドキュメント:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Tier 3 - 利便性 API**

よくある取引操作のための高レベル API です。

**主な特徴:**

- 即座にアクセスできるプロパティ（`await sugar.balance`）
- コンテキストマネージャーのサポート（`async with MT5Sugar(service) as sugar`）
- マジックナンバーの代わりに enum（`Period.TODAY`、`OrderType.BUY`）
- スマートなデフォルトを備えた統一メソッド
- 1 行の操作
- いたるところに型ヒント
- 最もシンプルな API、エッジケースを処理
- 95% のユースケースにとって**最良の出発点**
- **62 メソッド + 7 プロパティ = 合計 69**

**主な機能:**

- `buy_market(symbol, volume)` - 1 行でポジションを開く
- `calculate_position_size(symbol, risk_percent, sl_pips)` - リスクによる自動の volume 計算
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - pips 単位の SL/TP で開く
- `get_balance()`、`get_equity()` - 口座情報のための async メソッド
- `close_all_positions()` - 緊急退避

**使うべきとき:** 高速開発、プロトタイピング、シンプルなストラテジー、手早いスクリプト。

**場所:** `src/pymt5/mt5_sugar.py`（2100 行以上）

**ドキュメント:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python 固有の概念

### Async/Await パターン
Python 組み込みの非同期プログラミングモデルです。

**PyMT5 のすべてのメソッドは async です:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 作成して接続
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # すべての async 操作で 'await' を使う必要がある
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# async 関数を実行
asyncio.run(main())
```

**なぜ async？**

- gRPC 呼び出しのためのノンブロッキング I/O
- 複数の操作でより良い性能
- ストリーミングデータを効率的に扱える
- ネットワーク操作の標準的な Python パターン

**ドキュメント:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclass
Python の構造化データコンテナです。

**MT5Service はきれいなデータ構造のために dataclass を使います:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # 口座の login 番号
    balance: float                                  # 口座残高
    equity: float                                   # Equity（残高 + 含み P&L）
    user_name: str                                  # クライアント名
    leverage: int                                   # 口座レバレッジ（例: 100）
    trade_mode: Any                                 # トレードモード（demo/real/contest）
    company_name: str                               # ブローカーの会社名
    currency: str                                   # 預入通貨
    server_time: Optional[datetime]                 # サーバー時刻
    utc_timezone_shift_minutes: int                 # UTC タイムゾーンのシフト
    credit: float                                   # クレジット枠
    margin: float                                   # 使用証拠金
    free_margin: float                              # 余剰証拠金
    margin_level: float                             # 証拠金維持率 %
    profit: float                                   # 含み P&L

# 使い方
summary = await service.get_account_summary()
print(f"残高: {summary.balance}")  # きれいな属性アクセス
print(f"時刻: {summary.server_time}")  # すでに datetime オブジェクト
```

**利点:**

- IDE 自動補完のための型ヒント
- きれいな属性アクセス（dict のキー不要）
- 自動の __repr__ と __eq__
- frozen=True で不変

---

### Async ジェネレーター
Python でデータを非同期にストリームする方法です。

**ストリーミングメソッドは async ジェネレーターを返します:**
```python
# ストリーミングは async ジェネレーターを返す
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"時刻: {tick.time}")

    # いつでも break できる
    if some_condition:
        break

# ループを抜けると自動クリーンアップ
```

**重要なルール:**

- データの消費には `async for` を使う
- break するとジェネレーターは自動停止する
- 手動のクリーンアップは不要
- スコープ付きのストリーミングには `async with` を使える

**タイムアウト付きの例:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("処理タイムアウト")
```

---

### ➕ プロパティ
単純なフィールドのように見える、Python の計算属性です。

**MT5Sugar は即座のアクセスのためにプロパティを使います:**

```python
# プロパティ - 括弧は不要！
balance = await sugar.balance       # sugar.get_balance() ではない
equity = await sugar.equity         # sugar.get_equity() ではない
margin = await sugar.margin         # sugar.get_margin() ではない
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# すべて async プロパティ
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**利点:**

- よりきれいな構文
- 属性アクセスのように見える
- 内部では依然として async
- 手早いスクリプトに向く

---

### コンテキストマネージャー
リソースの自動クリーンアップのための Python のパターンです。

**MT5Sugar は async with をサポートします:**
```python
# フルスタックを作成
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# コンテキストマネージャーで sugar を使う
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# 終わったらクリーンアップ
await account.disconnect()
```

**なぜコンテキストマネージャー？**

- よりきれいなコード構造
- 標準的な Python パターン
- スコープ付きのリソース利用

**重要: 手動のクリーンアップが必要**

終わったら `await account.disconnect()` を呼んでください。これは永続的な gRPC 接続（`account.channel`）を閉じ、リソースを解放します。

- 永続的な gRPC 接続を閉じる
- ネットワークリソースを解放する
- 接続リークを防ぐ
- 終了時の DEADLINE_EXCEEDED エラーを避ける

`disconnect()` を呼ばないと、接続が開いたままになり、プログラム終了時にリソースリークやエラーを引き起こす可能性があります。

**適切なクリーンアップを伴う推奨パターン:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # ここで作業
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # 常にクリーンアップ
```

---

## 📦 技術的な概念

### 自動正規化
取引パラメータをブローカーの要件へ自動的に調整することです。

**正規化される対象:**

- **数量:** ブローカーの volume step に丸められる（例: 0.01 lot）
- **価格:** シンボルの tick size/digits に丸められる（例: EURUSD は小数点以下 5 桁）
- **Stop Loss / Take Profit:** シンボルの精度に調整される

**どこで:** MT5 ターミナル自身が正規化を処理する（MT5Service と MT5Sugar の両方が恩恵を受ける）

**例:**
```python
# 渡す値: volume=0.0234
# ターミナルが正規化: volume=0.02（ブローカーの step が 0.01 の場合）
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**必要なら手動で正規化:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# volume step を取得
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# step に丸める
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# 結果: 0.02

# 価格正規化のためシンボルの digits を取得
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# 価格を digits に丸める
price = 1.09876543
normalized_price = round(price, digits)
# 結果: 1.09877（5 桁ブローカーの場合）
```

---

### リスクベースの volume 計算

固定の lot サイズではなく、金額ベースのリスクに基づいてポジションサイズを計算します。

**計算式:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**パラメータ:**

- `risk_amount` - リスクに取る金額（例: $50）
- `stop_loss_pips` - SL までの距離（pips、例: 20 pips）
- 結果: SL に当たったときにちょうど $50 をリスクに取る lot サイズ

**メソッド（MT5Sugar）:**

```python
# 指定リスクに対する volume を計算
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 50 pip SL で 2% リスク

# リスクベース計算で買う
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**ユースケース:** すべての取引で一貫したリスク管理。

---

### Points と Pips
**Point:** シンボルの最小の価格変動（1 tick）。

**Pip:** 伝統的な forex の単位（ほとんどのペアで 0.0001）。

**関係:**

- **5 桁ブローカー:** 1 pip = 10 points（EURUSD: 1.10000 から 1.10010 = 1 pip）
- **3 桁ブローカー:** 1 pip = 1 point（USDJPY: 110.00 から 110.01 = 1 pip）

**PyMT5 では:** すべての API が一貫性のために **points** を使います。

**変換:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# point のサイズを取得
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# 5 桁ブローカーでは point = 0.00001

# pips を points に変換
pips = 20
points = pips * 10  # 5 桁のペアの場合
```

**なぜ points？** すべての銘柄（forex、金属、指数、crypto）で共通だからです。

---

### Pip ベースのメソッド
forex トレーダー向けに、points の代わりに pips で動作する利便性メソッドです。

**メソッド（MT5Sugar）:**

```python
# pips で SL/TP を指定した成行注文
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# またはエイリアスを使う:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# またはエイリアスを使う:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# pips で SL/TP を指定した待機注文（絶対価格が必要）
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**利点:**

- SL/TP を pips で指定（forex トレーダーに馴染みがある）
- 価格への自動変換
- 手計算よりエラーが少ない

---

### Trailing Stop

利益の方向へ価格に追従する動的な Stop Loss です。

**仕組み:**

1. ポジションを初期 SL で開く
2. 利益が閾値（例: +40 pips）に達する
3. SL をブレイクイーブンまたはそれ以上に動かす
4. SL が一定距離で価格に追従し続ける
5. 価格が有利に動くにつれて利益を固定する

**実装例:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # 利益を確認するためポジションを取得
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # ドル
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # 5 桁の場合

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL は上げるのみ（BUY ポジションの場合）
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**ユースケース:** トレンド相場で利益を固定する。

---

### Hedging（ヘッジ）
現在の利益/損失水準を固定するために、反対のポジションを開くことです。

**仕組み:**

1. メインポジションが開いている（例: BUY EURUSD 0.1 lot）
2. 価格が自分に不利に動く（-50 pips）
3. ヘッジが発動: SELL EURUSD 0.1 lot
4. ネットポジション = 0（損失が -50 pips で固定される）

**目的:**

- stop-loss でクローズする代わりに損失を固定する
- ボラティリティ/ニュースの間、ポジションを保護する
- より良い退出機会を待つ

**実装:**
```python
# メインポジション
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... 価格が自分に不利に動く ...

# ヘッジ
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# ネットポジション = 0、損失を固定
```

**警告:** すべてのブローカー/規制がヘッジを許可しているわけではありません。米国のブローカーは通常ヘッジをサポートしていません。

---

### 待機注文（Pending Order）
価格が指定水準に達すると自動的に執行される注文です。

**種類:**

- **BUY LIMIT:** 現在より**下の**価格で買う（押し目の後に上昇を期待）
- **SELL LIMIT:** 現在より**上の**価格で売る（戻りの後に下落を期待）
- **BUY STOP:** 現在より**上の**価格で買う（上方ブレイクアウト）
- **SELL STOP:** 現在より**下の**価格で売る（下方ブレイクアウト）

**メソッド（MT5Sugar）:**

```python
# SL/TP なしの Buy limit
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# SL/TP ありの Buy limit
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# SL/TP なしの Sell stop
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# SL/TP ありの Sell stop（専用メソッドなし、sell_stop + modify を使う）
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC とプロトコルの用語

### gRPC

HTTP/2 を使う高性能な RPC（Remote Procedure Call）フレームワークです。

**PyMT5 では:**

- MT5Account 層が MT5 ターミナルに gRPC リクエストを送る
- ターミナルが gRPC サーバーを実行する（ゲートウェイ経由で設定）
- すべての操作で Request/Response パターン
- ノンブロッキング呼び出しのための Async/await

**接続のセットアップ:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**ドキュメント:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Google の言語非依存なデータシリアライズ形式です。

**PyMT5 では:**

- すべての MT5Account メソッドが protobuf の Request/Response を使う
- .proto ファイルから生成される
- 効率的なバイナリシリアライズ
- 型安全なメッセージ構造

**例:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account レベル - protobuf レスポンスを内部ですでにアンパック
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 返り値: float（例: 10000.0）
# 注意: このメソッドは返す前に内部で res.data.requested_value を取り出す

# MT5Service レベル - 結果は同じ、メソッド名が違うだけ
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# 返り値: float（例: 10000.0）
```

**MT5Account と MT5Service はどちらも、protobuf オブジェクトではなく、きれいな Python 型（float, int, str）を返します。**

---

### ℹ️ リターンコード

操作の成功/失敗を示す protobuf のリターンコードです。

**よくあるコード:**

- **10009** = 成功（TRADE_RETCODE_DONE）
- **10008** = 待機注文を発注（TRADE_RETCODE_PLACED）
- **10004** = Requote
- **10006** = リクエストが拒否された
- **10013** = 無効なリクエスト
- **10014** = 無効な数量
- **10015** = 無効な価格
- **10016** = 無効なストップ
- **10018** = マーケットがクローズ
- **10019** = 資金不足
- **10031** = 取引サーバーへの接続なし

**取引操作では常に returned_code を確認してください。**

**例:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"取引成功！ チケット: {result.order}")
elif result.returned_code == 10019:
    print("資金不足")
else:
    print(f"取引に失敗: code {result.returned_code}")
```

**ドキュメント:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 ストリーミングパターン
async ジェネレーターを使うリアルタイムデータストリームです。

**ストリーミングメソッド:**
```python
# tick データをストリーム
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # 自動クリーンアップ

# 取引イベントをストリーム
async for trade_data in account.on_trade():
    print(f"タイプ: {trade_data.type}")
    if trade_data.event_data:
        print(f"新規注文: {len(trade_data.event_data.new_orders)}")

# ポジション利益をストリーム（500ms ごとにポーリング）
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"チケット {pos.ticket}: ${pos.profit}")
```

**重要なルール:**

- ストリームの消費には `async for` を使う
- break でストリームを停止（自動クリーンアップ）
- 手動のクリーンアップは不要
- 時間制限には asyncio.timeout を使える（Python 3.11+）

**タイムアウト付き:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 最大 60 秒
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 以前 - 代わりに asyncio.wait_for を使う
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**ドキュメント:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ 取引用語

### 基本的な取引用語

MT5 を扱う前に、すべてのトレーダーが理解しておくべき中核的な取引概念です。

| 用語 | 説明 | 例 / 詳細 |
|------|-------------|-------------------|
| **Bid** | ブローカーがあなたから**買う**価格（あなたは Bid で**売る**） | EURUSD Bid: 1.10000 |
| **Ask** | ブローカーがあなたに**売る**価格（あなたは Ask で**買う**） | EURUSD Ask: 1.10002 |
| **Spread** | Ask と Bid の差（ブローカーの手数料） | Ask 1.10002 - Bid 1.10000 = 2 pips の spread |
| **Long / Buy** | BUY ポジションを開く（価格が上がると利益） | 1.10000 で EURUSD を買い、1.10050 でクローズ = +50 pips の利益 |
| **Short / Sell** | SELL ポジションを開く（価格が下がると利益） | 1.10000 で EURUSD を売り、1.09950 でクローズ = +50 pips の利益 |
| **Position** | 利益または損失になりうるオープンな取引（BUY または SELL） | 1.10000 で EURUSD を 0.1 lot BUY（現在 +$50 の利益） |
| **Order** | ポジションを開くための命令 | 成行注文（即時）、待機注文（指定価格で） |
| **Market Order** | 現在価格で即座に執行される注文 | 現在の Ask 価格で EURUSD を BUY |
| **Pending Order** | 価格が水準に達すると自動的に発動する注文 | 1.09950 の BUY LIMIT（価格がその水準に下がったとき） |
| **Lot / Volume** | ポジションサイズ（1 lot = 基軸通貨 100,000 単位） | 0.01 lot = 1,000 単位（マイクロロット） |
| **Stop Loss (SL)** | 自動的に損失を限定して手仕舞う価格水準 | 1.09950 の SL は損失を 50 pips に限定 |
| **Take Profit (TP)** | 自動的に利益を確定して手仕舞う価格水準 | 1.10050 の TP は 50 pips の利益を確定 |
| **Pip** | 価格変動の標準単位（ほとんどの forex で 0.0001） | EURUSD: 1.10000 から 1.10001 = 1 pip |
| **Point** | 最小の価格変動（1 tick） | 5 桁ブローカーの場合: 1 pip = 10 points |
| **Leverage** | ブローカーから借りる資本（例: 1:100） | 1:100 なら、$1,000 の証拠金で $100,000 を動かす |
| **Margin** | オープンポジションの担保として拘束される資金 | 1:100 レバレッジで EURUSD を 1 lot 開く = $1,000 の証拠金 |
| **Free Margin** | 新規ポジションを開くために利用可能な資金 | 残高 $10,000 - 証拠金 $1,000 = 余剰証拠金 $9,000 |
| **Balance** | オープンポジションを考慮しない口座資金 | 初回入金 + クローズ済み取引の損益 |
| **Equity** | 現在の口座評価額（残高 +/- 含み損益） | 残高 $10,000 + 含み益 $500 = Equity $10,500 |
| **Floating P/L** | オープンポジションの未実現損益 | ポジションが現在 +$50 の利益（未クローズ） |
| **Margin Level** | Equity と証拠金の比率（%） | Equity $10,500 / 証拠金 $1,000 = 1050% |
| **Margin Call** | 証拠金維持率が閾値を下回ったときの警告 | ブローカーは証拠金維持率 100% で警告 |
| **Stop Out** | 証拠金維持率が危機的に低いときの強制クローズ | ブローカーは証拠金維持率 50% でポジションをクローズ |
| **Drawdown** | ピークの残高/Equity からの下落 | ピーク $11,000 から現在 $10,000 = $1,000 の drawdown（9.09%） |
| **Slippage** | 期待価格と約定価格の差 | 要求 1.10000、約定 1.10003 = 3 pips の slippage |

**API 利用に不可欠:**

```python
# 価格を取得
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# 口座の状態を取得
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# ポジションを開く
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# ポジションをクローズ
await sugar.close_position(buy_ticket)

# SL/TP を変更
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risk Amount（リスク金額）
Stop Loss に当たった場合にリスクに取る金額です。

**例:** 1 取引あたり $50 のリスクは、SL に当たるとちょうど $50 を失うことを意味します。

**使われる場面:**

```python
# 50 pip SL で 2% リスクの volume を計算
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# リスクベース計算で開く
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# ちょうど残高の 2% をリスクに
```

---

### Breakeven（ブレイクイーブン）
リスクをなくすために Stop Loss をエントリー価格に動かすことです。

**例:**

- エントリー: 1.10000 で BUY
- 価格が 1.10050 に上昇（+50 pips の利益）
- SL を 1.09950 から 1.10000 に動かす（ブレイクイーブン）
- これでリスクフリー: 最悪でもブレイクイーブン

**実装:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid Trading（グリッドトレーディング）
現在価格の上下に等間隔で複数の待機注文を置くストラテジーです。

**仕組み:**

1. 現在価格より下に Buy Limit 注文を置く（例: 20 pips ごと）
2. 現在価格より上に Sell Limit 注文を置く（例: 20 pips ごと）
3. 価格が振動するにつれて注文が発動し、TP でクローズする
4. レンジ相場で最も効果的

**例:**
```
価格: 1.10000
Buy Limit:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limit: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**実装:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # pips を points に変換

    # Ask より下に Buy Limit
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Bid より上に Sell Limit
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**警告:** 高ボラティリティは多くの注文を発動させ、エクスポージャーを増やす可能性があります。

---

### Scalping（スキャルピング）
小さな利益（5〜25 pips）とタイトなストップ（10〜20 pips）で行う高速な取引ストラテジーです。

**特徴:**

- 非常に短い保有時間（秒〜分）
- 高い勝率、1 取引あたりの利益は小さい
- Risk:Reward は通常 1:1 〜 1:2
- 低い spreads が必要

**実装:**
```python
# 10 pip SL、15 pip TP でスキャルピング
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News Trading（ニューストレーディング）
重要なニュースイベントの前に、価格の両側に注文を置くことです。

**仕組み:**

1. ニュース前: 上に Buy Stop + 下に Sell Stop を置く
2. ニュース発表: 価格が一方向にブレイクする
3. 一方の注文が発動し、もう一方をキャンセルする
4. ボラティリティの急騰を捉える

**例:**
```
現在価格: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
ニュース -> 価格が 1.10050 に急騰 -> Buy Stop が発動 -> Sell Stop をキャンセル
```

**実装:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... ニュースを待つ ...

# 注意: MT5Sugar には delete_order メソッドがない
# 待機注文をキャンセルするには MT5Service か MT5Account レベルのメソッドを使う
```

**警告:** ニュース中の slippage は両方の注文を発動させることがあります。

---

### Volume Limits（数量の上限）
ポジションサイズに対するブローカーの制限です。

**取得方法:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**用途:** 数量の検証。

**検証:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # step に丸める
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 設定の用語

### settings.json

サンプルは設定を **`examples/0_common/settings.json`** から読み込みます — `examples/0_common/demo_helpers.py` の `load_settings()` が読み込むプレーンな JSON です。このプロジェクトには `.env` / 環境変数の層はありません。

**フィールド:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **必須**（`load_settings()` が検証）: `user`、`password`、`grpc_server`、`mt_cluster`、`test_symbol`。
- **任意:** `api_key` — `MRPC_API_KEY` 環境変数、次に `"TRIAL"` にフォールバックします。
- `host`、`port`、`test_volume` は参照用に残されていますが、`load_settings()` / `create_and_connect_mt5()` によって読み込まれることは**ありません**。

`grpc_server` は MetaRPC ゲートウェイのアドレス、`mt_cluster` は `connect_by_server_name()` に渡す MT5 サーバー名です。

**使い方:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # settings.json を読み込む
account = await create_and_connect_mt5(config)  # MT5Account を構築し、connect_by_server_name(server_name=config["mt_cluster"]) を呼ぶ
```

**警告:** `settings.json` は本物の認証情報を保持します — git の外に置いてください（`.gitignore` に追加）。

---

## コンポーネント横断の用語

### バッチ操作
複数のポジション/注文に対して、一度にアクションを実行することです。

**メソッド（MT5Sugar）:**
```python
# 全ポジションをクローズ
count = await sugar.close_all_positions()          # 全ポジション
count = await sugar.close_all_positions("EURUSD")  # シンボル指定のみ
```

**注意:** 待機注文を削除するには、MT5Service か MT5Account レベルのメソッドを使ってください。

**ユースケース:** 緊急退避、セッション終了時のクリーンアップ、ストラテジーのリセット。

---

### 📝 履歴クエリ
分析のために過去の注文とポジションを取得することです。

**メソッド（MT5Account）:**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# 注文履歴を取得
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# ポジション履歴を取得
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**ユースケース:** 成績分析、取引ログ、ストラテジーの検証。

---

### 教育用プロジェクト

PyMT5 のサンプルとヘルパーは教育用の素材および API のデモであり、本番の取引システムでは**ありません**。

**含意:**

- コードとパターンを学ぶ（YES）
- ニーズに合わせて変更する（YES）
- demo 口座でテストする（YES）
- ストラテジー構築のテンプレートとして使う（YES）
- 実際のお金でそのまま使わない（NO）
- 本番品質のリスク管理を期待しない（NO）
- すべてのエッジケースに対する適切なエラー処理を期待しない（NO）

**覚えておいてください:** これらは教育用のサンプルであり、実戦で鍛えられた本番システムではありません。

---

## Python 固有のパターン

### 例外処理
API エラーに対する Python のエラー処理の仕組みです。

**カスタム例外:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"接続に失敗: {e}")
except ApiExceptionMT5 as e:
    print(f"API エラー: {e}")
```

**取引操作のエラー:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"ポジションをオープン: チケット {ticket}")
except RuntimeError as e:
    # returned_code != 10009 の場合、MT5Sugar は RuntimeError を送出
    print(f"取引に失敗: {e}")
except Exception as e:
    print(f"予期しないエラー: {e}")
```

---

### 型ヒント
より良い IDE サポートのための、Python の任意の静的型付けです。

**すべての PyMT5 コードは型ヒントを使います:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """口座残高を取得する。"""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """マーケット価格で BUY ポジションを開く。

    Returns:
        int: チケット番号
    """
    pass
```

**利点:**

- IDE 自動補完
- 静的型チェック（mypy）
- より良いドキュメント
- 実行前にエラーを捕捉

---

### 🧱 Enum
名前付き定数のための Python の列挙型です。

**PyMT5 はマジックナンバーの代わりに enum を使います:**
```python
# MT5Sugar の enum
from pymt5.mt5_sugar import OrderType, Period

# Protobuf の enum
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# マジックナンバーの代わりに
order_type = OrderType.BUY  # 0 ではない
period = Period.TODAY       # 0 ではない

# シンボルプロパティ
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # 1 ではない
)

# 口座プロパティ
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # 0 ではない
)
```

**ドキュメント:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## 関連項目

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** - 完全な低レベル API リファレンス
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** - 中レベルのラッパー API
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** - 高レベルの Sugar API
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** - ストリーミング購読のガイド
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** - 完全なリターンコードリファレンス
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** - カスタムコードの書き方
- **[Your First Project](Your_First_Project.md)** - セットアップとクイックスタートガイド
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** - 利用可能なすべての enum
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** - protobuf 型を調べる

---

「安全に取引し、きれいにコードを書き、あなたの async 関数が常に優雅に await できますように。」
