# 증거금 유지율 가져오기 (`get_margin_level`)

> **Sugar 메서드:** 증거금 유지율 백분율(Equity/Margin × 100)을 한 줄로 반환합니다.

**API 정보:**

* **메서드:** `sugar.get_margin_level()`
* **반환:** 증거금 유지율 (`float`, 백분율)
* **계층:** HIGH (MT5Sugar)

---

## 메서드 시그니처

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ 입력 / 출력

| 입력 | 유형 | 설명 |
|-------|------|-------------|
| *없음* | - | 필요한 파라미터 없음 |

| 출력 | 유형 | 설명 |
|--------|------|-------------|
| `margin_level` | `float` | 증거금 유지율 백분율 |

---

## 🏛️ 핵심 사항

* **무엇인가:** equity와 사용 증거금의 비율을 백분율로 나타낸 값입니다.
* **왜 필요한가:** 계좌 상태를 모니터링하고 마진 콜을 방지합니다.
* **공식:** 증거금 유지율 = (Equity / 사용 증거금) × 100

---

## ⚡ 내부 동작

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**일어나는 일:**

1. **Sugar 계층:** ACCOUNT_MARGIN_LEVEL 상수로 service를 호출합니다
2. **Service 계층:** 증거금 유지율 프로퍼티를 요청합니다
3. **Account 계층:** 터미널에 gRPC 호출
4. **결과:** MT5가 미리 계산한 증거금 유지율

**관련 파일:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## 사용 시점

**리스크 모니터링** - 계좌 안전성을 지속적으로 확인

**스톱아웃 방지** - 강제 포지션 청산 방지

**포지션 관리** - 포지션을 청산하거나 줄일 시점 결정

**거래 한도** - 최소 증거금 유지율 임계값 설정

**자동화 시스템** - 유지율에 따라 알림이나 동작 트리거

---

## 🔗 사용 예제

### 1) 기본 증거금 유지율 확인

```python
margin_level = await sugar.get_margin_level()
print(f"증거금 유지율: {margin_level:.2f}%")

if margin_level < 200:
    print("경고: 증거금 유지율 낮음")
# 출력: 증거금 유지율: 450.00%
```

---

### 2) 리스크 기반 포지션 관리

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("위급: 스톱아웃 임박!")
    # 손실 중인 포지션 청산
    await sugar.close_all_positions()
elif margin_level < 200:
    print("경고: 노출 축소")
    # 포지션의 50% 청산
elif margin_level > 500:
    print("거래해도 안전함")
```

---

### 3) 완전한 증거금 대시보드

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("증거금 상태 대시보드")
print("=" * 40)
print(f"Equity:        ${equity:>10,.2f}")
print(f"사용 증거금:   ${margin:>10,.2f}")
print(f"여유 증거금:   ${free_margin:>10,.2f}")
print(f"증거금 유지율:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "WARNING"
else:
    status = "HEALTHY"

print(f"상태: {status}")
```

---

## 관련 메서드

**증거금 분석 메서드:**

* `get_equity()` - 전체 계좌 가치
* `get_margin()` - 사용 증거금
* `get_free_margin()` - 사용 가능한 증거금
* `get_balance()` - 계좌 잔고
* `get_account_info()` - 모든 계좌 데이터를 한 번에

**증거금 유지율 이해하기:**
```python
# 수동 계산
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# 또는 MT5에서 직접 가져오기
margin_level = await sugar.get_margin_level()

# 둘은 일치해야 합니다
```

---

## 흔한 실수

### 1) 증거금 유지율 임계값을 이해하지 못함

```python
# 잘못됨 - 브로커 한도를 모름
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("포지션을 청산해야 함")  # 너무 늦음!

# 올바름 - 일찍 대응
if margin_level < 200:
    print("지금 노출을 축소하세요")
elif margin_level < 100:
    print("위급: 즉시 포지션 청산")
```

### 2) 증거금 0 경우를 무시

```python
# 잘못됨 - 포지션이 없을 때 0으로 나누기
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # margin = 0이면 오류!

# 올바름 - get_margin_level() 사용 또는 먼저 확인
margin_level = await sugar.get_margin_level()
# 또는 확인 후 수동 계산:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## 유용한 팁

1. **브로커 임계값** - 일반적인 스톱아웃 수준: 20~50%, 마진 콜: 80~100%

2. **지속적으로 모니터링** - 실거래에서는 몇 분마다 확인하세요

3. **알림 설정** - 200%, 150%, 100%에서 경고를 트리거하세요

4. **일찍 대응** - 마진 콜을 기다리지 말고 200%에서 포지션을 줄이세요

5. **0 = 포지션 없음** - 미결제 포지션이 없으면 증거금 유지율은 0입니다

---

## 📚 함께 보기

- [get_margin](get_margin.md) - 사용 증거금 가져오기
- [get_free_margin](get_free_margin.md) - 거래에 사용 가능한 증거금 가져오기
- [get_equity](get_equity.md) - equity 가져오기 (잔고 + 미실현 P&L)
