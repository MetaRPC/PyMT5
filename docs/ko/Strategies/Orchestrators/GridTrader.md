# Grid Trading 오케스트레이터

> 현재 가격 주위로 고정 가격 스텝마다 대기 stop 주문의 네트워크를 배치한 다음, 주문이 발동되어 청산될 때마다 레벨을 다시 심어 — 전체 실행 동안 그리드를 온전하게 유지합니다.

!!! warning "시연 전용 — 프로덕션용 아님"
    이 오케스트레이터는 전략 아이디어와 그 뒤에 있는 API 호출을 보여줍니다. 실제 배포에는 적절한 포지션 사이징, slippage 제어, 로깅, 모니터링, 광범위한 테스트가 필요합니다. **데모 계좌**에서만 실행하세요.

→ 소스: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## 하는 일

중심 가격 위아래로 고정된 pip 스텝마다 대기 주문의 그리드를 구축하며, 각 주문에는 다음 레벨로 설정된 take-profit이 있습니다. 발동된 주문이 TP에서 청산되면, 해당 레벨에 새 주문을 다시 배치하여 그리드가 계속 작동하도록 합니다 — 횡보하고 진동하는 시장에 이상적입니다.

## 작동 방식

1. 현재 가격을 읽고 그 주위(중심)로 그리드 레벨을 계산합니다.
2. 대기 주문을 배치합니다 — 헤징 그리드의 경우 위에 `BUY_STOP`, 아래에 `SELL_STOP`.
3. `stream_opened_tickets()`를 통해 주문/포지션 티켓을 폴링합니다.
4. 레벨의 주문이 발동되어 TP로 청산되면, 해당 레벨에 새 주문을 배치합니다.
5. `duration_minutes` 동안 구조를 유지한 다음, 종료 시 모든 대기 주문을 취소합니다.

### 두 가지 모드

- **헤징**(양방향): 위에 `BUY_STOP` + 아래에 `SELL_STOP` — 어느 방향으로든 진동에서 수익.
- **방향성**(단방향): `BUY_STOP`만 또는 `SELL_STOP`만 — 명확한 추세를 따르며, 활동이 더 적음.

## 파라미터

| 파라미터 | 타입 | 기본값 | 의미 |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | 주문 배치, 티켓 스트림, 호가. |
| `sugar` | `MT5Sugar` | — | point/digits를 위한 `get_symbol_info()`. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` 또는 `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | 레벨 간 거리. |
| `levels_above` | `int` | `3` | 중심 위 레벨 수. |
| `levels_below` | `int` | `3` | 중심 아래 레벨 수. |
| `volume_per_level` | `float` | `0.01` | 각 주문의 거래량. |
| `take_profit_pips` | `float \| None` | `None` | TP 거리(`None` → `grid_step_pips` 사용). |
| `update_interval_ms` | `int` | `1000` | 폴링 간격(ms). |
| `dry_run` | `bool` | `False` | 실제 주문 배치 없이 시뮬레이션. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)`이 루프를 실행합니다.

## 예시 그리드

EURUSD, 중심 1.2000, 스텝 20 pips, 위 3개 / 아래 3개(헤징):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020의 BUY가 발동되어 TP(1.2040)에서 청산되면, 새 `BUY_STOP`이 1.2020에 다시 배치됩니다.

## 실행

```bash
cd examples
python main.py grid          # 또는: gridtrading, 또는 메뉴 항목 [13]
```

## 최소 사용법

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType은 오케스트레이터 모듈(13_grid_trader.py)에 있음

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

## 사용된 API 메서드

- **MT5Service:** `stream_opened_tickets()`(핵심, 폴링), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## 참고

- **횡보** 시장에서 가장 잘 작동합니다; 강한 단방향 추세는 잘못된 쪽에서 계속 스톱을 칠 것입니다(그럴 때는 `DIRECTIONAL` 사용).
- `OrderSendRequest`와 함께 `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP`을 사용합니다; 대기 주문은 `close_order()`를 통해 취소됩니다.
- 티켓 추적은 이벤트 기반 `stream_trade_updates()`가 아니라 **폴링 기반**(`stream_opened_tickets()`)입니다.
- 우아한 종료 시 그리드가 생성한 모든 대기 주문을 취소합니다.

## 함께 보기

- [전략 — 마스터 개요](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC 스트리밍](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
