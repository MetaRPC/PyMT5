---
hide:
  - navigation
  - toc
---

# PyMT5 SDK 문서

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx`로 연결하면 MetaRPC가 터미널 세션 GUID를 자동으로 생성해 `terminalInstanceGuid`로 반환합니다. 연결 전에 `GetId`를 호출하거나 `id` 헤더를 제공할 필요가 없습니다. 이후 호출(구독이나 주문 요청 등)은 이 세션 ID를 자동으로 사용합니다.

!!! info "MT5 SDK를 MetaRPC와 함께 사용"

    MetaRPC는 개발자에게 API와 호스팅된 터미널 인프라를 제공합니다. 클라이언트는 Windows, macOS, Linux에서 만들고, 브로커 계정과 매매 결정은 사용자에게 남습니다.

    API 설정 안내부터 시작하거나, 브라우저 플레이그라운드를 시험하거나, 거래 복제 흐름을 연결하세요.

    [API 설정과 요금](https://mrpc.pro/start/api?lang=ko&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API 플레이그라운드 시험](https://mrpc.pro/api?lang=ko&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [거래 복제 살펴보기](https://mrpc.pro/start/copier?lang=ko&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Python으로 MT5 계정 요약 읽기](https://mrpc.pro/sdks/python?lang=ko&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_ko&platform=mt5#request)에는 REST를 사용합니다. 이 별도 예제에는 연결된 데모 터미널이 필요합니다. API 키는 자신의 서버에 두세요.

<details>
<summary>MT5 튜토리얼 및 데모 동영상</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ko">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>16개 언어의 읽기 전용 예제</summary>
<p>
<a lang="en" dir="auto" href="https://mrpc.pro/sdks/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_en&amp;platform=mt5#request">English</a> ·
<a lang="es" dir="auto" href="https://mrpc.pro/sdks/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_es&amp;platform=mt5#request">Español</a> ·
<a lang="pt" dir="auto" href="https://mrpc.pro/sdks/python?lang=pt&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_pt&amp;platform=mt5#request">Português</a> ·
<a lang="fr" dir="auto" href="https://mrpc.pro/sdks/python?lang=fr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_fr&amp;platform=mt5#request">Français</a> ·
<a lang="ru" dir="auto" href="https://mrpc.pro/sdks/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ru&amp;platform=mt5#request">Русский</a> ·
<a lang="zh" dir="auto" href="https://mrpc.pro/sdks/python?lang=zh&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_zh&amp;platform=mt5#request">中文</a> ·
<a lang="ja" dir="auto" href="https://mrpc.pro/sdks/python?lang=ja&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ja&amp;platform=mt5#request">日本語</a> ·
<a lang="ko" dir="auto" href="https://mrpc.pro/sdks/python?lang=ko&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ko&amp;platform=mt5#request">한국어</a> ·
<a lang="vi" dir="auto" href="https://mrpc.pro/sdks/python?lang=vi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_vi&amp;platform=mt5#request">Tiếng Việt</a> ·
<a lang="id" dir="auto" href="https://mrpc.pro/sdks/python?lang=id&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_id&amp;platform=mt5#request">Bahasa Indonesia</a> ·
<a lang="th" dir="auto" href="https://mrpc.pro/sdks/python?lang=th&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_th&amp;platform=mt5#request">ไทย</a> ·
<a lang="tr" dir="auto" href="https://mrpc.pro/sdks/python?lang=tr&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_tr&amp;platform=mt5#request">Türkçe</a> ·
<a lang="ar" dir="auto" href="https://mrpc.pro/sdks/python?lang=ar&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ar&amp;platform=mt5#request">العربية</a> ·
<a lang="hi" dir="auto" href="https://mrpc.pro/sdks/python?lang=hi&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_hi&amp;platform=mt5#request">हिन्दी</a> ·
<a lang="bn" dir="auto" href="https://mrpc.pro/sdks/python?lang=bn&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_bn&amp;platform=mt5#request">বাংলা</a> ·
<a lang="ur" dir="auto" href="https://mrpc.pro/sdks/python?lang=ur&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=sdk_docs_code&amp;utm_content=pymt5_ur&amp;platform=mt5#request">اردو</a>
</p>
</details>

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">gRPC &amp; REST를 통한 MetaTrader 5 트레이딩 자동화를 위한 완전한 Python SDK — 연결하고, 실시간 틱을 스트리밍하고, 어떤 Python 애플리케이션에서든 거래를 실행하세요.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API 레이어</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST 프로토콜</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">클라우드 터미널</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">런타임</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">시작하기</div>
      <div class="hx-gcTitle">빠른 시작</div>
      <p class="hx-gcDesc">10분 만에 처음부터 첫 프로젝트를. 연결하고, 잔고를 읽고, 주문을 넣으세요.</p>
      <div class="hx-gcCount">10분 · 실습</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">학습</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">처음이신가요? 설치, 구성, SDK 구조 개요부터 시작하세요.</p>
      <div class="hx-gcCount">설치 · 개요</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">아키텍처</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">아키텍처 개요 — 저수준·중간·sugar 레이어가 어떻게 어우러지는지.</p>
      <div class="hx-gcCount">구조 · 레이어</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">생태계</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">여러 계좌에 전략을 미러링 — PyMT5가 PyCopier와 어떻게 연동되는지 (master → followers).</p>
      <div class="hx-gcCount">카피어 · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">참조 · 저수준</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">직접적인 gRPC / protobuf 레이어. 모든 요청과 응답에 대한 최대 제어.</p>
      <div class="hx-gcCount">원시 gRPC · 완전한 제어</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">참조 · 중간 수준</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">MT5Account 위의 깔끔한 래퍼. 네이티브 Python 타입과 편리한 메서드 제공.</p>
      <div class="hx-gcCount">코드 30–50% 감소</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">참조 · 고수준</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">한 줄 작업, 위험 기반 사이징, 스마트 기본값.</p>
      <div class="hx-gcCount">한 줄 · 위험 기반</div>
    </div>
  </a>

</div>

</div>
