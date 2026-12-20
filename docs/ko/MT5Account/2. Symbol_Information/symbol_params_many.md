# 심볼 파라미터 전체 가져오기

> **Request:** 심볼의 모든 파라미터를 한 번에 조회합니다(여러 속성을 효율적으로 가져올 때 권장).

**API 정보:**

* **Low-level API:** `MT5Account.symbol_params_many(...)` (`package/MetaRpcMT5/mt5_account.py`에 정의됨)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **Proto 정의:** `SymbolParamsMany` (`mt5-term-api-account-helper.proto`에 정의됨)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `SymbolParamsMany(SymbolParamsManyRequest) -> SymbolParamsManyReply`
* **Low-level 클라이언트 (생성됨):** `AccountHelperStub.SymbolParamsMany(request, metadata, timeout)`

## 💬 핵심만

* **무엇인가.** 한 번의 호출로 포괄적인 심볼 파라미터(100개 이상의 필드: 가격, spread, 증거금, swap, volume)를 가져옵니다.
* **왜 필요한가.** 여러 심볼 속성을 가져오는 가장 효율적인 메서드입니다 - 수십 번의 `symbol_info_*` 호출 대신 단일 호출로 해결합니다.
* **언제 사용하는가.** 완전한 심볼 정보를 가져올 때 사용합니다. `symbol_info_*`는 개별 특정 속성 하나만 필요할 때만 사용하세요.

---

## 🎯 목적

심볼 데이터를 효율적으로 조회하는 데 사용합니다:

* 모든 심볼 파라미터를 단일 효율 호출로 가져오기
* 특정 심볼 하나 또는 모든 심볼의 데이터 조회
* 포괄적인 심볼 비교 테이블 구축
* 거래 비용과 증거금을 효율적으로 계산
* 다양한 기준으로 심볼 필터링 및 정렬
* 대규모 심볼 목록 페이지네이션
* 동일 심볼에 대한 다중 RPC 호출 회피

---

## 📚 튜토리얼

예제와 함께 한 줄 한 줄 자세히 설명한 내용은 다음을 참조하세요:
**-> [symbol_params_many - 작동 방식](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 메서드 시그니처

```python
async def symbol_params_many(
    self,
    request: account_helper_pb2.SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.SymbolParamsManyData
```

**요청 메시지:**

```protobuf
message SymbolParamsManyRequest {
  optional string symbol_name = 1;
  optional AH_SYMBOL_PARAMS_MANY_SORT_TYPE sort_type = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**응답 메시지:**

```protobuf
message SymbolParamsManyReply {
  oneof response {
    SymbolParamsManyData data = 1;
    Error error = 2;
  }
}

message SymbolParamsManyData {
  repeated SymbolParameters symbol_infos = 1;
  int32 symbols_total = 2;
  optional int32 page_number = 3;
  optional int32 items_per_page = 4;
}
```

**SymbolParameters 구조:**

`SymbolParameters` 메시지는 카테고리별로 그룹화된 **116개 필드**를 포함합니다:

**1. 가격 데이터 (9개 필드)**

- `bid`, `ask`, `last` - 현재 가격
- `bid_high`, `bid_low` - bid 가격 범위
- `ask_high`, `ask_low` - ask 가격 범위
- `last_high`, `last_low` - last 가격 범위

**2. volume 데이터 (10개 필드)**

- `volume`, `volume_high`, `volume_low` - lots 단위 volume
- `volume_real`, `volume_high_real`, `volume_low_real` - 실제 volume
- `volume_min`, `volume_max`, `volume_step`, `volume_limit` - volume 제약 조건

**3. Spread 및 정밀도 (4개 필드)**

- `spread` - points 단위 현재 spread
- `spread_float` - 변동 spread 플래그
- `digits` - 소수 자릿수
- `point` - point 값

**4. 계약 및 거래 파라미터 (10개 필드)**

- `trade_contract_size` - 계약 크기
- `trade_tick_size` - tick 크기
- `trade_tick_value`, `trade_tick_value_profit`, `trade_tick_value_loss` - tick 값

- `trade_accrued_interest` - 미수 이자
- `trade_face_value` - 액면가
- `trade_liquidity_rate` - 유동성 비율
- `trade_stops_level`, `trade_freeze_level` - stop 레벨

**5. 증거금 요건 (4개 필드)**

- `margin_initial`, `margin_maintenance` - 초기 및 유지 증거금
- `margin_hedged` - 헤지 증거금
- `margin_hedged_use_leg` - 헤지 증거금에 leg 사용 여부

**6. swap 데이터 (11개 필드)**

- `swap_long`, `swap_short` - long/short swap
- `swap_sunday`, `swap_monday`, `swap_tuesday`, `swap_wednesday`, `swap_thursday`, `swap_friday`, `swap_saturday` - 요일별 swap
- `swap_mode` - swap 계산 모드
- `swap_rollover_3days` - 3배 swap 요일

**7. 세션 통계 (14개 필드)**

- `session_volume`, `session_turnover`, `session_interest` - 세션 합계
- `session_buy_orders_volume`, `session_sell_orders_volume` - 주문 volume
- `session_open`, `session_close`, `session_aw` - 세션 가격
- `session_price_settlement` - 정산 가격
- `session_price_limit_min`, `session_price_limit_max` - 가격 한도
- `session_deals` - 체결 수
- `session_buy_orders`, `session_sell_orders` - 주문 수

**8. 옵션 데이터 (3개 필드)**

- `option_strike` - 행사 가격
- `option_mode` - 옵션 모드
- `option_right` - 옵션 권리(call/put)

**9. Greeks 및 가격 산정 (8개 필드)**

- `price_theoretical` - 이론 가격
- `price_delta`, `price_theta`, `price_gamma`, `price_vega`, `price_rho`, `price_omega` - Greeks
- `price_sensitivity` - 가격 민감도

**10. 시장 통계 (2개 필드)**

- `price_change` - 가격 변동
- `price_volatility` - 변동성

**11. 타임스탬프 (8개 필드)**

- `time`, `time_msc` - 마지막 업데이트 시간(브로커 서버 시간대)
- `start_time` - 거래 시작 시간
- `expiration_time` - 만료 시간
- `time_utc`, `time_msc_utc` - UTC 기준 마지막 업데이트 시간
- `start_time_utc`, `expiration_time_utc` - UTC 기준 거래 시작 / 만료 시간

**12. 거래 모드 (9개 필드)**

- `trade_calc_mode` - 계산 모드
- `trade_mode` - 거래 모드
- `trade_exe_mode` - 실행 모드
- `expiration_mode` - 주문 만료 모드
- `filling_mode` - 주문 체결 모드
- `order_mode` - 주문 모드
- `order_gtc_mode` - GTC 모드
- `chart_mode` - 차트 모드
- `ticks_book_depth` - book 깊이

**13. 식별자 및 설명 (11개 필드)**

- `name` - 심볼 이름
- `sym_description` - 심볼 설명(참고: 필드 이름은 `description`이 아니라 `sym_description`임)
- `path` - 심볼 경로
- `currency_base`, `currency_profit`, `currency_margin` - 통화
- `isin` - ISIN 코드
- `basis` - 기초 자산
- `category` - 카테고리
- `page` - 페이지
- `formula` - 수식

**14. 분류 (6개 필드)**

- `sector`, `sector_name` - 섹터
- `industry`, `industry_name` - 산업
- `country` - 국가
- `bank` - 은행

**15. 표시 및 상태 (6개 필드)**

- `exist` - 심볼 존재 여부
- `select` - 심볼 선택 여부
- `visible` - 심볼 표시 여부
- `subscription_delay` - 구독 지연
- `background_color` - 배경 색상
- `custom` - 사용자 정의 데이터

**16. 거래소 (1개 필드)**

- `exchange` - 거래소 이름

**총계: 116개 필드**로, 단일 효율 호출로 포괄적인 심볼 정보를 제공합니다.

---

## 🔽 입력

| 파라미터     | 타입                                              | 설명                                                     |
| ------------- | ------------------------------------------------- | --------------------------------------------------------------- |
| `request`     | `SymbolParamsManyRequest` (required)              | 필터/페이지네이션 파라미터가 포함된 요청 객체                |
| `deadline`    | `datetime` (optional)                             | gRPC 호출의 데드라인 (UTC datetime)                       |
| `cancellation_event` | `asyncio.Event` (optional)                 | 작업을 취소하는 이벤트                                   |

### 요청 필드:

| 필드           | 타입                                | 설명                                      |
| --------------- | ----------------------------------- | ------------------------------------------------ |
| `symbol_name`   | `string` (optional)                 | 심볼 이름으로 필터링(생략하거나 비우면 = 전체 심볼) |
| `sort_type`     | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (optional) | 결과 정렬 순서                  |
| `page_number`   | `int32` (optional)                  | 페이지네이션 페이지 번호(0부터 시작, 기본값 0)  |
| `items_per_page`| `int32` (optional)                  | 페이지당 항목 수(0이거나 생략 = 전체 항목)           |

---

## ⬆️ 출력

| 필드          | 타입                        | Python 타입              | 설명                              |
| -------------- | --------------------------- | ------------------------ | ---------------------------------------- |
| `symbol_infos` | `repeated SymbolParameters` | `list[SymbolParameters]` | 심볼 파라미터 객체 목록         |
| `symbols_total`| `int32`                     | `int`                    | 전체 심볼 수                  |
| `page_number`  | `int32` (optional)          | `int`                    | 현재 페이지 번호                      |
| `items_per_page`| `int32` (optional)         | `int`                    | 페이지당 항목 수                           |

**반환값:** 이 메서드는 심볼 파라미터 목록과 페이지네이션 정보를 포함한 `SymbolParamsManyData` 객체를 반환합니다.

---

## 🧱 관련 enum(proto에서)

> **참고:** 모든 enum은 `mt5_term_api_account_helper_pb2` 모듈에서 접근합니다. 이 메서드는 총 **231개 상수**를 가진 **14개 enum**을 사용합니다.

### `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (요청 파라미터)

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC` | 0 | 심볼 이름 오름차순 (A-Z) |
| `AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_DESC` | 1 | 심볼 이름 내림차순 (Z-A) |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_ASC` | 2 | MQL 인덱스 오름차순 |
| `AH_PARAMS_MANY_SORT_TYPE_MQL_INDEX_DESC` | 3 | MQL 인덱스 내림차순 |

### `BMT5_ENUM_SYMBOL_CHART_MODE` (필드 `chart_mode`용)

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CHART_MODE_BID` | 0 | Bid 가격 기반 bar |
| `BMT5_SYMBOL_CHART_MODE_LAST` | 1 | Last 가격 기반 bar |

### `BMT5_ENUM_ORDER_TYPE_FILLING` (필드 `filling_mode`용)

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - 전량 체결 또는 취소 |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - 가능한 volume 체결 |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return 실행 모드 |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - 주문을 book에 등록 |

### `BMT5_ENUM_SYMBOL_INDUSTRY` (필드 `industry`용)

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_INDUSTRY_UNDEFINED` | 0 | 미정의 |
| `BMT5_INDUSTRY_AGRICULTURAL_INPUTS` | 1 | 농업 투입재 |
| `BMT5_INDUSTRY_ALUMINIUM` | 2 | 알루미늄 |
| `BMT5_INDUSTRY_BUILDING_MATERIALS` | 3 | 건축 자재 |
| `BMT5_INDUSTRY_CHEMICALS` | 4 | 화학 |
| `BMT5_INDUSTRY_COKING_COAL` | 5 | 코크스탄 |
| `BMT5_INDUSTRY_COPPER` | 6 | 구리 |
| `BMT5_INDUSTRY_GOLD` | 7 | 금 |
| `BMT5_INDUSTRY_LUMBER_WOOD` | 8 | 목재 및 임산물 |
| `BMT5_INDUSTRY_INDUSTRIAL_METALS` | 9 | 산업용 금속 |
| `BMT5_INDUSTRY_PRECIOUS_METALS` | 10 | 귀금속 |
| `BMT5_INDUSTRY_PAPER` | 11 | 제지 |
| `BMT5_INDUSTRY_SILVER` | 12 | 은 |
| `BMT5_INDUSTRY_SPECIALTY_CHEMICALS` | 13 | 특수 화학 |
| `BMT5_INDUSTRY_STEEL` | 14 | 철강 |
| `BMT5_INDUSTRY_ADVERTISING` | 15 | 광고 |
| `BMT5_INDUSTRY_BROADCASTING` | 16 | 방송 |
| `BMT5_INDUSTRY_GAMING_MULTIMEDIA` | 17 | 게임 및 멀티미디어 |
| `BMT5_INDUSTRY_ENTERTAINMENT` | 18 | 엔터테인먼트 |
| `BMT5_INDUSTRY_INTERNET_CONTENT` | 19 | 인터넷 콘텐츠 |
| `BMT5_INDUSTRY_PUBLISHING` | 20 | 출판 |
| `BMT5_INDUSTRY_TELECOM` | 21 | 통신 |
| `BMT5_INDUSTRY_APPAREL_MANUFACTURING` | 22 | 의류 제조 |
| `BMT5_INDUSTRY_APPAREL_RETAIL` | 23 | 의류 소매 |
| `BMT5_INDUSTRY_AUTO_MANUFACTURERS` | 24 | 자동차 제조 |
| `BMT5_INDUSTRY_AUTO_PARTS` | 25 | 자동차 부품 |
| `BMT5_INDUSTRY_AUTO_DEALERSHIP` | 26 | 자동차 판매점 |
| `BMT5_INDUSTRY_DEPARTMENT_STORES` | 27 | 백화점 |
| `BMT5_INDUSTRY_FOOTWEAR_ACCESSORIES` | 28 | 신발 및 액세서리 |
| `BMT5_INDUSTRY_FURNISHINGS` | 29 | 가구 및 생활용품 |
| `BMT5_INDUSTRY_GAMBLING` | 30 | 도박 |
| `BMT5_INDUSTRY_HOME_IMPROV_RETAIL` | 31 | 주택 개조 소매 |
| `BMT5_INDUSTRY_INTERNET_RETAIL` | 32 | 인터넷 소매 |
| `BMT5_INDUSTRY_LEISURE` | 33 | 레저 |
| `BMT5_INDUSTRY_LODGING` | 34 | 숙박 |
| `BMT5_INDUSTRY_LUXURY_GOODS` | 35 | 명품 |
| `BMT5_INDUSTRY_PACKAGING_CONTAINERS` | 36 | 포장재 및 용기 |
| `BMT5_INDUSTRY_PERSONAL_SERVICES` | 37 | 개인 서비스 |
| `BMT5_INDUSTRY_RECREATIONAL_VEHICLES` | 38 | 레저용 차량 |
| `BMT5_INDUSTRY_RESIDENT_CONSTRUCTION` | 39 | 주택 건설 |
| `BMT5_INDUSTRY_RESORTS_CASINOS` | 40 | 리조트 및 카지노 |
| `BMT5_INDUSTRY_RESTAURANTS` | 41 | 음식점 |
| `BMT5_INDUSTRY_SPECIALTY_RETAIL` | 42 | 전문 소매 |
| `BMT5_INDUSTRY_TEXTILE_MANUFACTURING` | 43 | 섬유 제조 |
| `BMT5_INDUSTRY_TRAVEL_SERVICES` | 44 | 여행 서비스 |
| `BMT5_INDUSTRY_BEVERAGES_BREWERS` | 45 | 음료 - 양조 |
| `BMT5_INDUSTRY_BEVERAGES_NON_ALCO` | 46 | 음료 - 비알코올 |
| `BMT5_INDUSTRY_BEVERAGES_WINERIES` | 47 | 음료 - 와인 양조 |
| `BMT5_INDUSTRY_CONFECTIONERS` | 48 | 제과 |
| `BMT5_INDUSTRY_DISCOUNT_STORES` | 49 | 할인점 |
| `BMT5_INDUSTRY_EDUCATION_TRAINIG` | 50 | 교육 및 훈련 |
| `BMT5_INDUSTRY_FARM_PRODUCTS` | 51 | 농산물 |
| `BMT5_INDUSTRY_FOOD_DISTRIBUTION` | 52 | 식품 유통 |
| `BMT5_INDUSTRY_GROCERY_STORES` | 53 | 식료품점 |
| `BMT5_INDUSTRY_HOUSEHOLD_PRODUCTS` | 54 | 생활용품 |
| `BMT5_INDUSTRY_PACKAGED_FOODS` | 55 | 포장 식품 |
| `BMT5_INDUSTRY_TOBACCO` | 56 | 담배 |
| `BMT5_INDUSTRY_OIL_GAS_DRILLING` | 57 | 석유 및 가스 시추 |
| `BMT5_INDUSTRY_OIL_GAS_EP` | 58 | 석유 및 가스 탐사·생산 |
| `BMT5_INDUSTRY_OIL_GAS_EQUIPMENT` | 59 | 석유 및 가스 장비 |
| `BMT5_INDUSTRY_OIL_GAS_INTEGRATED` | 60 | 석유 및 가스 통합 |
| `BMT5_INDUSTRY_OIL_GAS_MIDSTREAM` | 61 | 석유 및 가스 미드스트림 |
| `BMT5_INDUSTRY_OIL_GAS_REFINING` | 62 | 석유 및 가스 정제 |
| `BMT5_INDUSTRY_THERMAL_COAL` | 63 | 발전용 석탄 |
| `BMT5_INDUSTRY_URANIUM` | 64 | 우라늄 |
| `BMT5_INDUSTRY_EXCHANGE_TRADED_FUND` | 65 | 상장지수펀드(ETF) |
| `BMT5_INDUSTRY_ASSETS_MANAGEMENT` | 66 | 자산 운용 |
| `BMT5_INDUSTRY_BANKS_DIVERSIFIED` | 67 | 은행 - 종합 |
| `BMT5_INDUSTRY_BANKS_REGIONAL` | 68 | 은행 - 지역 |
| `BMT5_INDUSTRY_CAPITAL_MARKETS` | 69 | 자본 시장 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_DEBT` | 70 | 폐쇄형 펀드 - 채권 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_EQUITY` | 71 | 폐쇄형 펀드 - 주식 |
| `BMT5_INDUSTRY_CLOSE_END_FUND_FOREIGN` | 72 | 폐쇄형 펀드 - 해외 |
| `BMT5_INDUSTRY_CREDIT_SERVICES` | 73 | 신용 서비스 |
| `BMT5_INDUSTRY_FINANCIAL_CONGLOMERATE` | 74 | 금융 복합 기업 |
| `BMT5_INDUSTRY_FINANCIAL_DATA_EXCHANGE` | 75 | 금융 데이터 및 거래소 |
| `BMT5_INDUSTRY_INSURANCE_BROKERS` | 76 | 보험 중개 |
| `BMT5_INDUSTRY_INSURANCE_DIVERSIFIED` | 77 | 보험 - 종합 |
| `BMT5_INDUSTRY_INSURANCE_LIFE` | 78 | 보험 - 생명 |
| `BMT5_INDUSTRY_INSURANCE_PROPERTY` | 79 | 보험 - 재산 및 손해 |
| `BMT5_INDUSTRY_INSURANCE_REINSURANCE` | 80 | 보험 - 재보험 |
| `BMT5_INDUSTRY_INSURANCE_SPECIALTY` | 81 | 보험 - 특수 |
| `BMT5_INDUSTRY_MORTGAGE_FINANCE` | 82 | 모기지 금융 |
| `BMT5_INDUSTRY_SHELL_COMPANIES` | 83 | 페이퍼 컴퍼니 |
| `BMT5_INDUSTRY_BIOTECHNOLOGY` | 84 | 생명공학 |
| `BMT5_INDUSTRY_DIAGNOSTICS_RESEARCH` | 85 | 진단 및 연구 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS` | 86 | 제약 제조 - 일반 |
| `BMT5_INDUSTRY_DRUGS_MANUFACTURERS_SPEC` | 87 | 제약 제조 - 특수 |
| `BMT5_INDUSTRY_HEALTHCARE_PLANS` | 88 | 의료 보험 |
| `BMT5_INDUSTRY_HEALTH_INFORMATION` | 89 | 의료 정보 서비스 |
| `BMT5_INDUSTRY_MEDICAL_FACILITIES` | 90 | 의료 시설 |
| `BMT5_INDUSTRY_MEDICAL_DEVICES` | 91 | 의료 기기 |
| `BMT5_INDUSTRY_MEDICAL_DISTRIBUTION` | 92 | 의료품 유통 |
| `BMT5_INDUSTRY_MEDICAL_INSTRUMENTS` | 93 | 의료 기구 및 용품 |
| `BMT5_INDUSTRY_PHARM_RETAILERS` | 94 | 의약품 소매 |
| `BMT5_INDUSTRY_AEROSPACE_DEFENSE` | 95 | 항공우주 및 방위 |
| `BMT5_INDUSTRY_AIRLINES` | 96 | 항공사 |
| `BMT5_INDUSTRY_AIRPORTS_SERVICES` | 97 | 공항 및 항공 서비스 |
| `BMT5_INDUSTRY_BUILDING_PRODUCTS` | 98 | 건축 제품 및 장비 |
| `BMT5_INDUSTRY_BUSINESS_EQUIPMENT` | 99 | 사무 장비 및 용품 |
| `BMT5_INDUSTRY_CONGLOMERATES` | 100 | 복합 기업 |
| `BMT5_INDUSTRY_CONSULTING_SERVICES` | 101 | 컨설팅 서비스 |
| `BMT5_INDUSTRY_ELECTRICAL_EQUIPMENT` | 102 | 전기 장비 및 부품 |
| `BMT5_INDUSTRY_ENGINEERING_CONSTRUCTION` | 103 | 엔지니어링 및 건설 |
| `BMT5_INDUSTRY_FARM_HEAVY_MACHINERY` | 104 | 농업 및 중장비 |
| `BMT5_INDUSTRY_INDUSTRIAL_DISTRIBUTION` | 105 | 산업재 유통 |
| `BMT5_INDUSTRY_INFRASTRUCTURE_OPERATIONS` | 106 | 인프라 운영 |
| `BMT5_INDUSTRY_FREIGHT_LOGISTICS` | 107 | 화물 및 물류 서비스 |
| `BMT5_INDUSTRY_MARINE_SHIPPING` | 108 | 해운 |
| `BMT5_INDUSTRY_METAL_FABRICATION` | 109 | 금속 가공 |
| `BMT5_INDUSTRY_POLLUTION_CONTROL` | 110 | 오염 방지 및 처리 |
| `BMT5_INDUSTRY_RAILROADS` | 111 | 철도 |
| `BMT5_INDUSTRY_RENTAL_LEASING` | 112 | 임대 및 리스 서비스 |
| `BMT5_INDUSTRY_SECURITY_PROTECTION` | 113 | 보안 및 경비 서비스 |
| `BMT5_INDUSTRY_SPEALITY_BUSINESS_SERVICES` | 114 | 전문 비즈니스 서비스 |
| `BMT5_INDUSTRY_SPEALITY_MACHINERY` | 115 | 특수 산업 기계 |
| `BMT5_INDUSTRY_STUFFING_EMPLOYMENT` | 116 | 인력 채용 및 고용 서비스 |
| `BMT5_INDUSTRY_TOOLS_ACCESSORIES` | 117 | 공구 및 액세서리 |
| `BMT5_INDUSTRY_TRUCKING` | 118 | 트럭 운송 |
| `BMT5_INDUSTRY_WASTE_MANAGEMENT` | 119 | 폐기물 관리 |
| `BMT5_INDUSTRY_REAL_ESTATE_DEVELOPMENT` | 120 | 부동산 - 개발 |
| `BMT5_INDUSTRY_REAL_ESTATE_DIVERSIFIED` | 121 | 부동산 - 종합 |
| `BMT5_INDUSTRY_REAL_ESTATE_SERVICES` | 122 | 부동산 서비스 |
| `BMT5_INDUSTRY_REIT_DIVERSIFIED` | 123 | REIT - 종합 |
| `BMT5_INDUSTRY_REIT_HEALTCARE` | 124 | REIT - 의료 시설 |
| `BMT5_INDUSTRY_REIT_HOTEL_MOTEL` | 125 | REIT - 호텔 및 모텔 |
| `BMT5_INDUSTRY_REIT_INDUSTRIAL` | 126 | REIT - 산업용 |
| `BMT5_INDUSTRY_REIT_MORTAGE` | 127 | REIT - 모기지 |
| `BMT5_INDUSTRY_REIT_OFFICE` | 128 | REIT - 오피스 |
| `BMT5_INDUSTRY_REIT_RESIDENTAL` | 129 | REIT - 주거용 |
| `BMT5_INDUSTRY_REIT_RETAIL` | 130 | REIT - 소매 |
| `BMT5_INDUSTRY_REIT_SPECIALITY` | 131 | REIT - 특수 |
| `BMT5_INDUSTRY_COMMUNICATION_EQUIPMENT` | 132 | 통신 장비 |
| `BMT5_INDUSTRY_COMPUTER_HARDWARE` | 133 | 컴퓨터 하드웨어 |
| `BMT5_INDUSTRY_CONSUMER_ELECTRONICS` | 134 | 가전제품 |
| `BMT5_INDUSTRY_ELECTRONIC_COMPONENTS` | 135 | 전자 부품 |
| `BMT5_INDUSTRY_ELECTRONIC_DISTRIBUTION` | 136 | 전자 및 컴퓨터 유통 |
| `BMT5_INDUSTRY_IT_SERVICES` | 137 | 정보 기술 서비스 |
| `BMT5_INDUSTRY_SCIENTIFIC_INSTRUMENTS` | 138 | 과학 및 기술 기기 |
| `BMT5_INDUSTRY_SEMICONDUCTOR_EQUIPMENT` | 139 | 반도체 장비 및 소재 |
| `BMT5_INDUSTRY_SEMICONDUCTORS` | 140 | 반도체 |
| `BMT5_INDUSTRY_SOFTWARE_APPLICATION` | 141 | 소프트웨어 - 애플리케이션 |
| `BMT5_INDUSTRY_SOFTWARE_INFRASTRUCTURE` | 142 | 소프트웨어 - 인프라 |
| `BMT5_INDUSTRY_SOLAR` | 143 | 태양광 |
| `BMT5_INDUSTRY_UTILITIES_DIVERSIFIED` | 144 | 유틸리티 - 종합 |
| `BMT5_INDUSTRY_UTILITIES_POWERPRODUCERS` | 145 | 유틸리티 - 독립 발전 사업자 |
| `BMT5_INDUSTRY_UTILITIES_RENEWABLE` | 146 | 유틸리티 - 재생 에너지 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_ELECTRIC` | 147 | 유틸리티 - 규제 전력 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_GAS` | 148 | 유틸리티 - 규제 가스 |
| `BMT5_INDUSTRY_UTILITIES_REGULATED_WATER` | 149 | 유틸리티 - 규제 수도 |
| `BMT5_INDUSTRY_UTILITIES_FIRST` | 150 | 유틸리티 시작(범위 마커) |
| `BMT5_INDUSTRY_UTILITIES_LAST` | 151 | 유틸리티 끝(범위 마커) |

### `BMT5_ENUM_SYMBOL_OPTION_MODE` (필드 `option_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_MODE_EUROPEAN` | 0 | 유럽형 옵션 - 만기에만 행사 가능 |
| `BMT5_SYMBOL_OPTION_MODE_AMERICAN` | 1 | 미국형 옵션 - 언제든지 행사 가능 |

### `BMT5_ENUM_SYMBOL_OPTION_RIGHT` (필드 `option_right`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_OPTION_RIGHT_CALL` | 0 | Call 옵션 - 매수 권리 |
| `BMT5_SYMBOL_OPTION_RIGHT_PUT` | 1 | Put 옵션 - 매도 권리 |

### `BMT5_ENUM_SYMBOL_ORDER_GTC_MODE` (필드 `order_gtc_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_ORDERS_GTC` | 0 | Good Till Cancelled 주문 허용 |
| `BMT5_SYMBOL_ORDERS_DAILY` | 1 | 일일 주문만 허용 |
| `BMT5_SYMBOL_ORDERS_DAILY_EXCLUDING_STOPS` | 2 | stop 제외 일일 주문 |

### `BMT5_ENUM_ORDER_TYPE` (필드 `order_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Market Buy 주문 |
| `BMT5_ORDER_TYPE_SELL` | 1 | Market Sell 주문 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 예약 주문 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 예약 주문 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 예약 주문 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 예약 주문 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 예약 주문 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 예약 주문 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Close By 주문 |

### `BMT5_ENUM_SYMBOL_SECTOR` (필드 `sector`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SECTOR_UNDEFINED` | 0 | 미정의 섹터 |
| `BMT5_SECTOR_BASIC_MATERIALS` | 1 | 기초 소재 |
| `BMT5_SECTOR_COMMUNICATION_SERVICES` | 2 | 커뮤니케이션 서비스 |
| `BMT5_SECTOR_CONSUMER_CYCLICAL` | 3 | 경기 소비재 |
| `BMT5_SECTOR_CONSUMER_DEFENSIVE` | 4 | 필수 소비재 |
| `BMT5_SECTOR_CURRENCY` | 5 | 통화 |
| `BMT5_SECTOR_CURRENCY_CRYPTO` | 6 | 암호화폐 |
| `BMT5_SECTOR_ENERGY` | 7 | 에너지 |
| `BMT5_SECTOR_FINANCIAL` | 8 | 금융 |
| `BMT5_SECTOR_HEALTHCARE` | 9 | 헬스케어 |
| `BMT5_SECTOR_INDUSTRIALS` | 10 | 산업재 |
| `BMT5_SECTOR_REAL_ESTATE` | 11 | 부동산 |
| `BMT5_SECTOR_TECHNOLOGY` | 12 | 기술 |
| `BMT5_SECTOR_UTILITIES` | 13 | 유틸리티 |

### `BMT5_ENUM_SYMBOL_SWAP_MODE` (필드 `swap_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_SWAP_MODE_DISABLED` | 0 | swap 없음 |
| `BMT5_SYMBOL_SWAP_MODE_POINTS` | 1 | points 단위 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_SYMBOL` | 2 | 심볼 기준 통화 단위 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_MARGIN` | 3 | 증거금 통화 단위 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_DEPOSIT` | 4 | 예치 통화 단위 swap |
| `BMT5_SYMBOL_SWAP_MODE_CURRENCY_PROFIT` | 5 | 이익 통화 단위 swap |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_CURRENT` | 6 | 현재 가격 기준 연이자 |
| `BMT5_SYMBOL_SWAP_MODE_INTEREST_OPEN` | 7 | 오픈 가격 기준 연이자 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_CURRENT` | 8 | 현재 가격으로 재오픈 |
| `BMT5_SYMBOL_SWAP_MODE_REOPEN_BID` | 9 | Bid 가격으로 재오픈 |

### `BMT5_ENUM_DAY_OF_WEEK` (필드 `swap_rollover_3days`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SUNDAY` | 0 | 일요일 |
| `BMT5_MONDAY` | 1 | 월요일 |
| `BMT5_TUESDAY` | 2 | 화요일 |
| `BMT5_WEDNESDAY` | 3 | 수요일 |
| `BMT5_THURSDAY` | 4 | 목요일 |
| `BMT5_FRIDAY` | 5 | 금요일 |
| `BMT5_SATURDAY` | 6 | 토요일 |

### `BMT5_ENUM_SYMBOL_CALC_MODE` (필드 `trade_calc_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_CALC_MODE_FOREX` | 0 | Forex 모드 |
| `BMT5_SYMBOL_CALC_MODE_FOREX_NO_LEVERAGE` | 1 | 레버리지 없는 Forex |
| `BMT5_SYMBOL_CALC_MODE_FUTURES` | 2 | 선물 |
| `BMT5_SYMBOL_CALC_MODE_CFD` | 3 | CFD |
| `BMT5_SYMBOL_CALC_MODE_CFDINDEX` | 4 | CFD 지수 |
| `BMT5_SYMBOL_CALC_MODE_CFDLEVERAGE` | 5 | CFD 레버리지 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS` | 6 | 거래소 주식 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES` | 7 | 거래소 선물 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_FUTURES_FORTS` | 8 | FORTS 선물 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS` | 9 | 거래소 채권 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_STOCKS_MOEX` | 10 | MOEX 주식 |
| `BMT5_SYMBOL_CALC_MODE_EXCH_BONDS_MOEX` | 11 | MOEX 채권 |
| `BMT5_SYMBOL_CALC_MODE_SERV_COLLATERAL` | 12 | 서비스 담보 |

### `BMT5_ENUM_SYMBOL_TRADE_EXECUTION` (필드 `trade_exe_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_EXECUTION_REQUEST` | 0 | 요청에 의한 실행 |
| `BMT5_SYMBOL_TRADE_EXECUTION_INSTANT` | 1 | 즉시 실행 |
| `BMT5_SYMBOL_TRADE_EXECUTION_MARKET` | 2 | 시장가 실행 |
| `BMT5_SYMBOL_TRADE_EXECUTION_EXCHANGE` | 3 | 거래소 실행 |

### `BMT5_ENUM_SYMBOL_TRADE_MODE` (필드 `trade_mode`용)

**Python 상수:**

| 상수 | 값 | 설명 |
|----------|-------|-------------|
| `BMT5_SYMBOL_TRADE_MODE_DISABLED` | 0 | 거래 비활성화 |
| `BMT5_SYMBOL_TRADE_MODE_LONGONLY` | 1 | long만 허용 |
| `BMT5_SYMBOL_TRADE_MODE_SHORTONLY` | 2 | short만 허용 |
| `BMT5_SYMBOL_TRADE_MODE_CLOSEONLY` | 3 | 청산만 허용 |
| `BMT5_SYMBOL_TRADE_MODE_FULL` | 4 | 전체 거래 모드 |

---

## 🧩 참고 및 팁

* **자동 재연결:** `execute_with_reconnect`를 통한 자동 재연결로 일시적인 gRPC 오류에 대한 내장 보호 기능을 제공합니다.
* **기본 timeout:** `deadline`이 `None`이면 메서드는 무기한(또는 서버 timeout이 발생할 때까지) 대기합니다.
* **권장 메서드:** 심볼 데이터를 가져오는 가장 효율적인 방법으로, 단일 호출로 100개 이상의 필드를 반환합니다.
* **성능:** 모든 파라미터를 한 번의 호출로 가져오는 것이 여러 번의 `symbol_info_*` 호출보다 훨씬 빠릅니다.
* **요청 구성:** `SymbolParamsManyRequest` 객체를 생성하고 원하는 필드를 설정합니다.
* **단일 심볼 조회:** 특정 심볼 하나의 데이터를 가져오려면 요청에서 `symbol_name`을 설정합니다.
* **전체 심볼 조회:** 모든 심볼을 가져오려면 `symbol_name`을 비워 둡니다.
* **페이지네이션:** 대규모 심볼 목록의 payload 크기를 제어하려면 `page_number`와 `items_per_page`를 사용합니다.
* **정렬 순서:** 결과의 정렬(알파벳순 또는 MQL 인덱스순)을 제어하려면 `sort_type`을 사용합니다.
* **필드 접근:** `SymbolParameters` 객체에서 필드에 직접 접근합니다(예: `info.bid`, `info.spread`).
* **포괄적인 데이터:** 각 `SymbolParameters`는 가격, volume, 증거금, swap, 세션 시간 등을 포함한 112개 필드를 담고 있습니다.
* **0 값:** 심볼 유형에 해당하지 않는 일부 필드는 0일 수 있습니다.

---

## 🔗 사용 예제

### 1) 한 심볼의 모든 파라미터 가져오기 (권장)

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 단일 심볼용 요청 생성
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 모든 EURUSD 파라미터 가져오기
data = await account.symbol_params_many(request)

if data.symbol_infos:
    info = data.symbol_infos[0]

    print(f"심볼: {info.name}")
    print(f"설명: {info.sym_description}")
    print(f"BID: {info.bid}")
    print(f"ASK: {info.ask}")
    print(f"Spread: {info.spread} points")
    print(f"자릿수: {info.digits}")
    print(f"계약 크기: {info.trade_contract_size}")
    print(f"Tick 값: {info.trade_tick_value}")
    print(f"최소 거래량: {info.volume_min}")
    print(f"최대 거래량: {info.volume_max}")
    print(f"거래량 스텝: {info.volume_step}")
    print(f"Swap 롱: {info.swap_long}")
    print(f"Swap 숏: {info.swap_short}")
```

### 2) 페이지네이션으로 모든 심볼 가져오기

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 페이지네이션이 포함된 요청 생성
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = 0
request.items_per_page = 100
request.sort_type = account_helper_pb2.AH_PARAMS_MANY_SORT_TYPE_SYMBOL_NAME_ASC

# 첫 페이지 가져오기
data = await account.symbol_params_many(request)

print(f"전체 심볼: {data.symbols_total}")
print(f"가져옴: 페이지 {data.page_number}에서 {len(data.symbol_infos)}개 심볼")
print(f"페이지당 항목: {data.items_per_page}")

# 처음 10개 심볼 표시
for info in data.symbol_infos[:10]:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

### 3) 모든 페이지 순회

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def get_all_symbols(account):
    """페이지네이션을 사용하여 모든 심볼을 조회합니다"""

    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        # 현재 페이지용 요청 생성
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        # 페이지 가져오기
        data = await account.symbol_params_many(request)

        # 심볼을 목록에 추가
        all_symbols.extend(data.symbol_infos)

        print(f"페이지 {page_number}: {len(data.symbol_infos)}개 심볼 가져옴")

        # 모든 심볼을 가져왔는지 확인
        if len(all_symbols) >= data.symbols_total:
            break

        # 이 페이지가 비었는지 확인
        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"가져온 전체 심볼: {len(all_symbols)}")
    return all_symbols

# 사용법
symbols = await get_all_symbols(account)
```

### 4) 심볼 간 spread 비교

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 모든 심볼 가져오기
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# spread 기준 정렬(낮은 순)
sorted_symbols = sorted(data.symbol_infos, key=lambda x: x.spread)

print("spread가 가장 낮은 심볼:")
print(f"{'심볼':<10} {'Spread':<8} {'Bid':<10} {'Ask':<10}")
print("=" * 40)

for info in sorted_symbols[:20]:
    print(f"{info.name:<10} {info.spread:<8} {info.bid:<10.5f} {info.ask:<10.5f}")
```

### 5) 특정 기준을 만족하는 거래 가능 심볼 찾기

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 모든 심볼 가져오기
request = account_helper_pb2.SymbolParamsManyRequest()
data = await account.symbol_params_many(request)

# 기준으로 필터링
tradeable = []
for info in data.symbol_infos:
    # 심볼이 거래 기준을 충족하는지 확인
    if (info.spread < 50 and
        info.volume_min <= 0.01 and
        info.volume_max >= 1.0 and
        info.trade_contract_size > 0):

        tradeable.append({
            'name': info.name,
            'spread': info.spread,
            'min_volume': info.volume_min,
            'max_volume': info.volume_max,
            'contract_size': info.trade_contract_size
        })

print(f"거래 가능한 심볼 {len(tradeable)}개 발견:")
for symbol in tradeable[:10]:
    print(f"{symbol['name']}: Spread={symbol['spread']}, "
          f"최소거래량={symbol['min_volume']}, 최대거래량={symbol['max_volume']}")
```

### 6) 심볼 비교 테이블 구축

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 특정 심볼 가져오기
symbols_to_compare = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

for symbol in symbols_to_compare:
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if data.symbol_infos:
        info = data.symbol_infos[0]

        print(f"\n{info.name} - {info.sym_description}")
        print(f"  Spread: {info.spread} points")
        print(f"  Tick 값: {info.trade_tick_value}")
        print(f"  계약 크기: {info.trade_contract_size}")
        print(f"  최소/최대 거래량: {info.volume_min} / {info.volume_max}")
        print(f"  Swap 롱/숏: {info.swap_long} / {info.swap_short}")
        print(f"  초기 증거금: {info.margin_initial}")
```

### 7) timeout과 함께 심볼 가져오기

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone

# 요청 생성
request = account_helper_pb2.SymbolParamsManyRequest()
request.symbol_name = "EURUSD"

# 데드라인 설정
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

try:
    data = await account.symbol_params_many(
        request,
        deadline=deadline
    )

    if data.symbol_infos:
        info = data.symbol_infos[0]
        print(f"{info.name}: Bid={info.bid}, Ask={info.ask}")

except Exception as e:
    print(f"타임아웃 또는 오류: {e}")
```

### 8) 심볼 파라미터로 거래 비용 계산

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def calculate_trading_costs(account, symbol: str, volume: float):
    """spread 비용과 증거금 요건을 계산합니다"""

    # 심볼 파라미터 가져오기
    request = account_helper_pb2.SymbolParamsManyRequest()
    request.symbol_name = symbol

    data = await account.symbol_params_many(request)

    if not data.symbol_infos:
        print(f"심볼 {symbol}을(를) 찾을 수 없음")
        return

    info = data.symbol_infos[0]

    # spread 비용 계산
    spread_points = info.spread
    tick_value = info.trade_tick_value
    spread_cost = spread_points * tick_value * volume

    # 증거금 요건
    margin_initial = info.margin_initial

    print(f"\n{symbol} 거래 비용(거래량: {volume}):")
    print(f"  Spread: {spread_points} points")
    print(f"  Spread 비용: ${spread_cost:.2f}")
    print(f"  초기 증거금: ${margin_initial:.2f}")
    print(f"  Tick 값: ${tick_value:.2f}")
    print(f"  계약 크기: {info.trade_contract_size}")
    print(f"  통화: {info.currency_base}/{info.currency_profit}")

    return {
        'spread_cost': spread_cost,
        'margin': margin_initial,
        'tick_value': tick_value
    }

# 사용법
costs = await calculate_trading_costs(account, "EURUSD", 1.0)
```

---

## 📚 함께 보기

* [symbol_info_double](./symbol_info_double.md) - 단일 double 속성 가져오기
* [symbol_info_integer](./symbol_info_integer.md) - 단일 integer 속성 가져오기
* [symbol_info_string](./symbol_info_string.md) - 단일 string 속성 가져오기
* [symbol_info_tick](./symbol_info_tick.md) - 현재 tick 데이터 가져오기
* [symbol_name](./symbol_name.md) - 인덱스로 심볼 이름 가져오기
