---
hide:
  - navigation
  - toc
---

# PyMT5 SDK 문서

> ℹ️ **Account ID / Session ID**: `Connect` / `ConnectEx`로 연결하면 MetaRPC가 터미널 세션 GUID를 자동으로 생성해 `terminalInstanceGuid`로 반환합니다. 연결 전에 `GetId`를 호출하거나 `id` 헤더를 제공할 필요가 없습니다. 이후 호출(구독이나 주문 요청 등)은 이 세션 ID를 자동으로 사용합니다.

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
