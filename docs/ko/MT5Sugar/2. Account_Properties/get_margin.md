# 사용 증거금 가져오기 (`get_margin`)

> **Sugar 메서드:** 현재 사용 중인 증거금(묶인 자금)을 한 줄로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_margin()`
* **반환:** 사용 증거금 (`float`)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_margin(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `margin` | `float` | 현재 사용 중인 증거금 |

---

## 🏛️ 핵심 사항

* **무엇인가:** 모든 미결제 포지션에 묶인 증거금의 합계입니다.
* **왜 필요한가:** 새 거래를 열기 전에 사용 가능한 증거금 확인, 증거금 유지율 계산.
* **공식:** 현재 미결제 포지션을 유지하는 데 필요한 총 증거금입니다.

---

## ⚡ 내부 동작

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** ACCOUNT_MARGIN 상수로 service를 호출합니다
2. **Service 계층:** 증거금에 대한 property_id로 account를 호출합니다
3. **Account 계층:** 특정 property enum으로 gRPC 호출
4. **결과:** float로 반환되는 사용 증거금

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 사용 시점

**거래 전** - 새 포지션에 필요한 여유 증거금이 있는지 확인

**리스크 관리** - 계좌 규모 대비 증거금 사용량 모니터링

**증거금 유지율 계산** - (Equity / Margin) * 100 계산

**포지션 크기 산정** - 증거금 한도를 초과하지 않도록 보장

**다중 포지션** - 총 증거금 약정 추적

---

## 🔗 사용 예제

### 1) 기본 사용법

```python
margin = await sugar.get_margin()
print(f"사용 증거금: ${margin:.2f}")
# 출력: 사용 증거금: $500.00
```

---

### 2) 거래 전 사용 가능한 증거금 확인

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"사용 증거금:   ${margin:.2f}")
print(f"여유 증거금:   ${free_margin:.2f}")

if free_margin < 100:
    print("거래에 필요한 여유 증거금 부족")
```

---

### 3) 증거금 유지율 계산

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"증거금 유지율: {margin_level:.2f}%")

    if margin_level < 200:
        print("경고: 증거금 유지율 낮음")
    elif margin_level < 100:
        print("위험: 스톱아웃 위험!")
else:
    print("미결제 포지션 없음")
```

---

## 관련 메서드

**증거금 관련 메서드:**

* `get_free_margin()` - 거래에 사용 가능한 증거금
* `get_margin_level()` - 증거금 유지율 백분율
* `get_equity()` - 현재 계좌 가치
* `calculate_required_margin()` - 계획된 거래의 증거금 계산
* `get_account_info()` - 증거금을 포함한 모든 계좌 데이터

**증거금 계산:**

```python
# 수동 계산
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# 또는 전용 메서드 사용
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## 흔한 실수

### 1) 증거금과 잔고 혼동

```python
# 잘못됨 - 증거금은 잔고가 아님
margin = await sugar.get_margin()
print(f"보유액 ${margin:.2f}")  # 이것은 묶인 자금이지 사용 가능한 것이 아닙니다!

# 올바름 - 잔고나 equity 사용
balance = await sugar.get_balance()
print(f"잔고: ${balance:.2f}")
```

### 2) 거래 전에 증거금을 확인하지 않음

```python
# 잘못됨 - 증거금 확인 없이 거래 열기
ticket = await sugar.buy_market("EURUSD", 1.0)  # 실패할 수 있음!

# 올바름 - 먼저 여유 증거금 확인
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("증거금 부족")
```

---

## 유용한 팁

1. **증거금 0 = 포지션 없음** - 미결제 포지션이 없으면 증거금은 0입니다

2. **레버리지가 낮으면 증거금 증가** - 낮은 레버리지 = 더 많은 증거금 필요

3. **증거금 유지율 주시** - 안전을 위해 증거금 유지율을 200% 이상으로 유지하세요

4. **get_free_margin() 사용** - equity - margin 계산보다 간단합니다

5. **거래 전 계산** - 거래를 계획하려면 `calculate_required_margin()`을 사용하세요

---

## 📚 함께 보기

- [get_free_margin](get_free_margin.md) - 거래에 사용 가능한 증거금 가져오기
- [get_margin_level](get_margin_level.md) - 증거금 유지율 백분율 가져오기
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - 거래에 필요한 증거금 계산
