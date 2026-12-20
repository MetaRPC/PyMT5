# 거래 트랜잭션 이벤트 스트리밍

> **요청:** 실시간 거래 트랜잭션 이벤트(상세 감사 추적)를 구독합니다.

**API 정보:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.SubscriptionService`
* **Proto 정의:** `OnTradeTransaction` (`mt5-term-api-subscriptions.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.SubscriptionService`
* **메서드:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **저수준 클라이언트 (생성됨):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        실시간 거래 트랜잭션 이벤트를 구독합니다.

        Yields:
            OnTradeTransactionData: 거래 트랜잭션 데이터.
        """
```

**요청 메시지:**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 핵심만

* **무엇인가.** 상세한 거래 트랜잭션 이벤트의 실시간 스트림입니다(가장 포괄적).
* **왜 필요한가.** 완전한 감사 추적, 상세한 트랜잭션 로깅, 거래 검증.
* **이벤트 기반.** 모든 트랜잭션 이벤트에서 즉시 업데이트가 트리거됩니다.

---

## 🎯 목적

다음 용도로 사용합니다:

* 완전한 거래 감사 로그 구축
* 상세한 트랜잭션 수명 주기 추적
* 주문 상태 변경을 상세히 모니터링
* 거래 체결 검증
* 거래 작업 디버깅
* 트랜잭션 기반 로직 구현
* 상세한 거래 저널 생성

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | 스트리밍을 취소하기 위한 이벤트 (선택)        |

---

## ⬆️ 출력 - Async 제너레이터

`OnTradeTransactionData` 객체를 yield하는 async 제너레이터를 반환합니다.

**OnTradeTransactionData 필드:**

| 필드                          | 유형                      | 설명                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | 트랜잭션 유형                        |
| `trade_transaction`           | `MqlTradeTransaction`     | 상세 트랜잭션 정보                   |
| `trade_request`               | `MqlTradeRequest`         | 원래 거래 요청                       |
| `trade_result`                | `MqlTradeResult`          | 거래 체결 결과                       |
| `account_info`                | `OnEventAccountInfo`      | 현재 계좌 상태                       |
| `terminal_instance_guid_id`   | `str`                     | 터미널 인스턴스 식별자               |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**체결 유형 enum (SUB_ENUM_DEAL_TYPE):**

| 이름                                      | 값    | 설명                                 |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Buy 체결                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Sell 체결                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | 잔고 작업                            |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | 크레딧 작업                          |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | 추가 비용                            |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | 보정                                 |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | 보너스                               |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | 수수료                               |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | 일일 수수료                          |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | 월간 수수료                          |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | 에이전트 일일 수수료                 |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | 에이전트 월간 수수료                 |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | 이자율                               |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | 취소된 Buy 체결                      |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | 취소된 Sell 체결                     |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**체결 진입 enum (SUB_ENUM_DEAL_ENTRY):**

| 이름                       | 값    | 설명                                 |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 포지션 진입                          |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 포지션 청산                          |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | 포지션 반전                          |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**체결 사유 enum (SUB_ENUM_DEAL_REASON):**

| 이름                                  | 값    | 설명                                 |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | 데스크톱 터미널에서 낸 체결          |
| `SUB_DEAL_REASON_MOBILE`              | 1     | 모바일 앱에서 낸 체결                |
| `SUB_DEAL_REASON_WEB`                 | 2     | 웹 터미널에서 낸 체결                |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Expert Advisor가 낸 체결             |
| `SUB_DEAL_REASON_SL`                  | 4     | Stop Loss 발동으로 인한 체결         |
| `SUB_DEAL_REASON_TP`                  | 5     | Take Profit 발동으로 인한 체결       |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out으로 인한 체결               |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | 롤오버로 인한 체결                   |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | 변동 증거금으로 인한 체결            |
| `SUB_DEAL_REASON_SPLIT`               | 9     | 분할(split)로 인한 체결              |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | 기업 활동(corporate action)으로 인한 체결 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | 데스크톱 터미널에서의 포지션         |
| `SUB_POSITION_REASON_MOBILE`   | 2     | 모바일 앱에서의 포지션               |
| `SUB_POSITION_REASON_WEB`      | 3     | 웹 터미널에서의 포지션               |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Expert Advisor에서의 포지션          |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction 필드 (일부 목록):**

| 필드                       | 유형     | 설명                                     |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | 체결 ticket 번호                         |
| `order_ticket`             | `uint64` | 주문 ticket 번호                         |
| `symbol`                   | `string` | 거래 심볼                                |
| `type`                     | `enum`   | 트랜잭션 유형                            |
| `order_type`               | `enum`   | 주문 유형 (market, limit, stop 등)       |
| `order_state`              | `enum`   | 주문 상태 (started, placed 등)           |
| `deal_type`                | `enum`   | 체결 유형 (buy, sell)                    |
| `order_time_type`          | `enum`   | 주문 유효 기간 유형 (GTC, DAY 등)        |
| `price`                    | `double` | 가격                                     |
| `price_stop_loss`          | `double` | Stop Loss 가격                           |
| `price_take_profit`        | `double` | Take Profit 가격                         |
| `volume`                   | `double` | 거래량                                   |
| `position_ticket`          | `uint64` | 포지션 ticket                            |

**MqlTradeRequest 필드:**

| 필드          | 유형     | 설명                                     |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | 거래 작업 유형                           |
| `magic`       | `uint64` | Expert Advisor ID                        |
| `order`       | `uint64` | 주문 ticket                              |
| `symbol`      | `string` | 거래 심볼                                |
| `volume`      | `double` | 요청된 거래량                            |
| `price`       | `double` | 가격                                     |

**MqlTradeResult 필드:**

| 필드                           | 유형     | 설명                                     |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | 내부 반환 코드                           |
| `trade_return_code`            | `uint32` | 작업 반환 코드                           |
| `deal_ticket`                  | `uint64` | 체결 ticket                              |
| `order_ticket`                 | `uint64` | 주문 ticket                              |
| `deal_volume`                  | `double` | 체결 거래량                              |
| `deal_price`                   | `double` | 체결 가격                                |
| `current_bid`                  | `double` | 현재 Bid 가격                            |
| `current_ask`                  | `double` | 현재 Ask 가격                            |
| `broker_comment_to_operation`  | `string` | 브로커 코멘트                            |
| `terminal_dispatch_request_id` | `uint32` | 터미널 요청 ID                           |
| `return_code_external`         | `int32`  | 외부(브로커) 반환 코드                   |

---


## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**[OnTradeTransaction - 작동 방식](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 스트리밍 메서드는 `execute_stream_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **Async 제너레이터:** 이 메서드는 async 제너레이터를 반환합니다 - 데이터를 소비하려면 `async for`를 사용하세요.
* **가장 상세함:** 가장 포괄적인 트랜잭션 스트림입니다 - 전체 요청/결과 데이터를 포함합니다.
* **파라미터 없음:** 모든 거래 트랜잭션을 자동으로 구독합니다.
* **이벤트 기반:** 트랜잭션이 발생하면 업데이트가 즉시 도착합니다 (주기적이지 않음).
* **완전한 수명 주기:** 주문의 생성, 수정, 체결, 취소를 추적합니다.
* **실패 포함:** 성공한 트랜잭션과 실패한 트랜잭션 이벤트를 모두 수신합니다.
* **리소스 집약적:** 가장 상세한 스트림입니다 - 이 수준의 상세 정보가 필요하지 않으면 `on_trade`를 사용하세요.

---

## 🔗 사용 예제

### 1) 기본 트랜잭션 모니터

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[트랜잭션 이벤트]")
            print(f"   유형: {tx.type}")
            print(f"   심볼: {tx.symbol}")
            print(f"   주문: #{tx.order_ticket}")
            print(f"   체결: #{tx.deal_ticket}")
            print(f"   포지션: #{tx.position_ticket}")
            print(f"   가격: {tx.price}")
            print(f"   거래량: {tx.volume}")
            print(f"   주문 상태: {tx.order_state}")

            # 요청이 있으면 표시
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   요청:")
                print(f"     심볼: {req.symbol}")
                print(f"     거래량: {req.volume}")
                print(f"     가격: {req.price}")

            # 결과가 있으면 표시
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   결과:")
                print(f"     반환 코드: {res.trade_return_code}")
                print(f"     코멘트: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\n트랜잭션 모니터 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) 완전한 트랜잭션 감사 로그

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # 감사 로그에 기록
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] 트랜잭션 기록됨: "
                      f"주문 #{tx.order_ticket}, 체결 #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\n감사 로그 중지 중...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) 주문 수명 주기 추적기

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> 상태 목록

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # 주문 상태 변경 추적
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] 주문 #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 상태: {state['state']}, "
                          f"유형: {state['type']}, "
                          f"가격: {state['price']}")

    except KeyboardInterrupt:
        print("\n수명 주기 추적기 중지 중...")
        print(f"\n추적한 주문 {len(order_states)}개")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) 실패한 트랜잭션 모니터

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # 실패한 트랜잭션 확인
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # DONE 아님
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[실패한 트랜잭션 #{failed_count}]")
                print(f"   반환 코드: {res.trade_return_code}")
                print(f"   코멘트: {res.broker_comment_to_operation}")
                print(f"   심볼: {tx.symbol}")
                print(f"   주문: #{tx.order_ticket}")
                print(f"   요청된 거래량: {tx.volume}")
                print(f"   가격: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   원래 요청:")
                    print(f"     작업: {req.action}")
                    print(f"     심볼: {req.symbol}")
                    print(f"     거래량: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\n모니터 중지 중. 총 실패: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) 트랜잭션 통계 수집기

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # 성공/실패 확인
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # 통계 출력
        print("\n" + "=" * 70)
        print("트랜잭션 통계 보고서")
        print("=" * 70)
        print(f"총 트랜잭션:  {stats['total_transactions']:>6,}")
        print(f"성공:         {stats['successful']:>6,}")
        print(f"실패:         {stats['failed']:>6,}")

        print("\n유형별:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  유형 {tx_type}: {count:>6,}")

        print("\n상태별:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  상태 {state}: {count:>6,}")

        print("\n심볼별:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 5분 동안 통계 수집
asyncio.run(collect_transaction_stats(300))
```

### 6) 실시간 거래 저널

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # 저널 항목 생성
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # 결과가 있으면 정보 추가
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # 계좌 잔고 추가
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # 항목 표시
            print(f"\n{'=' * 70}")
            print(f"저널 항목 #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"시간:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"심볼:       {entry['symbol']}")
            print(f"유형:       {entry['type']}")
            print(f"주문:       #{entry['order_ticket']}")
            print(f"체결:       #{entry['deal_ticket']}")
            print(f"포지션:     #{entry['position_ticket']}")
            print(f"가격:       {entry['price']}")
            print(f"거래량:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"상태:       {entry['order_state']}")

            if 'balance' in entry:
                print(f"잔고:       ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # 저널 주기적으로 저장
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] 저널에 {len(journal_entries)}개 항목")

    except KeyboardInterrupt:
        print(f"\n\n저널 중지 중. 총 항목: {len(journal_entries)}")

        # 저널 내보내기
        with open('trade_journal.txt', 'w') as f:
            f.write("거래 저널\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"항목 #{i}\n")
                f.write(f"  시간: {entry['timestamp']}\n")
                f.write(f"  심볼: {entry['symbol']}\n")
                f.write(f"  주문: #{entry['order_ticket']}\n")
                f.write(f"  가격: {entry['price']}\n")
                f.write("\n")

        print(f"저널을 trade_journal.txt로 내보냈습니다")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 함께 보기

* [OnTrade](./on_trade.md) - 더 단순한 거래 이벤트 스트림 (덜 상세함)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - 거래 주문 보내기
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - 보내기 전에 주문 검증
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 과거 주문 가져오기
