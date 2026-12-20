# 여유 증거금 가져오기 (`get_free_margin`)

> **Sugar 메서드:** 새 포지션에 사용 가능한 증거금을 한 줄로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_free_margin()`
* **반환:** 여유 증거금 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `free_margin` | `float` | 거래에 사용 가능한 증거금 |

---

## 🏛️ 핵심 사항

* **무엇인가:** Equity에서 사용 증거금을 뺀 값 - 새 포지션을 여는 데 사용 가능한 자금입니다.
* **왜 필요한가:** 거래를 열기 전에 충분한 증거금이 있는지 확인합니다.
* **공식:** 여유 증거금 = Equity - 사용 증거금

---

## ⚡ 내부 동작

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** ACCOUNT_MARGIN_FREE 상수로 service를 호출합니다
2. **Service 계층:** account에서 특정 프로퍼티를 요청합니다
3. **Account 계층:** property enum으로 gRPC 호출
4. **결과:** MT5가 계산한 사용 가능한 증거금

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 사용 시점

**거래 전** - 새 포지션을 열기 전에 항상 확인

**포지션 크기 산정** - 최대 안전 볼륨 계산

**리스크 관리** - 충분한 증거금 여유 확보

**다중 주문** - 계획된 거래에 대한 증거금 확인

**실패 방지** - "자금 부족" 오류 방지

---

## 🔗 사용 예제

### 1) 포지션을 열기 전 확인

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("거래에 필요한 증거금 부족")
    return

# 진행해도 안전함
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) 최대 포지션 크기 계산

```python
free_margin = await sugar.get_free_margin()
# 1 lot에 약 1000의 증거금이 필요하다고 가정
max_lots = free_margin / 1000

print(f"여유 증거금:  ${free_margin:.2f}")
print(f"최대 lot:     {max_lots:.2f}")

# 더 나은 방법: calculate_position_size() 사용
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) 증거금 상태 모니터링

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"사용 증거금:  ${margin:.2f}")
print(f"여유 증거금:  ${free_margin:.2f}")
print(f"증거금 유지율: {margin_level:.0f}%")

if free_margin < 500:
    print("경고: 여유 증거금 낮음!")
```

---

## 관련 메서드

**증거금 관련 메서드:**

* `get_margin()` - 현재 사용 중인 증거금
* `get_equity()` - 전체 계좌 가치
* `get_margin_level()` - 증거금 유지율 백분율
* `calculate_required_margin()` - 계획된 거래의 증거금 계산
* `can_open_position()` - 거래 가능 여부 검증

**증거금 확인 패턴:**
```python
# 수동 확인
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # 거래해도 안전함
    pass

# 또는 헬퍼 사용
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## 흔한 실수

### 1) 거래 전에 증거금을 확인하지 않음

```python
# 잘못됨 - 증거금 확인 없이 거래
ticket = await sugar.buy_market("EURUSD", 1.0)  # 실패할 수 있음!

# 올바름 - 먼저 여유 증거금 확인
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # 대략적인 추정
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) 오래된 증거금 값 사용

```python
# 잘못됨 - 한 번 확인하고 재사용
free_margin = await sugar.get_free_margin()
# ... 이후 ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # 증거금이 바뀌었을 수 있음!

# 올바름 - 각 거래 전에 확인
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## 유용한 팁

1. **항상 확인** - 여유 증거금을 확인하지 않고 거래하지 마세요

2. **calculate_required_margin() 사용** - 대략적인 추정보다 정확합니다

3. **여유분 유지** - 여유 증거금의 100%를 사용하지 마세요 (20~30% 안전 여유 유지)

4. **증거금 변동** - 여유 증거금은 매 가격 tick마다 갱신됩니다

5. **can_open_position() 사용** - 증거금 확인과 기타 검증을 결합합니다

---

## 📚 함께 보기

- [get_margin](get_margin.md) - 사용 증거금 가져오기
- [get_margin_level](get_margin_level.md) - 증거금 유지율 백분율 가져오기
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 거래에 필요한 증거금 계산
