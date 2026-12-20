# 주문 또는 포지션 수정

> **요청:** 주문/포지션의 Stop Loss, Take Profit, 가격, 만료를 수정합니다.

**API 정보:**

* **Python API:** `MT5Account.order_modify(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradingHelper`
* **Proto 정의:** `OrderModify` (`mt5-term-api-trading-helper.proto`에 정의됨)
* **이 메서드의 enum:** 4개 상수를 가진 1개 enum (입력 1개)

### RPC

* **서비스:** `mt5_term_api.TradingHelper`
* **메서드:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **저수준 클라이언트 (생성됨):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 핵심만

* **무엇인가.** 기존 주문/포지션의 SL/TP, 가격, 만료를 수정합니다.
* **왜 필요한가.** 리스크 관리 수준이나 대기 주문 파라미터를 조정합니다.
* **0으로 설정.** SL 또는 TP를 제거하려면 0을 사용하세요.

---

## 🎯 목적

다음 용도로 사용합니다:

* Stop Loss 수준 추가 또는 수정
* Take Profit 수준 추가 또는 수정
* 대기 주문 가격 변경
* 주문 만료 시각 업데이트
* 트레일링 스탑 조정
* SL/TP 제거 (0으로 설정)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        기존 주문 또는 포지션을 비동기적으로 수정합니다.

        Returns:
            OrderModifyData: 업데이트된 주문/체결 정보를 담은 응답.
        """
```

**요청 메시지:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | 수정 요청 (위 필드 참조)                      |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

---

## ⬆️ 출력

`OrderModifyData` 객체를 반환합니다.

**OrderModifyData 필드:**

| 필드                          | 유형      | 설명                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | 반환 코드 (10009 = 성공)             |
| `returned_string_code`        | `string`  | 문자열 반환 코드                     |
| `returned_code_description`   | `string`  | 반환 코드 설명                       |
| `deal`                        | `uint64`  | Deal ticket (실행된 경우)            |
| `order`                       | `uint64`  | 주문 ticket                          |
| `volume`                      | `double`  | 볼륨                                 |
| `price`                       | `double`  | 실행 가격                            |
| `bid`                         | `double`  | 현재 bid 가격                        |
| `ask`                         | `double`  | 현재 ask 가격                        |
| `comment`                     | `string`  | 브로커 코멘트                        |
| `request_id`                  | `uint64`  | 요청 ID                              |
| `ret_code_external`           | `uint32`  | 외부 반환 코드                       |

---

## 🧱 관련 enum (proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

`OrderModifyRequest`에서 만료 시각 유형을 지정하는 데 사용됩니다.

| 상수 이름                       | 값    | 설명                                 |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Good till specified date             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum 값 접근
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OrderModify - 작동 방식](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **제거하려면 0:** `stop_loss=0` 또는 `take_profit=0`으로 설정하면 제거됩니다.
* **수준 유지:** 0은 수준을 제거하므로, 하나를 변경하고 다른 하나를 유지하려면 유지하려는 쪽의 현재 값을 다시 전송하세요 (`opened_orders().position_infos`에서 읽으세요).
* **Tickets:** 포지션에는 포지션 ticket을, 대기 주문에는 주문 ticket을 사용하세요. `order_send`의 `deal`은 그 자체로 포지션 ticket이 아닙니다.
* **대기 주문:** 대기 주문의 가격과 만료를 수정할 수 있습니다.
* **시장 포지션:** 시장 포지션은 SL/TP만 수정할 수 있습니다.
* **최소 거리:** 브로커는 SL/TP에 대해 현재 가격으로부터 최소 거리를 적용합니다.
* **Freeze level:** 시장 가격에 너무 가까운 주문은 수정할 수 없습니다 (브로커 설정).

---

## 🔗 사용 예제

### 1) 포지션에 Stop Loss 추가

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # 현재 가격 가져오기
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # 현재 가격보다 50 pips 아래로 SL 설정
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # SL 추가를 위해 포지션 수정
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0은 TP를 제거함 (유지하려면 현재 값을 전달)
            price=0         # 시장 포지션에는 사용되지 않음
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss가 {sl_price:.5f}에 추가됨")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) SL과 TP 모두 수정

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # 현재 가격 가져오기
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP 수정됨!")
        print(f"  새 SL: {new_sl:.5f}")
        print(f"  새 TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Stop Loss 제거

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # SL을 0으로 설정하여 제거
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # SL 제거
            take_profit=0,   # 0은 TP를 제거함 (유지하려면 현재 값을 전달)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss 제거됨!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) 대기 주문 가격 수정

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # 현재 가격 가져오기
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # 새 BUY LIMIT 가격 (현재보다 15 pips 아래)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # 대기 주문 ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # 새 진입 가격
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 대기 주문 가격이 {new_price:.5f}(으)로 업데이트됨")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) 트레일링 스탑 구현

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # 현재 가격 가져오기
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # 새 SL 계산
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # 새 SL이 더 높을 때만 업데이트 (BUY의 경우)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL이 {new_sl:.5f}(으)로 업데이트됨")
                last_sl = new_sl

            await asyncio.sleep(1)  # 매초 확인

    except KeyboardInterrupt:
        print("\n트레일링 스탑 중지됨")

    finally:
        await account.channel.close()

# 가격보다 30 pips 뒤로 스탑 트레일
asyncio.run(trailing_stop(123456, 30))
```

### 6) 브레이크이븐 stop loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # 포지션 상세 정보 가져오기
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] 포지션 #{ticket}을(를) 찾을 수 없음")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # pips 단위 수익은 포지션 방향에 따라 달라짐
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # SL을 브레이크이븐으로 이동
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # SL을 진입 가격으로 설정
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL이 진입 가격 {entry_price:.5f}(으)로 이동됨")
            print(f"  현재 수익: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] 수익 {profit_pips:.1f} pips < 트리거 {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# 수익이 20 pips에 도달하면 브레이크이븐으로 이동
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 함께 보기

* [OrderSend](./order_send.md) - 포지션 열기
* [OrderClose](./order_close.md) - 포지션 청산
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 포지션 상세 정보 가져오기
