# 현재 열린 주문 및 포지션 가져오기

> **요청:** 현재 열려 있는 모든 주문과 포지션의 전체 상세 정보를 담은 완전한 스냅샷.

**API 정보:**

* **저수준 API:** `MT5Account.opened_orders(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `OpenedOrders` (`mt5-term-api-account-helper.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.AccountHelper`
* **메서드:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **저수준 클라이언트 (생성됨):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 모든 대기 주문과 열린 포지션의 포괄적인 상세 정보를 가져옵니다.
* **왜 필요한가.** 전체 주문/포지션 상세 정보와 함께 현재 거래 상태를 완전하게 조망합니다.
* **언제 사용하는가.** 전체 상세 정보가 필요할 때 사용하세요. 개수만 필요하면 `positions_total()`, ticket ID만 필요하면 `opened_orders_tickets()`를 사용하세요.

---

## 🎯 목적

현재 주문과 포지션에 대한 상세 정보를 얻는 데 사용합니다:

* 모든 대기 주문 가져오기 (Buy Limit, Sell Stop 등)
* 모든 열린 포지션 가져오기 (P/L을 포함한 Buy/Sell)
* 현재 거래 상태 모니터링
* 포지션 관리 로직 구현
* UI에 현재 주문/포지션 표시
* 총 노출(exposure) 계산

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**-> [opened_orders - 작동 방식](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## 메서드 시그니처

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**요청 메시지:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**응답 메시지:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 입력

| 파라미터      | 유형                               | 설명                                                     |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | 주문의 정렬 모드 (시간 또는 ticket ID 기준) |
| `deadline`    | `datetime` (선택)                 | gRPC 호출의 기한 (UTC datetime)                         |
| `cancellation_event` | `asyncio.Event` (선택)     | 작업을 취소하기 위한 이벤트                              |

**Deadline 옵션:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 정렬 모드 및 deadline 지정
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# 기본 정렬 (열린 시각 오름차순)
data = await account.opened_orders()
```

---

## ⬆️ 출력 - `OpenedOrdersData`

| 필드              | 유형                        | Python 유형               | 설명                                     |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | 대기 주문 목록                           |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | 열린 포지션 목록                         |

**반환 값:** 이 메서드는 두 목록을 속성으로 접근할 수 있는 `OpenedOrdersData` 객체를 반환합니다.

### `OpenedOrderInfo` (`opened_orders`의 항목) — 대기 주문

| 필드                   | 유형                          | 설명                                                   |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | 결과 목록에서 0부터 시작하는 인덱스                     |
| `ticket`               | `uint64`                      | 주문 ticket (고유 id)                                  |
| `price_current`        | `double`                      | 현재 시장 가격                                         |
| `price_open`           | `double`                      | 주문의 요청/시작 가격                                  |
| `stop_limit`           | `double`                      | Stop-limit 트리거 가격                                 |
| `stop_loss`            | `double`                      | Stop Loss 가격                                         |
| `take_profit`          | `double`                      | Take Profit 가격                                       |
| `volume_current`       | `double`                      | 남은 (미체결) 볼륨, lots 단위                          |
| `volume_initial`       | `double`                      | 초기 볼륨, lots 단위                                   |
| `magic_number`         | `int64`                       | Expert Advisor magic number                            |
| `reason`               | `int32`                       | 주문 생성 사유 코드                                    |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | 주문 유형 (buy/sell/limit/stop/…)                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | 주문 상태 (placed/filled/…)                            |
| `time_expiration`      | `Timestamp`                   | 만료 시각 (서버 시간)                                  |
| `time_setup`           | `Timestamp`                   | 배치 시각 (서버 시간)                                  |
| `time_done`            | `Timestamp`                   | 실행/취소 시각 (서버 시간)                             |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| 체결 정책                                              |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | 만료 정책                                              |
| `position_id`          | `int64`                       | 이 주문이 속한 포지션 id                               |
| `position_by_id`       | `int64`                       | 반대 포지션 id (close-by용)                            |
| `symbol`               | `string`                      | 거래 심볼                                              |
| `external_id`          | `string`                      | 브로커 측 외부 id                                      |
| `comment`              | `string`                      | 주문 코멘트                                            |
| `account_login`        | `int64`                       | 계좌 login (소유자)                                    |
| `time_expiration_utc`  | `Timestamp`                   | 만료 시각 (UTC)                                        |
| `time_setup_utc`       | `Timestamp`                   | 배치 시각 (UTC)                                        |
| `time_done_utc`        | `Timestamp`                   | 실행/취소 시각 (UTC)                                   |

### `PositionInfo` (`position_infos`의 항목) — 열린 포지션

| 필드                    | 유형                        | 설명                                        |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | 결과 목록에서 0부터 시작하는 인덱스          |
| `ticket`                | `uint64`                    | 포지션 ticket (고유 id)                      |
| `open_time`             | `Timestamp`                 | 포지션 열린 시각 (서버 시간)                 |
| `volume`                | `double`                    | 포지션 볼륨, lots 단위                       |
| `price_open`            | `double`                    | 시작 가격                                   |
| `stop_loss`             | `double`                    | Stop Loss 가격                              |
| `take_profit`           | `double`                    | Take Profit 가격                            |
| `price_current`         | `double`                    | 현재 시장 가격                              |
| `swap`                  | `double`                    | 누적 swap                                   |
| `profit`                | `double`                    | 현재 변동 수익/손실                         |
| `last_update_time`      | `Timestamp`                 | 마지막 업데이트 시각 (서버 시간)             |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | 포지션 유형 (buy/sell)                       |
| `magic_number`          | `int64`                     | Expert Advisor magic number                 |
| `identifier`            | `int64`                     | 포지션 식별자                               |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | 포지션이 열린 사유                          |
| `symbol`                | `string`                    | 거래 심볼                                   |
| `comment`               | `string`                    | 포지션 코멘트                               |
| `external_id`           | `string`                    | 브로커 측 외부 id                           |
| `position_commission`   | `double`                    | 포지션 수수료                               |
| `account_login`         | `int64`                     | 계좌 login (소유자)                          |
| `open_time_utc`         | `Timestamp`                 | 포지션 열린 시각 (UTC)                       |
| `last_update_time_utc`  | `Timestamp`                 | 마지막 업데이트 시각 (UTC)                   |

---

## 🧱 관련 enum (proto)

> **참고:** Python 코드에서는 account_helper_pb2 모듈의 enum을 사용할 수 있습니다. 이 메서드는 **7개의 enum**과 **총 40개의 상수**를 사용합니다.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | 열린 시각 기준 정렬 (오래된 것부터) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | 열린 시각 기준 정렬 (최신 것부터) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | ticket ID 기준 정렬 (오름차순) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | ticket ID 기준 정렬 (내림차순) |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (`OpenedOrderInfo.type` 필드용)

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 시장가 Buy 주문 (롱 포지션) |
| `BMT5_ORDER_TYPE_SELL` | 1 | 시장가 Sell 주문 (숏 포지션) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 대기 주문 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 대기 주문 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 대기 주문 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 대기 주문 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 주문 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 주문 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 반대 포지션으로 청산하는 주문 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 주문 유형 확인
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Buy Limit 주문: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (`OpenedOrderInfo.state` 필드용)

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | 주문이 확인되었으나 아직 브로커가 수락하지 않음 |
| `BMT5_ORDER_STATE_PLACED` | 1 | 주문 수락됨 |
| `BMT5_ORDER_STATE_CANCELED` | 2 | 클라이언트가 주문 취소함 |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | 주문 부분 체결됨 |
| `BMT5_ORDER_STATE_FILLED` | 4 | 주문 완전 체결됨 |
| `BMT5_ORDER_STATE_REJECTED` | 5 | 주문 거부됨 |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | 주문 만료됨 |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | 주문 등록 중 (거래 시스템에 추가 중) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 주문 수정 중 (파라미터 변경 중) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 주문 삭제 중 (거래 시스템에서 삭제 중) |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 주문 상태 확인
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"주문 {order.ticket}이(가) 활성 상태입니다")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (`OpenedOrderInfo.type_filling` 필드용)

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - 완전히 체결하거나 취소 |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - 가능한 볼륨만 체결 |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 실행 모드 |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - 주문을 호가창에 배치 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 체결 유형 확인
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"주문 {order.ticket}은(는) Fill-or-Kill을 사용합니다")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (`OpenedOrderInfo.type_time` 필드용)

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (당일 종료까지) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time (지정 시각까지) |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (지정일 종료까지) |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 시간 유형 확인
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"주문 {order.ticket}은(는) GTC입니다")
```

### `BMT5_ENUM_POSITION_TYPE` (`PositionInfo.type` 필드용)

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Buy 포지션 (롱) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Sell 포지션 (숏) |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 포지션 유형 확인
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"롱 포지션: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (`PositionInfo.reason` 필드용)

`mt5-term-api-account-helper.proto`에 정의됨.

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | 클라이언트가 수동으로 연 포지션 |
| `BMT5_POSITION_REASON_MOBILE` | 1 | 모바일 애플리케이션을 통해 연 포지션 |
| `BMT5_POSITION_REASON_WEB` | 2 | 웹 플랫폼을 통해 연 포지션 |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Expert Advisor가 연 포지션 |
| `ORDER_REASON_SL` | 4 | Stop Loss로 청산된 포지션 |
| `ORDER_REASON_TP` | 5 | Take Profit로 청산된 포지션 |
| `ORDER_REASON_SO` | 6 | Stop Out으로 청산된 포지션 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 포지션 사유 확인
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"포지션 {pos.ticket}은(는) EA가 열었습니다")
```

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **기본 timeout:** `deadline`이 `None`이면 메서드는 무한정 (또는 서버 timeout까지) 대기합니다.
* **두 개의 별도 목록:** 주문과 포지션은 별도의 목록으로 반환됩니다 - 둘 다 확인하세요.
* **연결 필요:** 이 메서드를 사용하기 전에 `connect_by_host_port()` 또는 `connect_by_server_name()`을 호출해야 합니다.
* **전체 상세 정보:** 이 메서드는 완전한 주문/포지션 정보를 반환합니다 - 더 가벼운 페이로드가 필요하면 `opened_orders_tickets()`를 사용하세요.
* **스레드 안전성:** 모든 async 메서드는 여러 asyncio 작업에서 동시에 호출해도 안전합니다.
* **UUID 처리:** 터미널 인스턴스 UUID는 제공하지 않으면 서버에서 자동으로 생성됩니다. 명시적으로 제어하려면 (예: 스트리밍 시나리오에서) 생성자에 `id_=uuid4()`를 전달하세요.

---

## 🔗 사용 예제

### 1) 모든 열린 주문 및 포지션 가져오기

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"대기 주문: {len(data.opened_orders)}")
        print(f"열린 포지션: {len(data.position_infos)}")

        # 포지션 표시
        for pos in data.position_infos:
            print(f"포지션 #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # 주문 표시
        for order in data.opened_orders:
            print(f"주문 #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 주문과 포지션을 각각 세기

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """열린 주문과 포지션의 요약 가져오기"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] 대기 주문: {summary['orders_count']}")
    print(f"[OK] 열린 포지션: {summary['positions_count']}")
    print(f"[OK] 합계: {summary['total_count']}")

    return summary

# 사용법:
summary = await get_opened_summary(account)
```

### 3) 총 변동 P/L 계산

```python
async def get_total_profit(account: MT5Account) -> float:
    """모든 포지션의 총 변동 수익/손실 계산"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"총 변동 P/L: ${total_profit:+.2f}")
    return total_profit

# 사용법:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] 계좌가 손실 상태입니다: ${profit:.2f}")
```

### 4) 심볼로 포지션 찾기

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """특정 심볼의 모든 열린 포지션 가져오기"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {symbol}에 대해 {len(positions)}개의 포지션을 찾았습니다")
    return positions

# 사용법:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) 상세 정보와 함께 포지션 표시

```python
async def display_positions(account: MT5Account):
    """형식을 갖춘 출력으로 모든 포지션 표시"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] 열린 포지션 없음")
        return

    print(f"\n{'='*80}")
    print(f"열린 포지션 ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'심볼':<10} {'볼륨':<8} {'가격':<10} {'현재가':<10} {'수익':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# 사용법:
await display_positions(account)
```

### 6) 새 주문/포지션 모니터링

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """주문/포지션의 변경 모니터링"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # 현재의 모든 ticket 수집
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # 새 항목 감지
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] 새 {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] 청산된 {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 사용법:
# await monitor_opened(account, interval=5.0)
```

### 7) 수익 기준으로 정렬된 포지션 가져오기

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """성과가 가장 나쁜 포지션 가져오기"""
    data = await account.opened_orders()

    # 수익 기준 정렬 (나쁜 것부터)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n가장 나쁜 {limit}개 포지션:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# 사용법:
worst = await get_worst_positions(account, limit=5)
```

### 8) 심볼에 열린 포지션이 있는지 확인

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """심볼에 열린 포지션이 있는지 확인"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] {symbol}에 대한 포지션을 찾았습니다")
    else:
        print(f"[INFO] {symbol}에 대한 포지션 없음")

    return has_pos

# 사용법:
if not await has_position_for_symbol(account, "EURUSD"):
    print("새 EURUSD 포지션을 열 수 있습니다")
```

---

## 공통 패턴

### 빠른 포지션 조회

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """ticket으로 특정 포지션 찾기"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### 심볼별 노출 계산

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """심볼별 총 볼륨 계산"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 함께 보기

* [positions_total](./positions_total.md) - 개수만 가져오기 (더 빠름)
* [opened_orders_tickets](./opened_orders_tickets.md) - ticket ID만 가져오기
* [positions_history](./positions_history.md) - 과거 청산 포지션 가져오기
* [order_history](./order_history.md) - 과거 주문 가져오기
