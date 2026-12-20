# 완전한 가격 정보 가져오기 (`get_price_info`)

> **Sugar 메서드:** 완전한 가격 데이터(BID, ASK, Spread, 타임스탬프)를 한 번의 호출로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **반환:** bid, ask, spread, time, symbol을 가진 `PriceInfo` dataclass
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 아니요 | `None` | 심볼 이름 (지정하지 않으면 기본값 사용) |

---

## 반환 값

| 필드 | 유형 | 설명 |
|-------|------|-------------|
| `symbol` | `str` | 심볼 이름 |
| `bid` | `float` | 현재 BID 가격 (매도 가격) |
| `ask` | `float` | 현재 ASK 가격 (매수 가격) |
| `spread` | `float` | 현재 Spread (ask - bid) |
| `time` | `datetime` | 가격 타임스탬프 |

---

## 🏛️ 핵심 사항

**하는 일:**

- MT5 터미널에서 완전한 tick 데이터를 가져옵니다
- Spread를 자동으로 계산합니다
- 구조화된 PriceInfo dataclass를 반환합니다
- 지정하지 않으면 기본 심볼을 사용합니다

**주요 동작:**

- 심볼을 지정하지 않고 기본값도 설정되지 않으면 `ValueError`를 발생시킵니다
- 실시간 시장 데이터를 반환합니다
- Spread는 계산됩니다 (터미널의 spread 필드가 아님)

---

## ⚡ 내부 동작

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**호출 체인:**

1. Sugar가 심볼을 검증합니다 (기본값 사용 또는 오류 발생)
2. Service가 Account 계층을 통해 tick을 가져옵니다
3. Account가 터미널에 gRPC 요청을 보냅니다
4. Sugar가 계산된 Spread와 함께 결과를 PriceInfo dataclass로 감쌉니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## 사용 시점

**다음과 같은 경우에 `get_price_info()`를 사용하세요:**

- 타임스탬프가 포함된 완전한 가격 스냅샷이 필요할 때
- 가격 모니터링 시스템을 구축할 때
- 정확한 시간과 함께 가격 데이터를 로깅해야 할 때
- 개별 호출 대신 구조화된 데이터를 원할 때

**사용하지 말아야 할 경우:**

- BID나 ASK만 필요한 경우 (`get_bid()` 또는 `get_ask()` 사용)
- Spread만 필요한 경우 (`get_spread()` 사용)
- 스트리밍 갱신이 필요한 경우 (대신 포지션 수익 스트리밍 사용)

---

## 🔗 예제

### 예제 1: 기본 가격 정보

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 완전한 가격 정보 가져오기
    price = await sugar.get_price_info()

    print(f"심볼: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"시간: {price.time}")

    await sugar.disconnect()

# 출력:
# 심볼: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# 시간: 2026-02-03 14:23:15
```

### 예제 2: 특정 심볼의 가격

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 여러 심볼의 가격 가져오기
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### 예제 3: 가격 로깅 시스템

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 5초마다 가격 로깅
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## 흔한 실수

**실수 1: 기본 심볼이 설정되지 않음**
```python
# 오류: 심볼을 지정하지 않음
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # ValueError 발생
```

**해결책:** 항상 심볼을 지정하거나 기본값을 설정하세요
```python
# 옵션 1: 기본값 설정
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# 옵션 2: 명시적으로 전달
price = await sugar.get_price_info("EURUSD")
```

**실수 2: 오래된 가격 데이터 사용**
```python
# 가격은 스냅샷이며 실시간으로 갱신되지 않습니다
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 60초 전의 오래된 가격을 표시함
```

**해결책:** 사용하기 전에 항상 최신 데이터를 가져오세요
```python
# 필요할 때 새 스냅샷을 가져오기
price = await sugar.get_price_info()
print(price.bid)  # 현재 가격
```

---

## 유용한 팁

**팁 1: 쉬운 접근을 위한 구조화된 데이터**

```python
price = await sugar.get_price_info()

# 모든 필드에 깔끔하게 접근
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**팁 2: 가격 검증에 사용**

```python
price = await sugar.get_price_info()

# Spread가 너무 넓은지 확인
if price.spread > 0.0005:  # EURUSD의 경우 5 pips
    print(f"경고: 넓은 Spread 감지됨 ({price.spread})")
```

**팁 3: 심볼 정보와 결합**

```python
# 가격을 가져와 계좌 통화로 계산
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# 올바른 서식을 위해 심볼의 digits와 함께 가격 사용
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 함께 보기

- [get_bid](get_bid.md) - BID 가격만 가져오기
- [get_ask](get_ask.md) - ASK 가격만 가져오기
- [get_spread](get_spread.md) - Spread만 가져오기
- [wait_for_price](wait_for_price.md) - 타임아웃과 함께 가격 갱신 대기
