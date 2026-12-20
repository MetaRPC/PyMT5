# MT5Sugar - マスター概要

> Python での MetaTrader 5 取引自動化のための高レベルの便利メソッド

**MT5Sugar** は `MT5Service` のインスタンスをラップし（継承ではなくコンポジション）、次のための便利なメソッドを追加します:

- リスクに基づくポジションサイジング（リスク率、pip ベースの SL/TP）
- ボリュームと価格の自動正規化
- 一括操作（全ポジションの決済、複数トレードの管理）
- 履歴分析と統計
- トレード前の検証と証拠金チェック
- リアルタイムの P/L 監視とポジション追跡
- 簡素化された接続管理

---

## カテゴリ別ナビゲーション

### 🔌 [01] 接続

**MT5 ターミナルに接続し、接続ステータスを確認**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `quick_connect()` | クラスター名を使って接続（推奨） | [ドキュメント](1.%20Connection/quick_connect.md) |
| `is_connected()` | MT5 に接続されているか確認 | [ドキュメント](1.%20Connection/is_connected.md) |
| `ping()` | 接続が有効か確認 | [ドキュメント](1.%20Connection/ping.md) |

---

### 💰 [02] 口座プロパティ

**口座残高と証拠金メトリクスへのクイックアクセス**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `get_balance()` | 口座残高（実現利益のみ） | [ドキュメント](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | 現在の Equity（残高 + 変動 P/L） | [ドキュメント](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | 現在使用中の証拠金 | [ドキュメント](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | 新規ポジション用の余剰証拠金 | [ドキュメント](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | 証拠金維持率のパーセント（Equity / Margin x 100） | [ドキュメント](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | すべてのオープンポジションの変動損益の合計 | [ドキュメント](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | 1回の呼び出しで完全な口座スナップショット | [ドキュメント](2.%20Account_Properties/get_account_info.md) |

**プロパティ構文:**

- `balance` -- `get_balance()` に相当する async プロパティ | [ドキュメント](2.%20Account_Properties/balance_property.md)

**データ構造:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] 価格と気配値

**現在のマーケット価格を扱う**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `get_bid()` | シンボルの現在の BID 価格 | [ドキュメント](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | シンボルの現在の ASK 価格 | [ドキュメント](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | 価格単位での現在の spread（ASK - BID） | [ドキュメント](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | 完全な価格スナップショット（bid、ask、spread、time） | [ドキュメント](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | タイムアウト付きで有効な価格を待つ | [ドキュメント](3.%20Prices_Quotes/wait_for_price.md) |

**データ構造:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] シンプルな取引

**SL/TP なしで成行注文と待機注文を出す**

#### 成行注文

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `buy_market()` | 現在の ASK 価格で BUY | [ドキュメント](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | 現在の BID 価格で SELL | [ドキュメント](4.%20Simple_Trading/sell_market.md) |

#### 待機注文

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- 現在価格より下で買う | [ドキュメント](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- 現在価格より上で売る | [ドキュメント](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- 現在価格より上で買う（ブレイクアウト） | [ドキュメント](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- 現在価格より下で売る（ブレイクダウン） | [ドキュメント](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] SL/TP 付きの取引

**1回の呼び出しで Stop Loss と Take Profit 付きの注文を出す**

`sl_pips` / `tp_pips` パラメータにより、絶対価格値と pip ベースの表記の両方に対応します。

#### SL/TP 付きの成行注文

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | SL/TP 付きの BUY（価格または pips） | [ドキュメント](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SL/TP 付きの SELL（価格または pips） | [ドキュメント](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### SL/TP 付きの待機注文

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | SL/TP 付きの Buy Limit | [ドキュメント](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | SL/TP 付きの Sell Limit | [ドキュメント](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**例:**
```python
# BUY EURUSD: 50 pip SL、100 pip TP（1:2 R:R）
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] ポジション管理

**既存のポジションを変更・決済**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `close_position()` | チケットでポジション全体を決済 | [ドキュメント](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | 指定したボリュームで部分決済 | [ドキュメント](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | すべてのオープンポジションを決済（任意でシンボル指定） | [ドキュメント](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL や TP を変更（None を渡すと維持） | [ドキュメント](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Stop Loss のみを変更 | [ドキュメント](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Take Profit のみを変更 | [ドキュメント](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] ポジション情報

**オープンポジションの照会と分析**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `get_open_positions()` | すべてのオープンポジションを取得 | [ドキュメント](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | チケットで特定のポジションを取得（見つからなければ None） | [ドキュメント](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | 特定シンボルのすべてのポジションを取得 | [ドキュメント](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | ポジションが存在するか確認（任意でシンボル指定） | [ドキュメント](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | オープンポジションの総数 | [ドキュメント](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | すべてのポジションの変動 P/L の合計 | [ドキュメント](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | 特定シンボルの変動 P/L | [ドキュメント](7.%20Position_Information/get_profit_by_symbol.md) |

**データ構造:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] 履歴と統計

**取引履歴とパフォーマンス分析を取得**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `get_deals()` | 指定期間の決済済みポジション | [ドキュメント](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | 指定期間の実現 P/L の合計 | [ドキュメント](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | 包括的な日次統計 | [ドキュメント](8.%20History_Statistics/get_daily_stats.md) |

**`get_deals()` の便利ラッパー:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK（月曜から現在まで）
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**`get_profit()` の便利ラッパー:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**データ構造:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] シンボル情報

**シンボルのプロパティと取引条件**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `get_symbol_info()` | 1回の呼び出しで完全なシンボルパラメータ | [ドキュメント](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | ブローカーで利用可能なすべてのシンボルのリスト | [ドキュメント](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | シンボルが存在し利用可能か確認 | [ドキュメント](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | points 単位での最小 SL/TP 距離 | [ドキュメント](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | シンボル価格の小数精度 | [ドキュメント](9.%20Symbol_Information/get_symbol_digits.md) |

**データ構造:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] リスク管理

**ポジションサイジング、証拠金計算、トレード前の検証**

| メソッド | 説明 | ドキュメント |
|--------|-------------|---------------|
| `calculate_position_size()` | リスク率から lot サイズを自動計算 | [ドキュメント](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | 特定のポジションに必要な証拠金 | [ドキュメント](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | MT5 の order_check による完全なトレード前検証 | [ドキュメント](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | シンボルの取引可能な最大ボリューム | [ドキュメント](10.%20Risk_Management/get_max_lot_size.md) |

**例:**
```python
# 50 pip SL でリスク 2% になる lot サイズを自動計算
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## よくあるユースケース

### 1. シンプルな成行注文
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"ポジションを建てました: #{ticket}")
```

### 2. pips での SL/TP 付き成行注文
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} を建てました（1:2 R:R）")
```

### 3. リスクに基づくポジションサイジング
```python
symbol = "EURUSD"
risk_percent = 2.0      # 残高の 2% をリスクにする
sl_pips = 50            # 50 pip の stop loss

# lot サイズを自動計算
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# 取引前に検証
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"取引できません: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"ポジション #{ticket} を建てました（リスク {risk_percent}%）")
```

### 4. 完全な取引ワークフロー
```python
# ステップ1: 接続
await sugar.quick_connect("FxPro-MT5 Demo")

# ステップ2: シンボルを確認
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("シンボルが利用できません")

# ステップ3: ポジションサイズを計算（リスク 2%）
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# ステップ4: 検証
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"取引できません: {reason}")

# ステップ5: 取引
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"ポジション #{ticket} を建てました")
```

### 5. ポジションを監視しドローダウンで決済
```python
total_profit = await sugar.get_total_profit()
print(f"変動 P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("ドローダウン $500 -- すべてのポジションを決済します")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} 件のポジションを決済しました")
```

### 6. 日次パフォーマンスレポート
```python
info = await sugar.get_account_info()
print(f"口座: #{info.login}, 残高: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"本日 -- 約定: {stats.deals_count}, 利益: ${stats.profit:.2f}")
```

### 7. シンボル別の分析
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} のオープンポジション有無: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} の変動 P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{symbol} の {closed} 件のポジションを決済しました")
```

### 8. 検証付きの待機注文
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# 現在価格を取得
price_info = await sugar.get_price_info(symbol)
print(f"現在の bid: {price_info.bid}, ask: {price_info.ask}")

# 証拠金を検証
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("証拠金が不足しています")

# 現在価格より下に Buy Limit を出す
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit を出しました: #{ticket}")
```

### 9. 週次パフォーマンスの追跡
```python
deals = await sugar.get_deals_this_week()
print(f"今週のトレード数: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"勝率: {win_rate:.1f}%")
    print(f"合計利益: ${total_profit:.2f}")
```

### 10. 複数シンボルのポートフォリオ
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("ポートフォリオの状況")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} 件のポジション, P/L: ${profit:.2f}")

print(f"\n変動 P/L の合計: ${total_floating:.2f}")
```

---

## 関連ドキュメント

- **MT5Account** -- 低レベルの gRPC/Proto メソッド | [MT5Account 概要](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- 中レベルのサービスレイヤー | [MT5Service 概要](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar**（このドキュメント）-- 高レベルの便利メソッド

---

## アーキテクチャ

```
MT5Sugar（高レベル）  <-- 現在地
    |  簡素化された取引、リスク管理、分析
    v
MT5Service（中レベル）
    |  型変換、タイムアウト管理
    v
MT5Account（低レベル）
    |  直接の gRPC/Protobuf 呼び出し
    v
MetaTrader 5 ターミナル
```

**レイヤーの比較:**

| 機能 | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| 複雑さ | 低レベルの Proto | 中レベルの型付き | 高レベルの便利さ |
| 学習曲線 | 急 | 中程度 | ゆるやか |
| 冗長さ | 高 | 中 | 低 |
| リスク管理 | 手動 | 手動 | 組み込み |
| ポジションサイジング | 手動 | 手動 | 自動 |
| SL/TP | 価格のみ | 価格のみ | pips または価格 |
| ユースケース | カスタムラッパー | 標準的なアプリ | 取引ボット |

---

## 規約

- すべてのメソッドは async です -- 常に `await` を使います
- 価格は常に絶対値です（例: 1.08500）。相対値ではありません
- ボリュームは常に lots 単位です（例: 0.1）。通貨単位ではありません
- **Points** -- 最小の価格刻み（5桁の場合: 0.00001）
- **Pips** -- 標準的なトレーダー単位（5桁の場合: 1 pip = 10 points = 0.0001）
- `sl_pips` / `tp_pips` パラメータは pips を受け取ります
- `get_min_stop_level()` は points を返します（pips ではありません）
- タイムアウトは組み込みです（通常 5 秒）-- 指定する必要はありません
- すべての時刻は MT5 サーバー時間です（ローカル時間ではありません）
- シンボル名は大文字小文字を区別します -- 大文字を使います（例: "EURUSD"）
- `get_profit()` は総利益を返します -- commission/swap は差し引きません。純額には `get_daily_stats()` を使います
- `get_deals()` は1リクエストあたり最大 10,000 件のポジションを返します -- 大きな日付範囲は分割してください

---

## ベストプラクティス

### リスク管理

```python
# リスクに基づく取引には必ず calculate_position_size を使う
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # 良い例

# 固定の lot サイズを使わない -- 口座サイズに合わせてスケールしない
# volume = 0.1  # 悪い例
```

### トレード前の検証

```python
# 取引前に必ず検証する
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"取引できません: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### エラー処理

```python
# 必ずエラーを確認する
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"成功: #{ticket}")
except RuntimeError as e:
    print(f"取引に失敗しました: {e}")
```

### pip ベースのメソッドを使う

```python
# pip ベースの表記を優先する（より直感的）
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # 良い例

# 手動で価格を計算する代わりに（間違いやすい）
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # 悪い例 -- 手動計算
```

### 接続管理

```python
# 取引前に接続を確認する
if not sugar.is_connected():  # is_connected() は同期的（await なし）
    await sugar.quick_connect("FxPro-MT5 Demo")

# ping で確認する
if not await sugar.ping():
    raise RuntimeError("接続が失われました")
```

---

## クイックスタート

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. インスタンスを作成
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. 接続
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. ポジションサイズを計算（リスク 2%）
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. 検証
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"取引できません: {reason}")

    # 5. pips で取引
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"ポジション #{ticket} を建てました")
    print(f"リスク: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

まずは `buy_market_with_sltp()`、`calculate_position_size()`、`can_open_position()` から始めてください -- この3つのメソッドで取引ニーズの 80% をカバーできます。
