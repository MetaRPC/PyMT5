# 最大ロットサイズを取得 (`get_max_lot_size`)

> **Sugar メソッド:** 取引シンボルに許される最大ポジションサイズを返します。

**API 情報:**

* **メソッド:** `sugar.get_max_lot_size(symbol)`
* **戻り値:** 最大ロット数（lots、float）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 入力パラメータ

| パラメータ | 型 | 必須 | デフォルト | 説明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | はい | - | 取引シンボル（例: "EURUSD"） |

---

## 戻り値

| 型 | 説明 |
|------|-------------|
| `float` | 最大ロット数（例: ほとんどの forex ペアで 100.0） |

---

## 🏛️ 基本事項

**機能:**

- ブローカーが許可する最大ロットサイズを取得します
- シンボル固有の制約です
- ロット数の検証に不可欠です
- シンボルの取引パラメータの一部です

**主な動作:**

- ブローカーが定義する最大値を返します
- forex メジャーでは通常 100.0 lots
- シンボルのタイプによって異なることがあります
- この上限を超えると注文が拒否されます
- SymbolInfo.volume_max と同じです

---

## ⚡ 内部の仕組み

```
MT5Sugar.get_max_lot_size()
    ↓ 呼び出し
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ 呼び出し
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 ターミナル
    ↓ 最大ロット数を返す
```

**呼び出しチェーン:**

1. Sugar は SYMBOL_VOLUME_MAX プロパティを指定して Service.get_symbol_double() を呼び出します
2. Service は Account.symbol_info_double() へ転送します
3. Account はプロパティの enum を付けて gRPC リクエストを送信します
4. ターミナルはシンボルの最大ロット数を取得します
5. float 値（最大 lots）を返します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## 使用するタイミング

**`get_max_lot_size()` を使う場面:**

- 大きなポジションサイズを検証する
- ポジションサイズの検証ツールを構築する
- 取引の上限を確認する
- 計算したロット数をクランプする
- リスク管理システムを構築する

**使わない場面:**

- すでに SymbolInfo がある（info.volume_max を使用）
- 小さなポジションを取引する（上限に達する可能性が低い）
- 最大値がハードコードされ、既知
- ロット数を検証しない

---

## 🔗 例

### 例 1: 最大ロットサイズを確認する

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("最大ロットサイズ:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# 出力:
# 最大ロットサイズ:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### 例 2: 取引前にロット数を検証する

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # 大きすぎる

    # 最大値を取得
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"エラー: {desired_volume} lots は最大の {max_volume} を超えています")
        print(f"最大値に減らします: {max_volume}")
        desired_volume = max_volume

    # これで安全に取引できる
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"発注した注文: {ticket} ({desired_volume} lots)")

# 出力:
# エラー: 150.0 lots は最大の 100.0 を超えています
# 最大値に減らします: 100.0
# 発注した注文: 123456789 (100.0 lots)
```

### 例 3: 計算したロット数をクランプする

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # リスクに基づいてポジションサイズを計算
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # 高リスク
        sl_pips=10  # 狭い SL
    )

    print(f"計算したロット数: {calculated_volume} lots")

    # 制約を取得
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # 範囲にクランプ
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"ロット数をクランプ: {final_volume} lots")

    # 安全なロット数で取引
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"発注した注文: {ticket}")

# 出力:
# 計算したロット数: 200.0 lots
# ロット数をクランプ: 100.0 lots
# 発注した注文: 123456789
```

---

## よくある落とし穴

**落とし穴 1: すべてのシンボルで最大値が同じだと思い込む**
```python
# エラー: 最大値はシンボルによって異なります
max_forex = 100.0  # forex 用にハードコード

# 暗号資産は異なる最大値を持つ可能性があります
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # 失敗する可能性があります
```

**解決策:** 常に動的に取得します
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**落とし穴 2: 最小値も確認しない**
```python
# 最大値のみを確認
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# しかし最小値が 0.01 かもしれません
await sugar.buy_market("EURUSD", volume=volume)  # 失敗します
```

**解決策:** 最小値と最大値の両方を確認します
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**落とし穴 3: 小さな丸め誤差で超過する**
```python
# 浮動小数点のため計算がわずかに超過することがあります
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# 厳密な比較で失敗
if calculated > max_vol:
    # 不必要に切り下げる
```

**解決策:** 先に volume step に丸めます
```python
info = await sugar.get_symbol_info("EURUSD")

# 刻みに丸める
volume = round(calculated / info.volume_step) * info.volume_step

# 次にクランプ
volume = min(volume, info.volume_max)
```

---

## プロのヒント

**ヒント 1: ロット数検証のヘルパー**
```python
async def validate_volume(sugar, symbol, volume):
    """ロット数を検証して制約に調整します。"""
    info = await sugar.get_symbol_info(symbol)

    # 刻みに丸める
    volume = round(volume / info.volume_step) * info.volume_step

    # 範囲にクランプ
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# 使用例
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"{desired} から {safe_volume} に調整")
```

**ヒント 2: すべてのロット数制約を取得する**
```python
async def get_volume_constraints(sugar, symbol):
    """ロット数に関するすべての制約を取得します。"""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# 使用例
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"ロット数の範囲: {constraints['range']}")
print(f"刻み: {constraints['step']}")
print(f"取りうる値: {constraints['step_count']}")

# 出力:
# ロット数の範囲: 0.01 - 100.0
# 刻み: 0.01
# 取りうる値: 9991
```

**ヒント 3: 安全なロット数計算ツール**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """すべての制約を確保しながらロット数を計算します。"""
    info = await sugar.get_symbol_info(symbol)

    # 刻みに丸める
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # 範囲にクランプ
    if volume < info.volume_min:
        print(f"ロット数 {desired_volume} は最小 {info.volume_min} を下回るため、最小値を使用します")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"ロット数 {desired_volume} は最大 {info.volume_max} を上回るため、最大値を使用します")
        volume = info.volume_max

    # 最終検証
    if volume != desired_volume:
        print(f"ロット数を調整: {desired_volume} → {volume}")

    return volume

# 使用例
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# 出力: ロット数 150.0 は最大 100.0 を上回るため、最大値を使用します
# 出力: ロット数を調整: 150.0 → 100.0
```

---

## 📚 関連項目

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 完全なシンボル情報を取得（volume_max を含む）
- [calculate_position_size](calculate_position_size.md) - リスクでポジションサイズを計算
- [can_open_position](can_open_position.md) - ポジションを開けるか検証
