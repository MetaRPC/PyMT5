# 포지션 또는 주문 청산

> **요청:** 시장 포지션을 청산하거나 대기 주문을 삭제합니다.

**API 정보:**

* **Python API:** `MT5Account.order_close(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradingHelper`
* **Proto 정의:** `OrderClose` (`mt5-term-api-trading-helper.proto`에 정의됨)
* **이 메서드의 enum:** 3개 상수를 가진 1개 enum (출력 1개)

### RPC

* **서비스:** `mt5_term_api.TradingHelper`
* **메서드:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **저수준 클라이언트 (생성됨):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 핵심만

* **무엇인가.** 시장 포지션을 청산하거나 대기 주문을 삭제합니다.
* **왜 필요한가.** 포지션에서 빠져나오거나 대기 주문을 취소합니다.
* **부분 청산.** 부분 청산하려면 volume을 포지션 볼륨보다 작게 설정하고, 전체 청산하려면 0으로 설정하세요.

---

## 🎯 목적

다음 용도로 사용합니다:

* 시장 포지션을 완전히 또는 부분적으로 청산
* 대기 주문 삭제
* 손실 포지션에서 신속하게 빠져나오기
* 수익 포지션에서 이익 실현
* 미체결 대기 주문 취소


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        시장 또는 대기 주문을 비동기적으로 청산합니다.

        Returns:
            OrderCloseData: 청산 결과 및 반환 코드.
        """
```

**요청 메시지:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | 청산 요청 (위 필드 참조)                      |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

---

## ⬆️ 출력

`OrderCloseData` 객체를 반환합니다.

**OrderCloseData 필드:**

| 필드                          | 유형      | 설명                                 |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | 반환 코드 (10009 = 성공)             |
| `returned_string_code`        | `string`  | 문자열 반환 코드                     |
| `returned_code_description`   | `string`  | 반환 코드 설명                       |
| `close_mode`                  | `int32`   | 사용된 청산 모드                     |

---

## 🧱 관련 enum (proto)

### `MRPC_ORDER_CLOSE_MODE`

`OrderCloseData`에서 청산 모드를 나타내는 데 사용됩니다.

| 상수 이름                          | 값    | 설명                                 |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | 포지션 전체 청산                     |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | 포지션 부분 청산                     |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | 대기 주문 삭제                       |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# enum 값 접근
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OrderClose - 작동 방식](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **반환 코드:** 성공 여부는 항상 `returned_code == 10009`를 확인하세요.
* **전체 청산:** 포지션 전체를 청산하려면 `volume = 0`으로 설정하세요.
* **부분 청산:** 부분 청산하려면 `volume`을 특정 수량으로 설정하세요.
* **Slippage:** 시장 포지션에는 가격 변동을 허용하기 위해 적절한 slippage를 설정하세요.
* **대기 주문:** 대기 주문을 청산할 때는 slippage가 무시됩니다.
* **Ticket 번호:** **포지션**을 청산하려면 포지션 ticket(`opened_orders().position_infos`)을, **대기 주문**을 삭제하려면 주문 ticket(`opened_orders().opened_orders`)을 사용하세요. `order_send`의 `deal`이 아닙니다.

---

## 🔗 사용 예제

### 1) 포지션 전체 청산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # ticket 123456인 포지션 청산
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = 전체 청산
            slippage=20  # 최대 20 points slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 포지션 청산됨!")
            print(f"  모드: {result.close_mode}")
        else:
            print(f"[FAILED] 코드: {result.returned_code}")
            print(f"  설명: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) 모든 열린 포지션 청산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # 모든 열린 포지션 가져오기
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # 각 포지션 청산
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # 전체 청산
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] 포지션 #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] 포지션 #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] 청산됨: {closed_count}, 실패: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) 포지션 부분 청산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # 0.10 lot 포지션의 절반 청산
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 0.05 lots 청산
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 부분 청산 실행됨!")
            print(f"  청산된 볼륨: 0.05 lots")
            print(f"  남은 볼륨: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) 대기 주문 삭제

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # 대기 주문 삭제
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # 대기 주문에는 slippage가 사용되지 않음
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 대기 주문 삭제됨!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) 심볼로 포지션 청산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # 모든 열린 포지션 가져오기
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # 특정 심볼의 포지션 청산
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} 포지션 #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] 청산됨: {len(closed)}, 실패: {len(failed)}")

    finally:
        await account.channel.close()

# 모든 EURUSD 포지션 청산
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) 재시도 및 오류 처리와 함께 청산

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # 청산을 (재)전송하기 전에 포지션이 여전히 열려 있는지 확인
            # (이미 청산되었거나 오래된 ticket에 대비함).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] 포지션 #{ticket}이(가) 더 이상 열려 있지 않음; 청산할 것 없음.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # 재시도에는 더 높은 slippage 허용
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] {attempt}번째 시도에서 포지션 청산됨!")
                    return True
                else:
                    print(f"[FAILED] 코드: {result.returned_code}")
                    print(f"  설명: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1초 후 재시도...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[포기] {max_retries}번 시도 후 포지션 청산 실패")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 함께 보기

* [OrderSend](./order_send.md) - 포지션 열기
* [OrderModify](./order_modify.md) - 포지션/주문 수정
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 열린 포지션 가져오기
