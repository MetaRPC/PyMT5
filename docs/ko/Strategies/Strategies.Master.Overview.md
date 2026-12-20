# 전략(Strategies) — 마스터 개요

> 빠르게 방향을 잡기 위한 한 페이지: PyMT5 SDK에 포함된 오케스트레이터는 무엇인지, 어떻게 선택하는지, 어떻게 실행하는지, 그리고 모든 전략 명세로 가는 링크.

---

!!! warning "교육 및 시연 목적 전용"
    여기 있는 모든 오케스트레이터는 PyMT5 API를 보여주고 자신만의 전략을 구축하기 위한 템플릿 역할을 하는 **시연 예제**입니다. 이것들은 프로덕션용 거래 시스템이 **아닙니다**: 시장 분석이 단순화되어 있고, 리스크 제어가 최소한이며, 실행 로직이 기본적입니다(slippage 처리 없음, 불리한 조건 감지 없음).

    **데모 계좌만 사용하세요.** 실거래 전에: 모든 줄을 이해하고, 백테스트하고, 데모에서 오랜 기간 포워드 테스트하고, 실제 리스크 관리를 추가하고, 모니터링/알림을 추가하세요. 거래에는 상당한 손실 위험이 따르며, 자신의 결정에 대한 책임은 본인에게 있습니다.

---

## 오케스트레이터

5개 모두 [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators)에 있으며 대화형 메뉴(`examples/main.py`)에서 실행됩니다.

| # | 전략 | 하는 일 | 적합한 경우 | 실행 |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | 수익이 나는 거래 뒤로 손절(stop-loss)을 추적하고, 정체되거나 손실 중인 거래를 자동으로 청산. | 수익을 안전하게 키우기 | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | 거래량 상한 아래에서 레벨별로 거래량을 추가 — 피라미딩 또는 물타기. | 움직임에 맞춰 규모 늘리기 | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | 채워질 때마다 레벨을 다시 심는 대기 주문 그리드. | 횡보/진동하는 시장 | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | 계좌 전체 수호자; 한도가 위반되면 모든 것을 청산. | 계좌 보호 | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | 여러 심볼의 배분을 목표 가중치로 유지. | 다중 심볼 포트폴리오 | `python main.py rebalancer` |

## 목표별로 하나 고르기

- **열려 있는 수익 포지션 보호** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **단계적으로 더 큰 포지션 구축** → [Position Scaler](Orchestrators/PositionScaler.md)
- **횡보 구간을 자동으로 거래** → [Grid Trader](Orchestrators/GridTrader.md)
- **계좌 수준 리스크 한도 적용** → [Risk Manager](Orchestrators/RiskManager.md)
- **여러 심볼을 고정 가중치로 보유** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## 오케스트레이터가 SDK에 어떻게 들어맞는가

오케스트레이터는 3계층 API 위에 위치합니다 — `MT5Service`와 `MT5Sugar`를 구동하는 평범한 Python 클래스입니다:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async 루프, 포지션 P&L 스트리밍, 결정, 거래
        ▼
MT5Sugar      고수준 헬퍼  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    타입 facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    저수준 gRPC
```

각 오케스트레이터는 **async**이며, 스트리밍 메서드(대부분 `stream_position_profits()`)를 통해 포지션을 모니터링하고, 취소 이벤트를 통해 `Ctrl+C` 시 우아하게 종료됩니다. 스트리밍 모델은 [gRPC 스트리밍](../All_Guides/GRPC_STREAM_MANAGEMENT.md)을 참조하세요.

## 공통 실행 패턴

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) 연결
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) 오케스트레이터 설정 + 실행
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) 연결 해제
    await account.disconnect()

asyncio.run(main())
```

이것들 중 어느 것이든 가장 빠르게 시험해 보는 방법은 메뉴입니다:

```bash
cd examples
python main.py              # 대화형 메뉴
python main.py trailing     # 또는 하나를 직접 실행: trailing / scaler / grid / risk / rebalancer
```

## 공유 동작

- **데모 안전:** 각 데모는 자체적으로 작은 테스트 포지션을 열고 종료 시 **그것들만** 청산합니다.
- **Pips vs points:** pip 크기는 심볼별로 산출됩니다(3/5자리 심볼에서는 1 pip = 10 points).
- **Dry run:** 대부분의 오케스트레이터는 계좌를 건드리지 않고 의도한 거래를 로깅하기 위해 `dry_run=True`를 허용합니다.
- **우아한 중지:** `Ctrl+C`는 스트림을 취소하고 대기 주문/포지션을 정리합니다.

---

## 관련 문서

- [MT5Account — 마스터 개요](../MT5Account/MT5Account.Master.Overview.md) — 저수준 gRPC API.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — 타입 wrapper 메서드.
- [MT5Sugar — 마스터 개요](../MT5Sugar/MT5Sugar.Master.Overview.md) — 고수준 헬퍼.
- [gRPC 스트리밍](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — 구독과 취소.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — async 패턴.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — 자신만의 전략 작성하기.

## 빠른 이동

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
