# MT5Account - 거래 작업 - 개요

> 거래를 실행, 수정, 관리합니다: 주문 전송, 포지션 청산, 요청 검증, 증거금 계산.

## 📁 여기에 들어 있는 것

### 주문 실행

* **[order_send](./order_send.md)** - 시장가 또는 대기 주문을 전송합니다.
* **[order_close](./order_close.md)** - 포지션을 청산하거나 대기 주문을 삭제합니다.
* **[order_modify](./order_modify.md)** - SL/TP, 가격, 만료를 수정합니다.

### 주문 검증 및 계산

* **[order_check](./order_check.md)** - 실행 전에 주문을 검증합니다.
* **[order_calc_margin](./order_calc_margin.md)** - 필요 증거금을 계산합니다.
* **[order_calc_profit](./order_calc_profit.md)** - 잠재 수익/손실을 계산합니다.

---

## 📚 단계별 튜토리얼

**참고:** 모든 거래 작업은 async 메서드입니다. 자세한 예제는 각 메서드 페이지를 확인하세요.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - 주문 실행 예제
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - 포지션 청산 패턴
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP 수정 예제
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - 주문 검증 패턴
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - 증거금 계산 예제
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - 수익/손실 계산 예제

---

## 🧭 쉬운 설명

* **order_send** -> **포지션을 열거나** 대기 주문을 배치합니다 (BUY, SELL, LIMIT, STOP).
* **order_close** -> **포지션을 완전히 또는 부분적으로 청산**하거나 대기 주문을 삭제합니다.
* **order_modify** -> **SL/TP를 변경**하거나 대기 주문 파라미터를 수정합니다.
* **order_check** -> 전송 전에 **주문을 검증**합니다 (증거금, 파라미터 확인).
* **order_calc_margin** -> 계획한 거래에 필요한 **증거금을 계산**합니다.
* **order_calc_profit** -> 계획한 거래의 **수익/손실을 계산**합니다 (리스크/보상 분석).

> 경험칙: **열기** -> `order_send`; **청산** -> `order_close`; **조정** -> `order_modify`; **검증** -> `order_check`; **증거금 계획** -> `order_calc_margin`; **수익 계획** -> `order_calc_profit`.

---

## 빠른 선택

| 필요한 것...                                     | 사용                | 반환                       | 주요 입력                            |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| 시장가 포지션 열기 (BUY/SELL)                    | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 대기 주문 배치 (LIMIT/STOP)                      | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 포지션 완전 청산                                 | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| 포지션 부분 청산                                 | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| 대기 주문 삭제                                   | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Stop Loss 또는 Take Profit 추가/수정             | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| 대기 주문 가격 변경                              | `order_modify`      | OrderModifyData            | ticket, price                       |
| 전송 전 주문 검증                                | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (OrderCheckRequest 내)                    |
| 계획한 거래의 증거금 계산                        | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| 계획한 거래의 수익/손실 계산                     | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> 참고: 모든 메서드는 `request` 객체를 받습니다. 마지막 열의 값은 느슨한 메서드 인수가 아니라 **그 request 안의 필드**입니다.

---

## ℹ️ 상호 참조 및 주의 사항

* **반환 코드:** 성공 여부는 항상 `returned_code == 10009`(order_send/close), 검증 메서드의 경우 `== 0`을 확인하세요.
* **async 메서드:** 모든 거래 작업은 async입니다 - `await`를 사용하세요.
* **자동 재연결:** 모든 메서드는 `execute_with_reconnect`를 통한 재연결 기능을 내장하고 있습니다.
* **Volume = 0:** `order_close`에서 volume=0은 포지션 전체 청산을 의미합니다.
* **Tickets:** `order_send`는 `deal`(deal ID)과 `order`(주문 ticket)를 반환합니다. **둘 다 자동으로 포지션 ticket이 되지는 않습니다**. 포지션을 수정하거나 청산하려면 `opened_orders().position_infos`에서 해당 `ticket`을 가져오세요.
* **Slippage:** 시장가 주문에 적절한 slippage를 설정하세요 (예: 20 points).
* **SL/TP = 0:** `order_modify`에서 SL 또는 TP를 제거하려면 0을 사용하세요.
* **전송 전 확인:** 대량 주문의 경우 항상 `order_send` 전에 `order_check`를 사용하세요.
* **증거금 계산:** `order_check`는 증거금을 포함하고, `order_calc_margin`은 증거금만 계산합니다.
* **수익 계산:** `order_calc_profit`은 리스크/보상 분석을 위한 잠재 수익/손실을 계산합니다.
* **Freeze level:** 시장 가격에 너무 가까운 주문은 수정할 수 없습니다 (브로커 설정).
* **최소 거리:** 브로커는 SL/TP에 대해 현재 가격으로부터 최소 거리를 적용합니다.

---

## 🟢 최소 스니펫

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 시장가 BUY 주문 전송
async def market_buy():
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 체결: #{result.deal}, 가격: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# 포지션 청산
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # 전체 청산
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 포지션 청산됨")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Stop Loss 수정
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0은 TP를 제거함; 유지하려면 현재 값을 전달
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL이 {new_sl}(으)로 수정됨")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# 전송 전 주문 확인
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 거래 요청 생성
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # 먼저 확인
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] 증거금: ${check_result.mql_trade_check_result.margin:.2f}")

            # 주문 전송
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 체결: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# 증거금 계산
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"필요 증거금: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# 완전한 거래 워크플로
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. 증거금 계산
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] 증거금: ${margin_result.margin:.2f}")

        # 2. 주문 확인
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] 확인 실패: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] 주문 유효, 이후 여유 증거금: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. 주문 전송
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] 전송 실패: {send_result.returned_code_description}")
            return

        print(f"[3] 주문 전송됨! 체결: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. SL/TP 추가를 위해 수정
        await asyncio.sleep(1)  # 잠시 대기


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP 추가됨: SL={sl:.5f}, TP={tp:.5f}")

        # 5. 나중에... 포지션 청산
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] 포지션 청산됨")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# 일괄 작업
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # 여러 포지션 열기

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} 포지션"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # 대기...
        await asyncio.sleep(10)

        # 모든 포지션 청산
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 함께 보기

* **포지션:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 현재 포지션 가져오기
* **히스토리:** [order_history](../3.%20Positions_Orders/order_history.md) - 주문 히스토리 가져오기
* **계좌:** [account_summary](../1.%20Account_Information/account_summary.md) - 계좌 상태 가져오기
* **가격:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 현재 가격 가져오기
