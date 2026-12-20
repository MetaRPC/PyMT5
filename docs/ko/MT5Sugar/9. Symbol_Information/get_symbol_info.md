# 심볼 정보 조회 (`get_symbol_info`)

> **Sugar 메서드:** 심볼의 완전한 거래 파라미터를 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_symbol_info(symbol)`
* **반환값:** 거래 파라미터를 담은 `SymbolInfo` dataclass
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 입력 파라미터

| 파라미터 | 유형 | 필수 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 예 | - | 거래 심볼 (예: "EURUSD") |

---

## 반환값

다음 필드를 가진 `SymbolInfo` dataclass:

| 필드 | 유형 | 설명 |
|-------|------|-------------|
| `name` | `str` | 심볼 이름 |
| `bid` | `float` | 현재 BID 가격 |
| `ask` | `float` | 현재 ASK 가격 |
| `spread` | `int` | 현재 spread(points) |
| `digits` | `int` | 가격의 소수 자릿수 |
| `point` | `float` | 최소 가격 변동 (EURUSD는 0.00001) |
| `volume_min` | `float` | 최소 볼륨(lots) |
| `volume_max` | `float` | 최대 볼륨(lots) |
| `volume_step` | `float` | 볼륨 단위 (예: 0.01) |
| `contract_size` | `float` | 계약 크기 (표준 forex는 100,000) |

**예외 발생:**

- 심볼을 찾을 수 없으면 `ValueError`

---

## 🏛️ 핵심 사항

**기능:**

- 한 번의 호출로 완전한 심볼 파라미터를 가져옵니다
- 구조화된 SymbolInfo 객체를 반환합니다
- 여러 번의 개별 호출보다 효율적입니다
- 현재 가격과 거래 제약을 포함합니다

**주요 동작:**

- 심볼이 존재하지 않으면 ValueError를 발생시킵니다
- 현재 가격(bid/ask)을 반환합니다
- 검증을 위한 볼륨 제약을 포함합니다
- 증거금/pip 계산을 위한 계약 크기를 포함합니다

---

## ⚡ 내부 동작

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**호출 체인:**

1. Sugar가 심볼 필터로 Service.get_symbol_params_many()를 호출합니다
2. Service가 Account.symbol_params_many()로 전달합니다
3. Account가 터미널로 gRPC 요청을 보냅니다
4. Sugar가 SymbolParams에서 10개의 주요 필드를 추출합니다
5. SymbolInfo dataclass를 반환합니다

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 사용 시점

**다음과 같은 경우에 `get_symbol_info()`를 사용하세요:**

- 여러 심볼 파라미터가 필요할 때
- 거래 전 볼륨을 검증할 때
- pip 값을 계산할 때
- 올바른 digits로 가격을 포매팅할 때
- 거래 제약을 확인할 때

**사용하지 말아야 할 경우:**

- 현재 가격만 필요할 때 (`get_bid()`/`get_ask()` 사용)
- 파라미터 하나만 필요할 때 (전용 메서드 사용)
- 모든 심볼이 필요할 때 (`get_all_symbols()` 사용)

---

## 🔗 예제

### 예제 1: 기본 심볼 정보

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # EURUSD 정보 가져오기
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"볼륨 한도: {info.volume_min} - {info.volume_max}")
    print(f"볼륨 단위: {info.volume_step}")
    print(f"계약 크기: {info.contract_size}")

# 출력:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# 볼륨 한도: 0.01 - 100.0
# 볼륨 단위: 0.01
# 계약 크기: 100000.0
```

### 예제 2: 볼륨 검증

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # 심볼 정보 가져오기
    info = await sugar.get_symbol_info(symbol)

    # 볼륨 검증
    if desired_volume < info.volume_min:
        print(f"볼륨이 너무 작음 (최소: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"볼륨이 너무 큼 (최대: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # 가장 가까운 단위로 반올림
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"볼륨 조정됨: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # 이제 거래해도 안전함
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### 예제 3: Pip 값 계산

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 1 lot의 pip 값 계산
    # forex의 경우: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip 값 (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  계약 크기: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lot의 경우
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: pip당 ${pip_value_mini:.2f}")

# 출력:
# EURUSD Pip 값 (1 lot):
#   Point: 1e-05
#   계약 크기: 100000.0
#   1 pip = $10.00
#   0.1 lot: pip당 $1.00
```

---

## 흔한 실수

**실수 1: ValueError를 처리하지 않음**
```python
# 오류: 심볼이 존재하지 않음
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**해결책:** try-except로 감싸거나 먼저 확인하세요
```python
# 먼저 존재 여부 확인
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**실수 2: 오래된 가격 사용**
```python
# SymbolInfo의 가격은 스냅샷입니다
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid와 info.ask는 이제 60초 전 값입니다!
```

**해결책:** 정보를 새로 가져오거나 get_bid()/get_ask()를 사용하세요
```python
# 현재 가격에는 전용 메서드 사용
current_bid = await sugar.get_bid("EURUSD")

# 또는 심볼 정보 새로 고침
info = await sugar.get_symbol_info("EURUSD")
```

**실수 3: point와 pip을 혼동함**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = 최소 가격 변동 (0.00001)
# Pip = 10 points (0.0001)

# points에서 pips 계산
spread_pips = info.spread / 10  # points를 pips로 변환
```

---

## 프로 팁

**팁 1: 가격을 올바르게 포매팅**
```python
info = await sugar.get_symbol_info("EURUSD")

# 포매팅에 digits 사용
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"가격: {formatted}")  # 1.08432 (소수 5자리)
```

**팁 2: 볼륨 검증 및 조정**
```python
def adjust_volume(desired, info):
    """볼륨을 심볼 제약에 맞게 조정합니다."""
    # 최소/최대로 제한
    volume = max(info.volume_min, min(desired, info.volume_max))

    # 단위로 반올림
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**팁 3: 심볼 정보 캐싱**
```python
# 자주 사용하는 심볼 캐싱
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """캐싱과 함께 심볼 정보를 가져옵니다."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# 캐싱된 정보 사용
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 참고

- [get_all_symbols](get_all_symbols.md) - 사용 가능한 모든 심볼 나열
- [is_symbol_available](is_symbol_available.md) - 심볼 존재 여부 확인
- [get_symbol_digits](get_symbol_digits.md) - 소수 자릿수만 조회
- [get_min_stop_level](get_min_stop_level.md) - 최소 SL/TP 거리 조회
