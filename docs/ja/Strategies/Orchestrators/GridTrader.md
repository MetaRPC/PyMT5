# Grid Trading Orchestrator

> 現在価格の周りに固定の価格ステップで待機 stop 注文のネットワークを配置し、注文がトリガーしてクローズするたびにそのレベルを再配置します — 実行期間全体にわたってグリッドを維持します。

!!! warning "実演のみ — 本番環境向けではない"
    このオーケストレーターは戦略のアイデアと、その背後にある API 呼び出しを示します。実際のデプロイには、適切なポジションサイジング、slippage 制御、ログ記録、監視、広範なテストが必要です。**デモ口座** でのみ実行してください。

→ ソース: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## 何をするか

中心価格の上下に固定の pip ステップで待機注文のグリッドを構築し、それぞれに次のレベルへの take-profit を設定します。トリガーされた注文が TP でクローズすると、そのレベルに新しい注文を配置し直すため、グリッドが機能し続けます — レンジの振動相場に理想的です。

## 仕組み

1. 現在価格を読み取り、その周り（中心）にグリッドレベルを計算。
2. 待機注文を配置 — ヘッジンググリッドでは上に `BUY_STOP`、下に `SELL_STOP`。
3. `stream_opened_tickets()` を通して注文 / ポジションのチケットをポーリング。
4. あるレベルの注文がトリガーして TP でクローズすると、そのレベルに新しい注文を配置。
5. `duration_minutes` の間構造を維持し、その後シャットダウン時にすべての待機注文をキャンセル。

### 2 つのモード

- **ヘッジング**（双方向）: 上に `BUY_STOP` + 下に `SELL_STOP` — どちらの方向の振動からも利益を得る。
- **ディレクショナル**（一方向）: `BUY_STOP` のみ、または `SELL_STOP` のみ — 明確なトレンドに従い、アクティビティは低い。

## パラメーター

| パラメーター | 型 | デフォルト | 意味 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 注文の配置、チケットストリーム、気配値。 |
| `sugar` | `MT5Sugar` | — | point/digits 用の `get_symbol_info()`。 |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` または `DIRECTIONAL`。 |
| `grid_step_pips` | `float` | `20.0` | レベル間の距離。 |
| `levels_above` | `int` | `3` | 中心より上のレベル数。 |
| `levels_below` | `int` | `3` | 中心より下のレベル数。 |
| `volume_per_level` | `float` | `0.01` | 各注文のボリューム。 |
| `take_profit_pips` | `float \| None` | `None` | TP 距離（`None` → `grid_step_pips` を使用）。 |
| `update_interval_ms` | `int` | `1000` | ポーリング間隔（ms）。 |
| `dry_run` | `bool` | `False` | 実際の注文を配置せずにシミュレート。 |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` がループを実行します。

## グリッドの例

EURUSD、中心 1.2000、ステップ 20 pips、上 3 / 下 3（ヘッジング）:

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020 の BUY がトリガーして TP（1.2040）でクローズすると、1.2020 に新しい `BUY_STOP` が配置し直されます。

## 実行する

```bash
cd examples
python main.py grid          # または: gridtrading、またはメニュー項目 [13]
```

## 最小限の使い方

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType はオーケストレーターモジュール（13_grid_trader.py）にあります

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用する API メソッド

- **MT5Service:** `stream_opened_tickets()`（中核、ポーリング）、`place_order()`、`close_order()`、`get_symbol_tick()`。
- **MT5Sugar:** `get_symbol_info()`、`get_balance()`、`get_price_info()`。

## 注意

- **レンジ** 相場で最も効果的; 強い一方向のトレンドでは反対側のストップに当たり続ける（その場合は `DIRECTIONAL` を使う）。
- `OrderSendRequest` とともに `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` を使用; 待機注文は `close_order()` 経由でキャンセルされる。
- チケットの追跡は **ポーリングベース**（`stream_opened_tickets()`）であり、イベントベースの `stream_trade_updates()` ではない。
- 適切なシャットダウンはグリッドが作成したすべての待機注文をキャンセルする。

## 関連項目

- [Strategies — マスター概要](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
