# spread を取得する (`get_spread`)

> **Sugar メソッド:** 現在の spread（ASK - BID）を価格単位で返します。

**API 情報:**

* **メソッド:** `sugar.get_spread(symbol)`
* **戻り値:** spread（`float`、pips ではなく価格単位）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 取引シンボル（例: "EURUSD"）。None の場合は default_symbol を使用 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `spread` | `float` | 現在の spread（ASK - BID）、価格単位 |

---

## 🏛️ 基本事項

* **概要:** spread = ASK - BID、取引ごとのブローカーの手数料です。
* **必要な理由:** 取引コストを評価し、spread の低い時間帯を選びます。
* **計算式:** spread（pips）= (ASK - BID) × 10000（EURUSD の場合）

---

## ⚡ 内部動作

```
MT5Sugar.get_spread(symbol)
    ↓ 呼び出し
MT5Service.get_symbol_tick(symbol)
    ↓ 呼び出し
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 ターミナル
```

**計算:** Sugar レイヤーが `tick.ask - tick.bid` を計算します

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 使用するタイミング

**コスト分析** - 取引手数料を把握する

**取引のタイミング** - spread の低い時間帯を選ぶ

**ブローカー比較** - 約定コストを比較する

**スキャルピング** - 短期戦略にとって重要

**リスク計算** - spread を P/L に織り込む

---

## 🔗 使用例

### 1) 現在の spread を確認する

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # pips に変換

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# 出力: Spread (pips): 1.2
```

---

### 2) 取引前に spread が低くなるのを待つ

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"良好な spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"spread が高すぎます: {spread_pips:.1f} pips - 待機中")
```

---

### 3) 損益分岐価格を計算する

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# ASK で買った後、損益分岐には価格が spread の分だけ上昇する必要があります
breakeven = ask + spread

print(f"エントリー (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"損益分岐:   {breakeven:.5f}")
print(f"必要な変動:    利益まで {spread * 10000:.1f} pips")
```

---

## 関連メソッド

**価格メソッド:**

* `get_bid()` - BID 価格
* `get_ask()` - ASK 価格
* `get_price_info()` - spread を含む完全な価格データ
* `get_symbol_info()` - 標準的な spread を含むシンボルのパラメータ

**手動計算:**

```python
# このメソッドは自動的に次を返します:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# または get_spread() を直接使用:
spread = await sugar.get_spread("EURUSD")
```

---

## よくある落とし穴

### 1) 価格単位と pips の混同

```python
# 誤り - spread は pips ではなく価格単位です
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # 間違い！ 1.2 ではなく 0.00012 と表示されます

# 正しい - pips に変換する
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) 利益計算で spread を考慮しない

```python
# 誤り - spread を無視している
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # spread を考慮していません！

# 正しい - spread は既に織り込まれている
# ASK で買い BID で売る場合、spread は自動的なコストです
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # spread コストを含みます
```

---

## プロのヒント

1. **時間帯によって変動** - spread は流動性が低いとき（ニュース、市場の始値/終値付近）に拡大します

2. **低いほど良い** - 標準的な EURUSD の spread: 0.5～2 pips

3. **隠れたコスト** - spread はすべての取引で、エントリーとエグジットの両方で支払われます

4. **スキャルピングの大敵** - spread が高いと短期取引は利益を出しにくくなります

5. **get_price_info() を使用する** - BID、ASK、spread を1回の呼び出しで取得します

---

## 📚 関連項目

- [get_bid](get_bid.md) - BID 価格を取得する
- [get_ask](get_ask.md) - ASK 価格を取得する
- [get_price_info](get_price_info.md) - BID、ASK、spread をまとめて取得する
