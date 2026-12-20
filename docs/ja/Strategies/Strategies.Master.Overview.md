# Strategies — マスター概要

> すばやく全体像をつかむための 1 ページ: PyMT5 SDK にどのオーケストレーターが付属するか、選び方、実行方法、そしてすべての戦略仕様へのリンク。

---

!!! warning "教育および実演目的のみ"
    ここにあるすべてのオーケストレーターは、PyMT5 API を紹介し、独自の戦略を構築するためのテンプレートとして機能する **実演例** です。本番環境向けの取引システム **ではありません**: 市場分析は簡略化され、リスク管理は最小限で、執行ロジックは基本的なものです（slippage 処理なし、不利な状況の検出なし）。

    **デモ口座のみで使用してください。** ライブで何かを行う前に: すべての行を理解し、バックテストし、長期間デモでフォワードテストし、実際のリスク管理を追加し、監視 / アラートを追加してください。取引には多大な損失リスクが伴います。自分自身の決定には自分で責任を負ってください。

---

## オーケストレーター

5 つすべてが [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) にあり、インタラクティブメニュー（`examples/main.py`）から実行します。

| # | 戦略 | 何をするか | 最適な用途 | 実行 |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | 勝ちトレードの後ろに stop-loss を追従させる。停滞 / 負けトレードを自動クローズ。 | 利益を安全に伸ばす | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | レベルでボリュームを追加 — ピラミッディングまたはナンピン — ボリューム上限の下で。 | 値動きに乗って積み増す | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | 約定するたびにレベルを再配置する待機注文グリッド。 | レンジ / 振動相場 | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | 口座全体のガーディアン。制限が破られるとすべてをクローズ。 | 口座を保護する | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | 複数シンボルの配分を目標ウェイトに保つ。 | 複数シンボルのポートフォリオ | `python main.py rebalancer` |

## 目的で選ぶ

- **オープン中の勝ちトレードを保護する** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **より大きなポジションを段階的に構築する** → [Position Scaler](Orchestrators/PositionScaler.md)
- **横ばいのレンジを自動で取引する** → [Grid Trader](Orchestrators/GridTrader.md)
- **口座レベルのリスク制限を強制する** → [Risk Manager](Orchestrators/RiskManager.md)
- **複数のシンボルを固定ウェイトで保有する** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## オーケストレーターは SDK にどう収まるか

オーケストレーターは 3 層 API の上に位置します — `MT5Service` と `MT5Sugar` を駆動する素の Python クラスです:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  非同期ループ、ポジション P&L をストリーミング、判断、取引
        ▼
MT5Sugar      高レベルヘルパー  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    型付き facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    低レベル gRPC
```

各オーケストレーターは **非同期** であり、ストリーミングメソッド（主に `stream_position_profits()`）を通してポジションを監視し、キャンセルイベント経由で `Ctrl+C` により適切にシャットダウンします。ストリーミングモデルについては [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) を参照してください。

## 共通の実行パターン

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) 接続
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) オーケストレーターを設定 + 実行
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) 切断
    await account.disconnect()

asyncio.run(main())
```

どれかを試す最も手早い方法はメニューです:

```bash
cd examples
python main.py              # インタラクティブメニュー
python main.py trailing     # または直接実行: trailing / scaler / grid / risk / rebalancer
```

## 共通の動作

- **デモセーフ:** 各デモは独自の小さなテストポジションをオープンし、終了時には **それらだけ** をクローズします。
- **pips vs points:** pip サイズはシンボルごとに導出されます（3/5 桁のシンボルでは 1 pip = 10 points）。
- **ドライラン:** ほとんどのオーケストレーターは、口座に触れずに意図した取引をログ記録する `dry_run=True` を受け付けます。
- **適切な停止:** `Ctrl+C` はストリームをキャンセルし、待機注文 / ポジションをクリーンアップします。

---

## 関連ドキュメント

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — 低レベル gRPC API。
- [MT5Service](../MT5Service/MT5Service.Overview.md) — 型付き wrapper メソッド。
- [MT5Sugar — Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — 高レベルヘルパー。
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — サブスクリプションとキャンセル。
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — 非同期パターン。
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — 独自の戦略を書く。

## クイックジャンプ

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
