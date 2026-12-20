# 시장 심도 (DOM) 구독

> **요청:** 심볼의 Depth of Market (호가창) 업데이트를 구독합니다.

**API 정보:**

* **Python API:** `MT5Account.market_book_add(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `MarketBookAdd` (`mt5-term-api-market-info.proto`에 정의됨)
* **이 메서드의 enum:** 0개 (단순 boolean 결과)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **저수준 클라이언트 (생성됨):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        심볼의 Depth of Market (DOM)을 열고 업데이트를 구독합니다.

        Returns:
            MarketBookAddData: 구독 결과.
        """
```

**요청 메시지:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 입력

| 파라미터             | 유형                           | 설명                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | 심볼 이름 (예: "EURUSD")                      |
| `deadline`           | `Optional[datetime]`           | 작업의 기한 (선택)                            |
| `cancellation_event` | `Optional[asyncio.Event]`      | 요청을 취소하기 위한 이벤트 (선택)            |

---

## ⬆️ 출력

`MarketBookAddData` 객체를 반환합니다.

**MarketBookAddData 필드:**

| 필드                   | 유형   | 설명                                 |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | 구독에 성공하면 True                 |

---

## 💬 핵심만

* **무엇인가.** 심볼의 Level 2 시장 데이터(호가창)를 구독합니다.
* **왜 필요한가.** DOM 데이터를 조회하기 위해 `market_book_get`을 호출하기 전에 필요합니다.
* **일회성 구독.** 심볼당 한 번 호출한 다음, `market_book_get`으로 데이터를 가져오세요.

---

## 🎯 목적

다음 용도로 사용합니다:

* 시장 심도 (DOM) 업데이트 구독
* 심볼의 Level 2 데이터 접근 활성화
* 호가창 분석 준비
* bid/ask 유동성 레벨 모니터링
* 시장 미시구조 분석

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세한 설명을 보려면 다음을 참조하세요:
**[market_book_add - 작동 방식](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 참고 및 팁

* **자동 재연결:** 모든 `MT5Account` 메서드는 `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 보호 기능을 내장하고 있습니다.
* **구독 필요:** `market_book_get` 전에 반드시 이것을 호출해야 합니다.
* **심볼 선택 필요:** 구독하기 전에 심볼이 Market Watch에 있는지 확인하세요.
* **브로커 지원:** 모든 브로커가 DOM 데이터를 제공하지는 않습니다.
* **리소스 정리:** 완료되면 구독을 해제하기 위해 `market_book_release`를 호출하세요.
* **단일 구독:** 심볼당 한 번만 구독하면 됩니다.
* **성공 확인:** 항상 `opened_successfully == True`를 확인하세요.

---

## 🔗 사용 예제

### 1) EURUSD의 DOM 구독

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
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
        # DOM 구독
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD DOM 구독됨")
        else:
            print(f"[FAILED] DOM을 구독할 수 없음")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) 구독 후 확인

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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
        symbol = "EURUSD"

        # 먼저, 심볼이 Market Watch에 선택되어 있는지 확인
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] 심볼 {symbol}이(가) Market Watch에 선택됨")

        # 이제 DOM 구독
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] {symbol} DOM 구독 성공")

            # DOM 데이터를 가져와 확인
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM에 {len(dom_data.mql_book_infos)}개 레벨이 있습니다")
        else:
            print(f"[2] DOM 구독 실패")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) 여러 심볼 구독

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM 구독됨")
            else:
                print(f"[FAIL] {symbol} - 구독할 수 없음")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) 오류 처리와 함께 구독

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # DOM 구독
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] {symbol} DOM 구독됨")
            return True
        else:
            print(f"[WARNING] 구독이 false를 반환함")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API 오류] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] 예기치 않은 오류: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) 브로커 DOM 지원 확인

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("심볼의 DOM 지원 확인 중:\n")
        print(f"{'심볼':<10} {'DOM 지원':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM 데이터 가져오기 시도
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'지원됨 ('+str(len(dom_data.mql_book_infos))+' 레벨)':<15}")
                    else:
                        print(f"{symbol:<10} {'데이터 없음':<15}")

                    # 정리
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'미지원':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'오류':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) 구독 후 DOM 모니터링

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """구독한 뒤 지정한 기간 동안 DOM 모니터링"""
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
        # DOM 구독
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM을 구독할 수 없음")
            return

        print(f"[SUBSCRIBED] {duration}초간 {symbol} DOM 모니터링\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # 현재 DOM 상태 가져오기
            dom_data = await account.market_book_get(symbol)

            # 화면 지우기
            print("\033[2J\033[H")

            print(f"=== {symbol} 시장 심도 ===")
            print(f"전체 레벨: {len(dom_data.mql_book_infos)}\n")

            print(f"{'유형':<10} {'가격':<15} {'볼륨':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # 처음 10개 레벨 표시
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # 매초 업데이트

        # 완료되면 구독 해제
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM 모니터링 중지됨")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 함께 보기

* [MarketBookGet](./market_book_get.md) - 현재 DOM 데이터 가져오기
* [MarketBookRelease](./market_book_release.md) - DOM 구독 해제
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - 심볼을 Market Watch에 추가
