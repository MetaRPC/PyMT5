# 주문 유효성 확인

> **요청:** 현재 시장 상황에서 거래 요청을 실행할 수 있는지 검증합니다.

**API 정보:**

* **Python API:** `MT5Account.order_check(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.TradeFunctions`
* **Proto 정의:** `OrderCheck` (`mt5-term-api-trade-functions.proto`에 정의됨)
* **이 메서드의 enum:** 23개 상수를 가진 4개 enum (입력 4개)

### RPC

* **서비스:** `mt5_term_api.TradeFunctions`
* **메서드:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **저수준 클라이언트 (생성됨):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 핵심만

* **무엇인가.** 실행 전에 거래 요청을 검증합니다.
* **왜 필요한가.** 계좌에 충분한 증거금이 있는지 확인하고 주문 파라미터를 검증합니다.
* **전송 전에 사용.** 거부를 피하기 위해 항상 전송 전에 주문을 확인하세요.

---

## 🎯 목적

다음 용도로 사용합니다:

* 포지션을 열기 전에 충분한 증거금 확인
* 주문 파라미터 검증 (가격, 볼륨, SL/TP)
* 브로커 제한 확인
* 증거금 요구 사항 계산
* 잔고/equity 변화 추정
* 거부된 주문 방지


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        거래 요청을 성공적으로 실행할 수 있는지 확인합니다.

        Returns:
            OrderCheckData: 거래 요청 확인 결과.
        """
```

**요청 메시지:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | 검증할 거래 요청                              |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

---

## ⬆️ 출력

검증 결과가 담긴 `OrderCheckData` 객체를 반환합니다.

**OrderCheckData 필드:**

| 필드                     | 유형                          | 설명                                 |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | 검증 결과 구조                       |

**MrpcMqlTradeCheckResult 필드:**

| 필드                 | 유형      | 설명                                 |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | 반환 코드 (0 = 성공)                 |
| `balance_after_deal` | `double`  | 주문 실행 후 잔고                    |
| `equity_after_deal`  | `double`  | 주문 실행 후 equity                  |
| `profit`             | `double`  | 예상 수익/손실                       |
| `margin`             | `double`  | 필요 증거금                          |
| `free_margin`        | `double`  | 주문 후 여유 증거금                  |
| `margin_level`       | `double`  | 증거금 유지율 백분율                 |
| `comment`            | `string`  | 코멘트 또는 오류 설명                |

---

## 🧱 관련 enum (proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

`MrpcMqlTradeRequest`에서 거래 작업 유형을 지정하는 데 사용됩니다.

| 상수 이름               | 값    | 설명                                 |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | 시장가 주문 배치                     |
| `TRADE_ACTION_PENDING`  | 1     | 대기 주문 배치                       |
| `TRADE_ACTION_SLTP`     | 2     | SL/TP 수정                           |
| `TRADE_ACTION_MODIFY`   | 3     | 주문 수정                            |
| `TRADE_ACTION_REMOVE`   | 4     | 주문 삭제                            |
| `TRADE_ACTION_CLOSE_BY` | 5     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum 값 접근
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

`MrpcMqlTradeRequest`에서 주문 유형을 지정하는 데 사용됩니다.

| 상수 이름                      | 값    | 설명                                 |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | 시장가 buy 주문                      |
| `ORDER_TYPE_TF_SELL`           | 1     | 시장가 sell 주문                     |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Buy limit 대기 주문                  |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Sell limit 대기 주문                 |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Buy stop 대기 주문                   |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Sell stop 대기 주문                  |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Buy stop limit 대기 주문             |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Sell stop limit 대기 주문            |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | 반대 포지션으로 청산                 |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum 값 접근
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

`MrpcMqlTradeRequest`에서 주문 체결 모드를 지정하는 데 사용됩니다.

| 상수 이름               | 값    | 설명                                 |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | 가능한 볼륨을 실행하고 나머지는 시스템에 남김                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum 값 접근
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

`MrpcMqlTradeRequest`에서 주문 유효 기간을 지정하는 데 사용됩니다.

| 상수 이름                  | 값    | 설명                                 |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Good till cancelled                  |
| `ORDER_TIME_DAY`           | 1     | Good till current trading day        |
| `ORDER_TIME_SPECIFIED`     | 2     | Good till specified date and time             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Good till specified day              |

**사용법:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# enum 값 접근
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[OrderCheck - 작동 방식](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **실행 안 함:** 이 메서드는 주문을 실행하지 **않으며**, 검증만 합니다.
* **중첩 구조:** 요청은 `MrpcMqlTradeRequest`를 포함하는 `OrderCheckRequest`를 사용합니다.
* **증거금 확인:** 필요 증거금과 주문 후 여유 증거금을 반환합니다.
* **반환 코드:** `returned_code` 필드를 확인하세요 (0 = 성공).
* **모범 사례:** 특히 대량 볼륨의 경우 항상 전송 전에 확인하세요.
* **체결을 보장하지 않음:** 확인에 성공해도 체결이 보장되지는 않습니다. `order_send` 전에 시장 상황(가격, spread, 증거금)이 바뀔 수 있습니다.

---

## 🔗 사용 예제

### 1) 기본 주문 검증

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # 주문 확인 요청 생성
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "주문 확인"

        # 주문 유효성 확인
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = 유효
            print(f"[VALID] 주문을 실행할 수 있습니다!")
            print(f"  필요 증거금: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  이후 여유 증거금: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  이후 잔고: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] 주문을 실행할 수 없습니다!")
            print(f"  코드: {result.mql_trade_check_result.returned_code}")
            print(f"  코멘트: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) 확인 후 전송 패턴

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # 주문 확인 요청 생성
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "확인된 주문"

        # 먼저 주문 확인
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[확인 통과] 주문이 유효함")
            print(f"  증거금: ${check_result.mql_trade_check_result.margin:.2f}")

            # 이제 시장가 주문으로 주문 전송.
            # OrderSendRequest는 평면 구조이고(mql_trade_request 없음) trading_helper에 있음.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="확인된 주문",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 주문 실행됨!")
                print(f"  체결: #{send_result.deal}")
                print(f"  가격: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[확인 실패] 주문을 전송할 수 없음")
            print(f"  사유: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) 여러 볼륨 확인

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("EURUSD BUY의 볼륨 확인 중:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"증거금: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"여유: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) 최대 볼륨 찾기

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # 최대 볼륨을 위한 이진 탐색
        current = 0.01

        while current <= 10.0:  # 최대 10 lots까지 확인
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] 최대 볼륨: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) 증거금 사용률 계산기

> **참고:** 필요 증거금은 거래의 최대 손실이 아닙니다. 이것은 리스크가 아니라 **증거금 사용률**을 측정합니다. 실제 리스크(SL까지의 손실)로는 `order_calc_profit`을 사용하세요.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # 현재 잔고 가져오기
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # 주문 확인
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[증거금 사용률]")
            print(f"  볼륨: {volume:.2f} lots")
            print(f"  현재 잔고: ${current_balance:,.2f}")
            print(f"  필요 증거금: ${margin_required:,.2f}")
            print(f"  증거금 사용률: 잔고 대비 {margin_use_percent:.2f}%")
            print(f"  이후 여유 증거금: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) 자동 거래 전 주문 검증

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """실행 전 주문 검증"""

        # 주문 확인
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # 여유 증거금 임계값 확인 (예: 최소 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': '여유 증거금 부족 (< 30%)'
            }

        # 주문 실행. OrderSendRequest는 평면 구조이고(mql_trade_request 없음)
        # trading_helper에 있음; 검증된 필드를 매핑함 (TF와 TMT5 주문
        # 유형은 동일한 숫자 값을 공유하므로 order_type -> operation은 안전함).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # 거래 요청 생성
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] 체결: #{result['deal']}, 가격: {result['price']}")
        else:
            print(f"[FAILED] 단계: {result['stage']}, 오류: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 함께 보기

* [OrderSend](./order_send.md) - 검증 후 주문 전송
* [OrderCalcMargin](./order_calc_margin.md) - 증거금만 계산
* [OrderCalcProfit](./order_calc_profit.md) - 잠재 수익/손실 계산
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 계좌 잔고/증거금 가져오기
