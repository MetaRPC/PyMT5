# 심볼 존재 여부 확인

> **Request:** 지정된 이름의 심볼이 트레이딩 플랫폼에 존재하는지 확인합니다.

**API 정보:**

* **저수준 API:** `MT5Account.symbol_exist(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC 서비스:** `mt5_term_api.MarketInfo`
* **Proto 정의:** `SymbolExist` (`mt5-term-api-market-info.proto`에 정의됨)

### RPC

* **서비스:** `mt5_term_api.MarketInfo`
* **메서드:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **저수준 클라이언트(생성됨):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 심볼이 존재하는지, 그리고 표준인지 커스텀인지 확인합니다.
* **왜 필요한가.** 거래하거나 데이터를 조회하기 전에 심볼 이름을 검증합니다.
* **언제 사용하는가.** 거래하거나 심볼 데이터를 구독하기 전에 사용하세요.

---

## 🎯 목적

심볼을 검증할 때 사용합니다:

* 플랫폼에 심볼이 존재하는지 확인
* 표준 심볼과 커스텀 심볼 구분
* 사용자 입력 검증
* 존재하지 않는 심볼 조회 시 오류 방지
* 사전 거래 검증

---

## 📚 튜토리얼

예제와 함께 한 줄씩 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_exist - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**요청 메시지:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**응답 메시지:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 입력

| 파라미터      | 타입                    | 설명                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | 확인할 심볼 이름                                        |
| `deadline`    | `datetime` (optional)   | gRPC 호출의 데드라인(UTC datetime)                      |
| `cancellation_event` | `asyncio.Event` (optional) | 작업을 취소하기 위한 이벤트                      |

---

## ⬆️ 출력 - `SymbolExistData`

| 필드        | 타입   | Python 타입 | 설명                                             |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | 심볼이 존재하면 True                             |
| `is_custom` | `bool` | `bool`      | 심볼이 커스텀(비표준)이면 True                   |

---

## 🧩 참고 및 팁

* **자동 재연결:** 일시적인 gRPC 오류에 대한 보호가 내장되어 있습니다.
* **대소문자 구분:** 심볼 이름은 대소문자를 구분합니다.

---

## 🔗 사용 예제

### 1) 심볼 존재 여부 확인

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "커스텀" if data.is_custom else "표준"
        print(f"[OK] EURUSD 존재({symbol_type})")
    else:
        print("[ERROR] EURUSD가 존재하지 않음")
```

### 2) 거래 전 심볼 검증

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """거래 전에 심볼이 존재하는지 검증합니다"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] 심볼 {symbol}가 존재하지 않음")
        return False

    print(f"[OK] 심볼 {symbol} 검증됨")
    return True

# 사용:
if await validate_symbol(account, "EURUSD"):
    # 거래 넣기
    pass
```

### 3) 여러 심볼 확인

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """어떤 심볼이 존재하는지 확인합니다"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # 결과 출력
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'존재' if exists else '찾을 수 없음'}")

    return results

# 사용:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) 유효한 심볼 필터링

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """존재하지 않는 심볼을 걸러냅니다"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)}개 중 {len(valid_symbols)}개 심볼이 유효함")
    return valid_symbols

# 사용:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) 커스텀 심볼 식별

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """심볼 유형 가져오기(standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# 사용:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD 유형: {symbol_type}")
```

---

## 일반 패턴

### 빠른 존재 확인

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """심볼이 존재하는지 빠르게 확인합니다"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 함께 보기

* [symbols_total](./symbols_total.md) - 전체 심볼 개수 가져오기
* [symbol_name](./symbol_name.md) - 인덱스로 심볼 이름 가져오기
* [symbol_select](./symbol_select.md) - Market Watch에서 심볼 추가/제거
