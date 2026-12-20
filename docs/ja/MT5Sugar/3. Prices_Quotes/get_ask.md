# ASK 価格を取得する (`get_ask`)

> **Sugar メソッド:** シンボルの現在の ASK 価格を返します。

**API 情報:**

* **メソッド:** `sugar.get_ask(symbol)`
* **戻り値:** ASK 価格（`float`）
* **レイヤー:** HIGH (MT5Sugar)

---

## メソッドシグネチャ

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ 入力 / 出力

| 入力 | タイプ | 説明 |
|-------|------|-------------|
| `symbol` | `Optional[str]` | 取引シンボル（例: "EURUSD"）。None の場合は default_symbol を使用 |

| 出力 | タイプ | 説明 |
|--------|------|-------------|
| `ask` | `float` | 現在の ASK 価格 |

---

## 🏛️ 基本事項

* **概要:** ASK 価格 - BUY できる価格（ロングを建てる / ショートを決済する）です。
* **必要な理由:** ロングポジションを建てる、ショートポジションを決済する、約定価格を確認するために使用します。
* **覚えておくこと:** 常に ASK > BID です（spread を支払います）

---

## ⚡ 内部動作

```
MT5Sugar.get_ask(symbol)
    ↓ 呼び出し
MT5Service.get_symbol_tick(symbol)
    ↓ 呼び出し
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 ターミナル
```

**関連ファイル:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## 使用するタイミング

**ロングポジションを建てる** - ASK 価格で買う

**ショートポジションを決済する** - ショートの決済価格

**エントリーコストを計算する** - ASK + spread

**spread の監視** - ASK - BID

**注文の検証** - 有利な価格かを確認する

---

## 🔗 使用例

### 1) 現在の ASK でロングポジションを建てる

```python
ask = await sugar.get_ask("EURUSD")
print(f"ASK でロングを建てます: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# ポジションは ASK 価格で建てられます
```

---

### 2) spread を含むエントリーコストの合計を計算する

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"コスト:   ASK + spread = {ask:.5f}")
```

---

### 3) 有利な ASK 価格を待つ

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"良い価格です！ ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## 関連メソッド

**価格メソッド:**

* `get_bid()` - BID 価格（売値）
* `get_spread()` - spread（points 単位）
* `get_price_info()` - 完全な価格データ
* `wait_for_price()` - 価格の更新を待つ

**価格の関係:**
```python
# ASK = BUY する価格
ask = await sugar.get_ask("EURUSD")

# BID = SELL する価格
bid = await sugar.get_bid("EURUSD")

# 常に成り立つ:
assert ask > bid
```

---

## よくある落とし穴

### 1) BID が必要なときに ASK を使用する

```python
# 誤り - ロングの決済に ASK を使用
ask = await sugar.get_ask("EURUSD")
# ロングポジションは ASK ではなく BID で決済されます！

# 正しい - ロングは BID で決済する
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) spread のコストを忘れる

```python
# 誤り - spread を考慮していない
ask = await sugar.get_ask("EURUSD")
# 損益分岐には、価格が spread の分だけ動く必要があります！

# 正しい - spread を織り込む
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"損益分岐点に達するだけでも {spread_pips:.1f} pips 必要です")
```

---

## プロのヒント

1. **ロングを建てるには ASK** - ASK 価格で買います

2. **ショートを決済するには ASK** - ショートの決済は ASK で

3. **常に BID より高い** - ASK = BID + spread

4. **spread はあなたのコスト** - 利益を出すには spread を上回る必要があります

5. **get_price_info() を使用する** - BID と ASK を同時に取得します

---

## 📚 関連項目

- [get_bid](get_bid.md) - BID 価格を取得する
- [get_spread](get_spread.md) - bid-ask spread を取得する
- [get_price_info](get_price_info.md) - BID、ASK、spread をまとめて取得する
