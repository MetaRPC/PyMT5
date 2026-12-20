# 과거 청산 포지션 가져오기

> **요청:** 시간 범위 내의 과거 청산 포지션, 정렬 및 페이지네이션 지원.

**API 정보:**

* **저수준 API:** `MT5Account.positions_history(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `PositionsHistory` (`mt5-term-api-account-helper.proto`에 정의됨)
* **이 메서드의 enum:** 총 13개 상수를 가진 2개 enum (입력 1개, 출력 1개)

### RPC

* **서비스:** `mt5_term_api.AccountHelper`
* **메서드:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **저수준 클라이언트 (생성됨):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 열린 시각 범위로 필터링한 과거 청산 포지션을 가져옵니다.
* **왜 필요한가.** 거래 성과를 분석하고 청산 포지션에 대한 통계를 계산합니다.
* **언제 사용하는가.** 청산 포지션에 사용하세요. 주문/체결 히스토리는 `order_history()`를 사용하세요.

---

## 🎯 목적

과거 청산 포지션을 조회하는 데 사용합니다:

* 날짜 범위 내의 청산 포지션 가져오기
* 포지션 성과 분석
* 포지션별 수익/손실 계산
* 청산된 거래 검토
* 열린 시각으로 필터링
* 대용량 데이터셋을 위한 페이지네이션 지원

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**-> [positions_history - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## 메서드 시그니처

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**요청 메시지:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**응답 메시지:**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 입력

| 파라미터        | 유형                                        | 설명                                                 |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, 필수) | 포지션 정렬 모드                          |
| `open_from`     | `datetime` (선택)                           | 열린 시각 필터의 시작 (UTC)                           |
| `open_to`       | `datetime` (선택)                           | 열린 시각 필터의 끝 (UTC)                             |
| `page`          | `int` (선택)                                | 페이지네이션용 페이지 번호 (기본값 0)                 |
| `size`          | `int` (선택)                                | 페이지당 항목 수 (기본값 0 = 전체)                    |
| `deadline`      | `datetime` (선택)                           | gRPC 호출의 기한 (UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (선택)                 | 작업을 취소하기 위한 이벤트                           |

**사용법:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 최근 7일에 열린 포지션 가져오기
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ 출력 - `PositionsHistoryData`

| 필드                | 유형                           | Python 유형                  | 설명                                     |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | 과거 포지션 레코드 목록                  |
| `total_count`       | `int32`                        | `int`                        | 모든 페이지에 걸쳐 일치하는 총 포지션 수 |
| `next_page_token`   | `string`                       | `str`                        | 다음 페이지 커서 (마지막이면 비어 있음)  |

**각 PositionHistoryInfo에는 다음이 포함됩니다:**

| 필드               | 유형               | 설명                                                 |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | 결과 집합에서의 인덱스                               |
| `position_ticket`  | `uint64`           | 포지션 ticket ID                                     |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | 주문 유형 (BUY, SELL 등)              |
| `open_time`        | `Timestamp`        | 포지션 열린 시각 (서버 시간)                         |
| `open_time_utc`    | `Timestamp`        | 포지션 열린 시각 (UTC)                               |
| `close_time`       | `Timestamp`        | 포지션 청산 시각 (서버 시간)                         |
| `close_time_utc`   | `Timestamp`        | 포지션 청산 시각 (UTC)                               |
| `volume`           | `double`           | 포지션 볼륨, lots 단위                               |
| `open_price`       | `double`           | 시작 가격                                            |
| `close_price`      | `double`           | 청산 가격                                            |
| `stop_loss`        | `double`           | Stop loss 수준                                       |
| `take_profit`      | `double`           | Take profit 수준                                     |
| `market_value`     | `double`           | 시장 가치                                            |
| `commission`       | `double`           | 부과된 수수료                                        |
| `fee`              | `double`           | 추가 요금                                            |
| `profit`           | `double`           | 포지션 수익/손실                                     |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | 코멘트                                               |
| `symbol`           | `string`           | 심볼 이름                                            |
| `magic`            | `int64`            | Magic number (EA 식별자)                             |

---

## 🧱 관련 enum (proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | 열린 시각 오름차순 정렬 |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | 열린 시각 내림차순 정렬 |
| `AH_POSITION_TICKET_ASC` | 2 | ticket ID 오름차순 정렬 |
| `AH_POSITION_TICKET_DESC` | 3 | ticket ID 내림차순 정렬 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨. `PositionHistoryInfo`에서 주문 유형을 나타내는 데 사용됩니다.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | 시장가 Buy 주문 |
| `AH_ORDER_TYPE_SELL` | 1 | 시장가 Sell 주문 |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 대기 주문 |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 대기 주문 |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 대기 주문 |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 대기 주문 |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 대기 주문 |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 대기 주문 |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | 반대 포지션으로 청산 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# buy 포지션 필터링
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy 포지션: {pos.position_ticket}")
```

---

## 🧩 참고 및 팁

* **열린 시각으로 필터링:** `open_from`과 `open_to`는 포지션이 청산된 시점이 아니라 열린 시점을 기준으로 필터링합니다.
* **페이지네이션:** 대용량 데이터셋에는 `page`와 `size`를 사용하세요. 모든 결과를 가져오려면 `size=0`으로 설정하세요.
* **자동 재연결:** 일시적인 gRPC 오류에 대한 보호 기능이 내장되어 있습니다.
* **연결 필요:** 먼저 `connect_by_host_port()` 또는 `connect_by_server_name()`을 호출하세요.
* **스레드 안전성:** 여러 asyncio 작업에서 동시에 호출해도 안전합니다.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공하지 않으면 서버에서 자동으로 생성됩니다. 명시적으로 제어하려면 (예: 스트리밍 시나리오에서) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) 최근 30일 청산 포지션 가져오기

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 최근 30일
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"청산 포지션: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 청산 포지션의 총 수익 계산

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """청산 포지션의 총 수익 계산"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # 전체 가져오기
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"청산 포지션 통계:")
    print(f"  전체 포지션: {len(data.history_positions)}")
    print(f"  총 수익: ${total_profit:+.2f}")
    print(f"  수수료: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  순수익: ${net_profit:+.2f}")

    return net_profit

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) 승률 분석

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """청산 포지션 성과 분석"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\n포지션 분석:")
    print(f"  전체: {total}")
    print(f"  승리: {wins} ({win_rate:.1f}%)")
    print(f"  패배: {losses}")
    print(f"  평균 승리: ${avg_win:.2f}")
    print(f"  평균 패배: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) 최고 및 최악의 포지션 가져오기

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """성과가 가장 좋은 포지션과 가장 나쁜 포지션 가져오기"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # 수익 기준 정렬
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n최고 {limit}개 포지션:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n최악 {limit}개 포지션:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) 심볼로 포지션 가져오기

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """특정 심볼의 청산 포지션 가져오기"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} 청산 포지션: {len(symbol_positions)}")
    print(f"총 수익: ${total_profit:+.2f}")

    return symbol_positions

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV로 내보내기

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """청산 포지션을 CSV로 내보내기"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)}개 포지션을 {filename}(으)로 내보냈습니다")

# 사용법:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## 공통 패턴

### 일별 수익 계산

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """청산 포지션에서 하루당 수익 계산"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### 페이지네이션으로 포지션 가져오기

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """페이지네이션을 사용해 모든 포지션 가져오기"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 함께 보기

* [order_history](./order_history.md) - 과거 주문과 체결 가져오기
* [opened_orders](./opened_orders.md) - 현재 열린 포지션 가져오기
* [positions_total](./positions_total.md) - 열린 포지션 개수 가져오기
