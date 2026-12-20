# MT5Account - 포지션 및 주문 - 개요

> 열린 포지션, 대기 주문, 과거 거래 데이터를 관리합니다. tick 값을 조회하고 거래 성과를 분석합니다.

## 📁 여기에 들어 있는 것

* **[positions_total](./positions_total.md)** - 열린 포지션의 **개수만** (가벼운 조회).
* **[opened_orders](./opened_orders.md)** - 모든 대기 주문과 열린 포지션의 **전체 상세 정보**.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - 열린 주문/포지션의 **ticket ID만** (전체 상세 정보보다 가벼움).
* **[order_history](./order_history.md)** - 시간 범위 내의 **과거 주문 및 체결**, 페이지네이션 지원.
* **[positions_history](./positions_history.md)** - 열린 시각으로 필터링한 **과거 청산 포지션**.
* **[tick_value_with_size](./tick_value_with_size.md)** - 여러 심볼의 **tick 값 및 계약 크기** (P/L 계산용).

---

## 📚 단계별 튜토리얼

코드를 한 줄씩 분석한 자세한 설명이 필요하신가요? 다음 가이드를 확인하세요:

* **[positions_total - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 쉬운 설명

* **positions_total** - 얼마나 많은 포지션이 열려 있는지 빠르게 **개수**를 확인합니다 (상세 정보 없음).
* **opened_orders** - 모든 대기 주문과 열린 포지션의 **완전한 스냅샷**을 가져옵니다.
* **opened_orders_tickets** - **ticket ID만** 가져옵니다 (전체 상세 정보보다 효율적).
* **order_history** - 날짜 범위 내의 **과거 주문/체결**을 가져옵니다.
* **positions_history** - 손익 데이터와 함께 **청산 포지션**을 가져옵니다.
* **tick_value_with_size** - pip당 수익을 계산하기 위한 **tick 값**을 가져옵니다.

> 경험칙: **개수만** 필요하면 `positions_total()`, **ticket ID**가 필요하면 `opened_orders_tickets()`, **전체 상세 정보**가 필요하면 `opened_orders()`, **히스토리**가 필요하면 `order_history()` 또는 `positions_history()`.

---

## 빠른 선택

| 필요한 것                                             | 사용                        | 반환                         | 주요 입력                            |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| 열린 포지션의 개수                                    | `positions_total`         | PositionsTotalData (개수)  | *(없음)*                            |
| 열린 주문/포지션의 전체 상세 정보                     | `opened_orders`           | OpenedOrdersData (목록)    | 정렬 모드 (선택)                     |
| 열린 항목의 ticket ID만                               | `opened_orders_tickets`   | ticket ID 목록             | *(없음)*                            |
| 시간 범위 내의 과거 주문                              | `order_history`           | OrdersHistoryData          | from_dt, to_dt, 정렬 모드, 페이지    |
| 과거 청산 포지션                                      | `positions_history`       | PositionsHistoryData       | sort_type, 열린 시각 범위, 페이지    |
| tick 값 및 계약 크기                                  | `tick_value_with_size`    | TickValueWithSizeData      | 심볼 이름 목록                       |

---

## ℹ️ 상호 참조 및 주의 사항

* **positions_total** - 포지션이 존재하는지 확인하는 가장 빠른 방법 (개수만, 상세 정보 없음).
* **opened_orders vs opened_orders_tickets** - ID만 필요할 때는 더 가벼운 페이로드를 위해 tickets 버전을 사용하세요.
* **order_history vs positions_history** - order_history는 주문/체결을 가져오고, positions_history는 청산 포지션을 가져옵니다.
* **페이지네이션** - order_history와 positions_history는 대용량 데이터셋을 위한 페이지네이션을 지원합니다 (page 및 size 파라미터 사용).
* **시간 필터** - order_history는 청산 시각을 사용하고, positions_history는 열린 시각을 사용합니다.
* **tick 값** - pip/tick당 P/L을 계산하는 데 필요합니다. pip 변동과 lot 크기를 곱하세요.
* **계약 크기** - 보통 주요 forex 쌍은 100,000, 금속은 100입니다 (심볼에 따라 다름).

---

## 🟢 최소 스니펫

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# 열린 포지션 개수 가져오기
data = await account.positions_total()
print(f"열린 포지션: {data.total_positions}")
```

```python
# 모든 열린 주문과 포지션 가져오기
data = await account.opened_orders()

print(f"대기 주문: {len(data.opened_orders)}")
print(f"열린 포지션: {len(data.position_infos)}")

# 포지션 표시
for pos in data.position_infos:
    print(f"포지션 #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# ticket ID만 가져오기 (가벼운 조회)
data = await account.opened_orders_tickets()

print(f"주문 tickets: {data.opened_orders_tickets}")
print(f"포지션 tickets: {data.opened_position_tickets}")
```

```python
# 최근 7일간의 주문 히스토리 가져오기
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"전체 주문: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"체결: ${item.history_deal.profit:.2f}")
```

```python
# 최근 30일간의 청산 포지션 가져오기
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"청산 포지션: {len(data.history_positions)}")
print(f"총 수익: ${total_profit:+.2f}")
```

```python
# 심볼의 tick 값 가져오기
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Tick 값=${info.TradeTickValue:.2f}, "
          f"계약 크기={info.TradeContractSize:.0f}")
```

```python
# 새 포지션을 열 수 있는지 확인 (포지션 한도)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] 포지션 한도에 도달했습니다!")
else:
    print(f"[OK] {max_positions - data.total_positions}개의 포지션을 더 열 수 있습니다")
```

```python
# 총 변동 P/L 계산
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"총 변동 P/L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] 계좌가 drawdown 상태입니다")
```

```python
# 새 포지션 모니터링
async def monitor_positions(interval: float = 5.0):
    """포지션 변경 모니터링"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] 새 포지션: #{ticket}")
        for ticket in closed:
            print(f"[-] 청산된 포지션: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# 거래 성과 분석
async def analyze_performance(days: int = 30):
    """최근 N일간의 거래 성과 분석"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\n성과 (최근 {days}일):")
    print(f"  전체 거래: {total}")
    print(f"  승리: {wins} ({win_rate:.1f}%)")
    print(f"  패배: {losses}")
    print(f"  순수익: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# 포지션 크기 산정을 위한 pip당 수익 계산
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """리스크에 기반한 포지션 크기 계산"""
    # tick 값 가져오기
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"심볼 {symbol}을(를) 찾을 수 없습니다")

    info = data.symbol_tick_size_infos[0]

    # 1 lot 가정
    profit_per_pip = info.TradeTickValue * 10  # pip당 10 ticks

    # lot 크기 계산
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"{symbol}의 포지션 크기 산정:")
    print(f"  리스크: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Lot 크기: {lots:.2f}")

    return lots

# 사용법:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 함께 보기

* **계좌 정보:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 계좌 잔고, equity, 레버리지 가져오기
* **심볼 정보:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - 심볼 가격 및 파라미터 가져오기
* **거래 작업:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 거래 실행 및 관리
