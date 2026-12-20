# Market Watch에서 심볼 추가 또는 제거

> **Request:** 거래 및 데이터 구독에 사용할 수 있도록 Market Watch 창에서 심볼을 추가하거나 제거합니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_select(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolSelect` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** Market Watch 창에서 심볼을 추가하거나 제거합니다(심볼을 거래 및 구독에 사용 가능/불가능하게 만듦).
* **왜 필요한가.** 거래하거나 심볼 데이터를 구독하기 전에 필요합니다 - MT5는 Market Watch에 있는 심볼에 대해서만 작업을 허용합니다.
* **언제 사용하는가.** 심볼에 대한 모든 거래 작업이나 데이터 구독 전에; 사용하지 않는 심볼을 정리할 때.

---

## 🎯 목적

Market Watch를 관리할 때 사용합니다:

* 거래 전 Market Watch에 심볼 추가
* 호가 구독을 위해 심볼 활성화
* 오버헤드를 줄이기 위해 사용하지 않는 심볼 제거
* 프로그래밍 방식으로 트레이딩 환경 준비
* 트레이딩 세션 후 Market Watch 정리
* 작업을 위한 심볼 가용성 확인

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_select - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**요청 메시지:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**응답 메시지:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 입력

| 파라미터      | 타입                    | 설명                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | 심볼 이름(예: "EURUSD", "BTCUSD")                       |
| `select`      | `bool` (required)       | `True` = Market Watch에 추가, `False` = 제거            |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                      |

---

## ⬆️ 출력

| 필드      | 타입   | Python 타입 | 설명                                                     |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | 작업이 성공하면 `True`, 실패하면 `False`                 |

**반환 값:** 메서드는 성공 status를 포함하는 `SymbolSelectData` 객체를 반환합니다.

---

## 🧱 관련 enum

이 메서드는 enum을 사용하지 않습니다.

---

## 🧩 참고 및 팁

* **거래 전 필요:** 심볼을 거래하거나 그 데이터를 구독하려면 심볼이 반드시 Market Watch에 있어야 합니다.
* **멱등 작업:** 이미 선택된 심볼을 추가하거나 이미 제거된 심볼을 제거해도 성공을 반환합니다.
* **존재하지 않는 심볼:** 존재하지 않는 심볼을 선택하면 `success=False`를 반환합니다.
* **Market Watch 관리:** MT5에서 어떤 심볼이 표시될지 프로그래밍 방식으로 관리할 때 사용하세요.
* **성능:** Market Watch에서 사용하지 않는 심볼을 제거하면 성능이 향상되고 네트워크 트래픽이 줄어듭니다.
* **심볼 그룹:** 일부 브로커는 심볼을 그룹으로 구성합니다 - 접미사를 포함해 심볼 이름이 정확한지 확인하세요.
* **대소문자 구분:** 심볼 이름은 대소문자를 구분합니다(보통 대문자).
* **성공 표시기:** 작업이 성공적으로 완료되었는지 확인하려면 항상 `data.success`를 확인하세요.

---

## 🔗 사용 예제

### 1) Market Watch에 심볼 추가(권장)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """거래 전 Market Watch에 심볼을 추가합니다"""

    # 심볼 추가
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol}이(가) Market Watch에 추가됨")
        return True
    else:
        print(f"{symbol}을(를) Market Watch에 추가 실패")
        return False

# 사용
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Market Watch에서 심볼 제거

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """정리를 위해 Market Watch에서 심볼을 제거합니다"""

    # 심볼 제거
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol}이(가) Market Watch에서 제거됨")
        return True
    else:
        print(f"{symbol} 제거 실패")
        return False

# 사용
await remove_from_market_watch(account, "GBPJPY")
```

### 3) 오류 처리와 함께 여러 심볼 추가

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Market Watch에 여러 심볼을 추가합니다"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\n추가됨: {len(results['added'])}, 실패: {len(results['failed'])}")
    return results

# 사용
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) 트레이딩 환경 설정

```python
async def setup_trading_symbols(account: MT5Account):
    """트레이딩 세션 전에 심볼을 설정합니다"""

    # 필요한 심볼 정의
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("트레이딩 환경 설정 중...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} 준비됨")
        else:
            print(f"  {symbol} 실패 - 심볼 이름 확인")
            return False

    print("모든 심볼이 거래 준비 완료!")
    return True

# 사용
if await setup_trading_symbols(account):
    print("트레이딩 전략 시작 중...")
```

### 5) 사용하지 않는 심볼 정리

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """지정된 심볼을 제외한 모든 심볼을 제거합니다"""

    # 현재 Market Watch에 있는 모든 심볼 가져오기

    # 전체 심볼 가져오기
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # 먼저 모든 이름 수집: 심볼이 제거되면 인덱스가 바뀌므로,
    # 인덱스로 목록을 순회하면서 제거하지 마세요.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # 그런 다음 별도의 루프에서 keep 목록에 없는 것을 제거
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"제거됨: {symbol}")

    print(f"\nMarket Watch에서 {len(removed)}개 심볼 제거됨")
    return removed

# 사용
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) 타임아웃과 함께 심볼 선택 확인

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """타임아웃과 함께 심볼을 선택합니다"""

    # 데드라인 계산
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "에 추가됨" if select else "에서 제거됨"
        verb = "추가" if select else "제거"
        if data.success:
            print(f"{symbol} Market Watch{action}")
        else:
            print(f"{symbol} {verb} 실패")

        return data.success

    except Exception as e:
        print(f"{symbol} 선택 중 타임아웃 또는 오류: {e}")
        return False

# 사용
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) 전략용 심볼 준비

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    트레이딩 전략을 위해 Market Watch를 준비합니다

    인자:
        strategy_symbols: {symbol: should_select} 딕셔너리
    """

    print("전략을 위해 Market Watch 구성 중...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "추가" if should_select else "제거"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "에" if should_select else "에서"
        print(f"{status} {symbol} Market Watch{action_word} {action}")

    print(f"\n결과: {success_count}개 성공, {fail_count}개 실패")

    if fail_count > 0:
        print("경고: 일부 심볼 실패 - 심볼 이름을 확인하세요")
        return False

    return True

# 사용
strategy_config = {
    "EURUSD": True,   # 추가
    "GBPUSD": True,   # 추가
    "USDJPY": True,   # 추가
    "XAUUSD": False,  # 제거
    "BTCUSD": False   # 제거
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch가 성공적으로 구성됨!")
```

---

## 📚 함께 보기

* [symbol_exist](./symbol_exist.md) - 서버에 심볼이 존재하는지 확인
* [symbol_name](./symbol_name.md) - 인덱스로 심볼 이름 가져오기
* [symbols_total](./symbols_total.md) - 전체 심볼 개수 가져오기
* [symbol_info_tick](./symbol_info_tick.md) - 심볼 tick 데이터 가져오기(먼저 심볼이 선택되어 있어야 함)
