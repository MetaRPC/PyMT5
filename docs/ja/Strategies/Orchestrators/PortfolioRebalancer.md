# Portfolio Rebalancer Orchestrator

> 複数シンボルのポートフォリオを目標ウェイトに保ちます。口座 Equity からポジションをサイジングし、各シンボルのシェアを監視し、配分がしきい値を超えて乖離するたびに取引して引き戻します。

!!! warning "実演のみ — 本番環境向けではない"
    このオーケストレーターは戦略のアイデアと、その背後にある API 呼び出しを示します。実際のデプロイには、適切なポジションサイジング、slippage 制御、ログ記録、監視、広範なテストが必要です。**デモ口座** でのみ実行してください。

→ ソース: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## 何をするか

複数のシンボルにわたる目標配分（例: EURUSD 40% / GBPUSD 30% / USDJPY 30%）を維持します。現在の Equity から各目標の適切なボリュームを計算し、ポジションをオープンし、その後各シンボルの Equity に占めるシェアを監視します。シンボルが `rebalance_threshold` を超えて乖離すると、取引して目標を復元します。

## 仕組み

1. 口座 Equity を読み取り、目標パーセンテージからシンボルごとのボリュームを計算。
   *（例: Equity $9,600 → EURUSD 40% ≈ 0.64 lot、GBPUSD 30% ≈ 0.48 lot）*
2. ポートフォリオのポジションをオープン（目標ごとに 1 つ）。
3. `stream_position_profits()` を通して P&L をストリーミングし、各シンボルの現在のシェアを再計算。
4. いずれかのシンボルの乖離が `rebalance_threshold` を超えると、リバランスをトリガー — オーバーウェイトのシンボルを減らし、アンダーウェイトのものに追加。
5. `duration_minutes` の間実行し、その後終了時にすべてのポートフォリオポジションをクローズ。

## パラメーター

| パラメーター | 型 | デフォルト | 意味 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | ストリーミングと気配値。 |
| `sugar` | `MT5Sugar` | — | 口座情報、ポジション、シンボル情報、オープン / クローズ。 |
| `targets` | `list[PortfolioTarget]` | — | 目標配分（下記参照）。 |
| `rebalance_threshold` | `float` | `5.0` | リバランスをトリガーする最小乖離 %。 |
| `check_interval_ms` | `int` | `5000` | 配分を再チェックする頻度（ms）。 |
| `dry_run` | `bool` | `False` | 実行せずにリバランスをログ記録。 |

`PortfolioTarget` のフィールド: `symbol: str`、`target_percent: float`（0〜100）、`direction: str`（`"BUY"` または `"SELL"`）。

`await start(duration_minutes=3.0, cancellation_event=None)` がループを実行します。

## シナリオ例

目標 EURUSD 40% / GBPUSD 30% / USDJPY 30%。価格変動後: EURUSD が 50%（+10%）に乖離し、GBPUSD と USDJPY がそれぞれ 25%（−5%）に。リバランス → EURUSD を減らし、GBPUSD と USDJPY に追加 → 40/30/30 に戻る。

## 実行する

```bash
cd examples
python main.py rebalancer    # または: portfolio、またはメニュー項目 [15]
```

## 最小限の使い方

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget はオーケストレーターモジュール（15_portfolio_rebalancer.py）にあります

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## 使用する API メソッド

- **MT5Service:** `stream_position_profits()`、`get_symbol_tick()`、`close_order()`（`OrderCloseRequest` 経由でポジションをクローズ）。
- **MT5Sugar:** `get_account_info()`、`get_open_positions()`、`buy_market()` / `sell_market()`。

## 注意

- ボリュームは Equity と目標パーセンテージから計算されるため、デモのポジションはかなり大きくなることがある（多くの場合それぞれ 0.5〜1.0 lot）; 5.0 lots の安全上限が適用される。
- デモは **デモ互換** です: 単純な証拠金見積もり（1 lot あたり ≈ $6,000）を使い、`order_check()` / `order_calc_margin()` をスキップする。
- すべてのポートフォリオポジションは実行終了時に自動的にクローズされる。

## 関連項目

- [Strategies — マスター概要](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
