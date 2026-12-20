# 거래 이벤트 스트리밍

> **요청:** 거래와 관련된 모든 이벤트(주문, 체결, 포지션)를 구독합니다.

**API 정보:**

* **Python API:** `MT5Account.on_trade(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.SubscriptionService`
* **Proto 정의:** `OnTrade` (`mt5-term-api-subscriptions.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.SubscriptionService`
* **메서드:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **저수준 클라이언트 (생성됨):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        거래와 관련된 모든 이벤트(주문, 체결, 포지션)를 구독합니다.

        Yields:
            OnTradeData: 거래 이벤트 데이터.
        """
```

**요청 메시지:**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 핵심만

* **무엇인가.** 계좌의 모든 거래 활동에 대한 실시간 스트림입니다.
* **왜 필요한가.** 거래를 모니터링하고, 포지션 변화를 감지하고, 주문 체결을 추적합니다.
* **이벤트 기반.** 거래 이벤트가 발생하면 즉시 업데이트가 트리거됩니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 모든 거래 활동을 실시간으로 모니터링
* 포지션이 열리거나 청산되는 시점 감지
* 대기 주문 수명 주기 추적
* 거래 이벤트 로깅 시스템 구축
* 거래 알림 구현
* 로컬 상태를 MT5와 동기화


---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | 스트리밍을 취소하기 위한 이벤트 (선택)        |

---

## ⬆️ 출력 - Async 제너레이터

`OnTradeData` 객체를 yield하는 async 제너레이터를 반환합니다.

**OnTradeData 필드:**

| 필드                          | 유형                      | 설명                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | 이벤트 유형                          |
| `event_data`                  | `OnTradeEventData`        | 상세 이벤트 정보                     |
| `account_info`                | `OnEventAccountInfo`      | 현재 계좌 상태                       |
| `terminal_instance_guid_id`   | `str`                     | 터미널 인스턴스 식별자               |

**OnTradeEventData 필드 (모두 repeated/리스트):**

| 필드                          | 유형                              | 설명                                 |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | 생성된 새 대기 주문                  |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | 제거된 대기 주문                     |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| 상태가 변경된 주문                   |
| `new_positions`               | `repeated OnTradePositionInfo`    | 새로 열린 포지션                     |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | 청산된 포지션                        |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | 수정된 포지션                        |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| 새 과거 주문                         |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| 제거된 과거 주문                     |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| 업데이트된 과거 주문               |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | 과거 기록의 새 체결                  |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | 과거 기록에서 제거된 체결            |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| 과거 기록에서 업데이트된 체결       |

**구조 및 ENUM 사용:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - 이벤트 그룹 유형
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── 사용: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── 사용: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── 사용: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── 사용: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 사용: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 사용: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── 사용: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── 사용: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**이벤트 그룹 유형 enum (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

`OnTradeData.type` 필드에서 사용됩니다:

| 이름           | 값    | 설명                                 |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | 주문 수익 이벤트                     |
| `OrderUpdate`  | 1     | 주문 업데이트 이벤트                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**중첩 구조에서 사용되는 enum:**

다음 enum들은 `OnTradeEventData` 내부의 중첩 메시지 유형에서 사용됩니다:

| 중첩 구조                     | 사용되는 필드                                     | 사용되는 enum                                                                                                   |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**포지션 유형 enum (SUB_ENUM_POSITION_TYPE):**

| 이름                       | 값    | 설명                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Buy 포지션                           |
| `SUB_POSITION_TYPE_SELL`   | 1     | Sell 포지션                          |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**포지션 사유 enum (SUB_ENUM_POSITION_REASON):**

| 이름                           | 값    | 설명                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | 데스크톱 터미널에서 열린 포지션      |
| `SUB_POSITION_REASON_MOBILE`   | 1     | 모바일 앱에서 열린 포지션            |
| `SUB_POSITION_REASON_WEB`      | 2     | 웹 터미널에서 열린 포지션            |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Expert Advisor가 연 포지션           |
| `SUB_POSITION_REASON_SL`       | 4     | Stop Loss로 청산된 포지션            |
| `SUB_POSITION_REASON_TP`       | 5     | Take Profit으로 청산된 포지션        |
| `SUB_POSITION_REASON_SO`       | 6     | Stop Out으로 청산된 포지션           |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**주문 유형 enum (SUB_ENUM_ORDER_TYPE):**

| 이름                              | 값    | 설명                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | 시장가 Buy 주문                      |
| `SUB_ORDER_TYPE_SELL`             | 1     | 시장가 Sell 주문                     |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Buy Limit 대기 주문                  |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Sell Limit 대기 주문                 |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Buy Stop 대기 주문                   |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Sell Stop 대기 주문                  |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Buy Stop Limit 대기 주문             |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Sell Stop Limit 대기 주문            |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**주문 상태 enum (SUB_ENUM_ORDER_STATE):**

| 이름                              | 값    | 설명                                 |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | 주문이 확인되었으나 아직 수락되지 않음 |
| `SUB_ORDER_STATE_PLACED`          | 1     | 주문 수락됨                          |
| `SUB_ORDER_STATE_CANCELED`        | 2     | 클라이언트가 취소한 주문             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | 주문 부분 체결됨                     |
| `SUB_ORDER_STATE_FILLED`          | 4     | 주문 완전 체결됨                     |
| `SUB_ORDER_STATE_REJECTED`        | 5     | 주문 거부됨                          |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | 주문 만료됨                          |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | 주문 등록 중                         |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | 주문 수정 중                         |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | 주문 삭제 중                         |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**체결 유형 enum (SUB_ENUM_DEAL_TYPE):**

| 이름                                  | 값    | 설명                                 |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Buy 체결                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Sell 체결                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | 잔고 작업                            |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | 크레딧 작업                          |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | 추가 비용                            |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | 보정                                 |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | 보너스                               |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | 수수료                               |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**주문 유효 기간 유형 enum (SUB_ENUM_ORDER_TYPE_TIME):**

| 이름                           | 값    | 설명                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | 취소할 때까지 유효                   |
| `SUB_ORDER_TIME_DAY`           | 1     | 당일 거래일까지 유효                 |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | 지정한 날짜까지 유효                 |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | 지정한 날까지 유효                   |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**주문 체결 방식 유형 enum (SUB_ENUM_ORDER_TYPE_FILLING):**

| 이름                         | 값    | 설명                                 |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | 전량 체결 또는 취소(Fill or Kill)    |
| `SUB_ORDER_FILLING_IOC`      | 1     | 즉시 체결 또는 취소(Immediate or Cancel) |
| `SUB_ORDER_FILLING_BOC`      | 2     | 호가 등록 또는 취소(Book or Cancel)  |
| `SUB_ORDER_FILLING_RETURN`   | 3     | 반환                                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**주문 사유 enum (SUB_ENUM_ORDER_REASON):**

| 이름                         | 값    | 설명                                 |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | 데스크톱 터미널에서 낸 주문          |
| `SUB_ORDER_REASON_MOBILE`    | 2     | 모바일 앱에서 낸 주문                |
| `SUB_ORDER_REASON_WEB`       | 3     | 웹 터미널에서 낸 주문                |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Expert Advisor가 낸 주문             |
| `SUB_ORDER_REASON_SL`        | 5     | Stop Loss로 트리거된 주문            |
| `SUB_ORDER_REASON_TP`        | 6     | Take Profit으로 트리거된 주문        |
| `SUB_ORDER_REASON_SO`        | 7     | Stop Out으로 트리거된 주문           |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**체결 진입 유형 enum (SUB_ENUM_DEAL_ENTRY):**

| 이름                       | 값    | 설명                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 시장 진입                            |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 시장 청산                            |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | 반전                                 |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**체결 사유 enum (SUB_ENUM_DEAL_REASON):**

| 이름                                 | 값    | 설명                                 |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | 데스크톱 터미널에서의 체결           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | 모바일 앱에서의 체결                 |
| `SUB_DEAL_REASON_WEB`                | 2     | 웹 터미널에서의 체결                 |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Expert Advisor에 의한 체결           |
| `SUB_DEAL_REASON_SL`                 | 4     | Stop Loss에 의한 체결                |
| `SUB_DEAL_REASON_TP`                 | 5     | Take Profit에 의한 체결              |
| `SUB_DEAL_REASON_SO`                 | 6     | Stop Out에 의한 체결                 |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | 롤오버에 의한 체결                   |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | 변동 증거금에 의한 체결              |
| `SUB_DEAL_REASON_SPLIT`              | 9     | 분할(split)에 의한 체결              |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | 기업 활동(corporate action)에 의한 체결 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**[OnTrade - 작동 방식](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 스트리밍 메서드는 `execute_stream_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **Async 제너레이터:** 이 메서드는 async 제너레이터를 반환합니다 - 데이터를 소비하려면 `async for`를 사용하세요.
* **파라미터 없음:** 이 스트림은 모든 거래 이벤트를 자동으로 구독합니다.
* **포괄적:** 주문, 포지션, 체결을 추적합니다 (활성 및 과거 모두).
* **이벤트 기반:** 이벤트가 발생하면 업데이트가 즉시 도착합니다 (주기적이지 않음).
* **여러 리스트:** 각 업데이트에는 여러 유형의 이벤트가 동시에 포함될 수 있습니다.
* **리소스 관리:** 리소스를 해제하려면 완료 시 항상 스트림을 취소하세요.

---

## 🔗 사용 예제

### 1) 모든 거래 이벤트 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 새 포지션
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[새 포지션] #{pos.index}")

            # 청산된 포지션
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[청산된 포지션] #{pos.index}")

            # 업데이트된 포지션
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[업데이트된 포지션] #{pos.index}")

            # 새 대기 주문
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[새 주문] #{order.index}")

            # 제거된 대기 주문
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[제거된 주문] #{order.index}")

            # 계좌 정보
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[계좌] 잔고: ${acc.balance:.2f}, "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("거래 모니터 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) 거래 이벤트 로거

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # 새 포지션 기록
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | 인덱스: {pos.index}")

            # 청산된 포지션 기록
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | 인덱스: {pos.index}")

            # 업데이트된 포지션 기록
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | 인덱스: {pos.index}")

            # 새 대기 주문 기록
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | 인덱스: {order.index}")

            # 주문 상태 변경 기록
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | 인덱스: {order.index}")

            # 새 체결 기록
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | 인덱스: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 기록된 총 이벤트: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\n로거 중지 중. 총 이벤트: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) 포지션 개시/청산 추적기

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 새 포지션 추적
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] 포지션 #{pos.index}")
                print(f"   활성: {len(active_positions)}, "
                      f"총 개시: {total_opened}")

            # 청산된 포지션 추적
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] 포지션 #{pos.index}")
                print(f"   활성: {len(active_positions)}, "
                      f"총 청산: {total_closed}")

            # 현재 상태 표시
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] 현재 상태:")
                print(f"   활성 포지션: {len(active_positions)}")
                print(f"   총 개시: {total_opened}")
                print(f"   총 청산: {total_closed}")
                print(f"   승률: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\n추적기 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) 실시간 거래 알림

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 새 포지션 알림
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] 새 포지션 {count}개가 열렸습니다")

                if trade_data.account_info:
                    print(f"   현재 잔고: ${trade_data.account_info.balance:.2f}")
                    print(f"   현재 equity: ${trade_data.account_info.equity:.2f}")

            # 청산된 포지션 알림
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] 포지션 {count}개가 청산되었습니다")

                if trade_data.account_info:
                    print(f"   현재 잔고: ${trade_data.account_info.balance:.2f}")
                    print(f"   총 수익: ${trade_data.account_info.profit:.2f}")

            # 대기 주문 알림
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] 대기 주문 {count}개가 생성되었습니다")

            # 주문 체결 알림
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] 대기 주문 {count}개가 체결/취소되었습니다")

    except KeyboardInterrupt:
        print("\n알림 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) 거래 통계 수집기

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # 최종 통계 출력
        print("\n" + "=" * 60)
        print("거래 통계 보고서")
        print("=" * 60)
        print(f"개시된 포지션:   {stats['positions_opened']:>6,}")
        print(f"청산된 포지션:   {stats['positions_closed']:>6,}")
        print(f"수정된 포지션:   {stats['positions_modified']:>6,}")
        print(f"생성된 주문:     {stats['orders_created']:>6,}")
        print(f"제거된 주문:     {stats['orders_removed']:>6,}")
        print(f"체결된 거래:     {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5분 동안 통계 수집
asyncio.run(collect_trade_statistics(300))
```

### 6) 실시간 거래 동기화기

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> 포지션 데이터
        self.orders = {}     # index -> 주문 데이터

    async def sync_trades(self, account):
        """로컬 상태를 MT5 계좌와 동기화합니다"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 포지션 동기화
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] 포지션 추가됨 #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] 포지션 제거됨 #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # 포지션 데이터 업데이트
                    print(f"[SYNC] 포지션 업데이트됨 #{pos.index}")

            # 주문 동기화
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] 주문 추가됨 #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] 주문 제거됨 #{order.index}")

            # 현재 상태 표시
            print(f"\n[STATE] 로컬 상태: 포지션 {len(self.positions)}개, "
                  f"주문 {len(self.orders)}개\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\n동기화기 중지 중...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 함께 보기

* [OnTradeTransaction](./on_trade_transaction.md) - 더 상세한 트랜잭션 이벤트
* [OnPositionProfit](./on_position_profit.md) - 포지션 수익 업데이트 스트리밍
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 현재 포지션 스냅샷 가져오기
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 과거 주문 가져오기
