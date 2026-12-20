# BID 価格を取得する (`get_bid`)

> **Sugar メソッド:** シンボルの現在の BID 価格を返します。

**API 情報:**

* **メソッド:** `sugar.get_bid(symbol)`
* **戻り値:** BID 価格（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 取引シンボル（例: "EURUSD"）。None の場合は default_symbol を使用 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `bid` | `float` | 現在の BID 価格 |

---

## 🏛️ 基本事項

* **概要:** BID 価格 - SELL できる価格（ロングを決済する / ショートを建てる）です。
* **必要な理由:** 現在の市場価格を確認し、エントリー/エグジットのポイントを計算するために使用します。
* **覚えておくこと:** 常に BID < ASK です（spread = ASK - BID）

---

## ⚡ 内部動作

```
MT5Sugar.get_bid(symbol)
    ↓ 呼び出し
MT5Service.get_symbol_tick(symbol)
    ↓ 呼び出し
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 ターミナル
```

**処理の流れ:**

1. **Sugar レイヤー:** シンボルを検証し、tick から bid フィールドを抽出します
2. **Service レイヤー:** SymbolTick データクラスを返します
3. **Account レイヤー:** 最後の tick を取得する gRPC 呼び出し
4. **結果:** 現在の BID 価格

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 使用するタイミング

**ロングポジションを決済する** - BID 価格で売る

**ショートポジションを建てる** - ショートのエントリー価格

**価格の監視** - 現在の市場価格を追跡する

**spread の計算** - BID と ASK を比較する

**注文の検証** - 価格が有利かを確認する

---

## 🔗 使用例

### 1) 現在の BID 価格を取得する

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# 出力: EURUSD BID: 1.08530
```

---

### 2) ロングを決済する前に価格が有利かを確認する

```python
# 1.08000 でロングポジションを保有しているとします
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"目標達成！ 利益: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"待機中... 現在の利益: {profit_pips:.1f} pips")
```

---

### 3) spread を計算する

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # pips に変換

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## 関連メソッド

**価格メソッド:**

* `get_ask()` - ASK 価格（買値）
* `get_spread()` - spread（points 単位）
* `get_price_info()` - 完全な価格データ（BID、ASK、spread、時刻）
* `wait_for_price()` - 価格の更新を待つ

**BID と ASK:**

```python
# BID = SELL する価格（ロングの決済、ショートの建玉）
bid = await sugar.get_bid("EURUSD")

# ASK = BUY する価格（ロングの建玉、ショートの決済）
ask = await sugar.get_ask("EURUSD")

# Spread = ブローカーの手数料
spread = ask - bid
```

---

## よくある落とし穴

### 1) ASK が必要なときに BID を使用する

```python
# 誤り - ロングポジションを建てるのに BID を使用
bid = await sugar.get_bid("EURUSD")
# ロングポジションは BID ではなく ASK で建てられます！

# 正しい - ロングを建てるには ASK を使用する
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) シンボルを指定しない

```python
# 誤り - デフォルトシンボルが設定されていない
sugar = MT5Sugar(service)  # default_symbol なし
bid = await sugar.get_bid()  # ValueError！

# 正しい - シンボルを指定するか、デフォルトを設定する
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # 動作します
# または
bid = await sugar.get_bid("EURUSD")  # 常に動作します
```

---

## プロのヒント

1. **ロングの決済には BID** - BID 価格で売ります

2. **ショートの建玉には BID** - ショートのエントリーは BID で

3. **常に ASK より低い** - BID + spread = ASK

4. **get_price_info() を使用する** - BID、ASK、spread を一度に取得します

5. **リアルタイムで更新** - 価格は tick ごとに変化します

---

## 📚 関連項目

- [get_ask](get_ask.md) - ASK 価格を取得する
- [get_spread](get_spread.md) - bid-ask spread を取得する
- [get_price_info](get_price_info.md) - BID、ASK、spread をまとめて取得する
