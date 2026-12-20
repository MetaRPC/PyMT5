# Portfolio Rebalancer 오케스트레이터

> 다중 심볼 포트폴리오를 목표 가중치로 유지합니다. 계좌 equity로부터 포지션 크기를 산정하고, 각 심볼의 비중을 관찰하며, 배분이 임계값을 넘어 이탈할 때마다 거래하여 되돌립니다.

!!! warning "시연 전용 — 프로덕션용 아님"
    이 오케스트레이터는 전략 아이디어와 그 뒤에 있는 API 호출을 보여줍니다. 실제 배포에는 적절한 포지션 사이징, slippage 제어, 로깅, 모니터링, 광범위한 테스트가 필요합니다. **데모 계좌**에서만 실행하세요.

→ 소스: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## 하는 일

여러 심볼에 걸쳐 목표 배분을 유지합니다(예: EURUSD 40% / GBPUSD 30% / USDJPY 30%). 현재 equity로부터 각 목표에 맞는 거래량을 계산하고, 포지션을 연 다음, 각 심볼의 equity 비중을 모니터링합니다. 심볼이 `rebalance_threshold`를 넘어 이탈하면, 목표를 복원하기 위해 거래합니다.

## 작동 방식

1. 계좌 equity를 읽고 목표 백분율로부터 심볼별 거래량을 계산합니다.
   *(예: equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. 포트폴리오 포지션을 엽니다(목표당 하나).
3. `stream_position_profits()`를 통해 P&L을 스트리밍하고 각 심볼의 현재 비중을 다시 계산합니다.
4. 어떤 심볼의 편차가 `rebalance_threshold`를 초과하면 리밸런싱을 트리거합니다 — 비중이 과도한 심볼은 줄이고, 비중이 부족한 심볼은 추가합니다.
5. `duration_minutes` 동안 실행된 다음, 종료 시 모든 포트폴리오 포지션을 청산합니다.

## 파라미터

| 파라미터 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 스트리밍 및 호가. |
| `sugar` | `MT5Sugar` | — | 계좌 정보, 포지션, 심볼 정보, 개시/청산. |
| `targets` | `list[PortfolioTarget]` | — | 목표 배분(아래 참조). |
| `rebalance_threshold` | `float` | `5.0` | 리밸런싱을 트리거하는 최소 편차 %. |
| `check_interval_ms` | `int` | `5000` | 배분을 다시 확인하는 주기(ms). |
| `dry_run` | `bool` | `False` | 실행 없이 리밸런싱을 로깅. |

`PortfolioTarget` 필드: `symbol: str`, `target_percent: float`(0–100), `direction: str`(`"BUY"` 또는 `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)`이 루프를 실행합니다.

## 예시 시나리오

목표 EURUSD 40% / GBPUSD 30% / USDJPY 30%. 가격이 움직인 후: EURUSD가 50%로 이탈(+10%), GBPUSD와 USDJPY가 각각 25%로(−5%). 리밸런싱 → EURUSD 줄이고, GBPUSD와 USDJPY 추가 → 40/30/30으로 복귀.

## 실행

```bash
cd examples
python main.py rebalancer    # 또는: portfolio, 또는 메뉴 항목 [15]
```

## 최소 사용법

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget은 오케스트레이터 모듈(15_portfolio_rebalancer.py)에 있음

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

## 사용된 API 메서드

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()`(`OrderCloseRequest`를 통한 포지션 청산).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## 참고

- 거래량은 equity와 목표 백분율로부터 계산되므로, 데모 포지션이 상당히 클 수 있습니다(흔히 각각 0.5–1.0 lot); 5.0 lots의 안전 상한이 적용됩니다.
- 데모는 **DEMO 호환**입니다: 간단한 증거금 추정치(≈ lot당 $6,000)를 사용하고 `order_check()` / `order_calc_margin()`을 건너뜁니다.
- 실행이 끝나면 모든 포트폴리오 포지션이 자동으로 청산됩니다.

## 함께 보기

- [전략 — 마스터 개요](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
