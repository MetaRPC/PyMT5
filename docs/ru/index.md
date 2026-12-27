---
hide:
  - navigation
  - toc
---

# Документация PyMT5 SDK

> ℹ️ **Account ID / Session ID**: При подключении через `Connect` / `ConnectEx` MetaRPC автоматически генерирует GUID сессии терминала и возвращает его в `terminalInstanceGuid`. Нет необходимости вызывать `GetId` или передавать заголовок `id` перед подключением. Последующие вызовы (такие как подписки или запросы ордеров) используют этот ID сессии автоматически.

!!! info "Используйте SDK MT5 вместе с MetaRPC"

    MetaRPC даёт разработчикам API и размещённую инфраструктуру терминалов. Клиент можно собрать на Windows, macOS или Linux; брокерские счета и торговые решения остаются за вами.

    Начните с руководства по настройке API, откройте браузерную песочницу или подключите копирование сделок.

    [Настройка API и цены](https://mrpc.pro/start/api?lang=ru&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [Открыть песочницу API](https://mrpc.pro/api?lang=ru&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [Посмотреть копирование сделок](https://mrpc.pro/start/copier?lang=ru&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Прочитать сводку счёта MT5 на Python](https://mrpc.pro/sdks/python?lang=ru&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_ru&platform=mt5#request) через REST. Для этого отдельного примера нужен подключённый демо-терминал. Храните ключ API на своём сервере.

<details>
<summary>Руководства и демонстрационные видео MT5</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=ru&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_ru">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>Пример только для чтения на 16 языках</summary>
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
  <p class="hx-sub">Полноценный Python SDK для автоматизации торговли в MetaTrader 5 через gRPC &amp; REST — подключайтесь, стримьте живые тики и исполняйте сделки из любого Python-приложения.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">слоя API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ протокол REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">облачный терминал</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">среда выполнения</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Начало работы</div>
      <div class="hx-gcTitle">Быстрый старт</div>
      <p class="hx-gcDesc">Ваш первый проект с нуля за 10 минут. Подключитесь, прочитайте баланс, разместите сделку.</p>
      <div class="hx-gcCount">10 мин · практика</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Изучение</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Впервые здесь? Начните с установки, настройки и обзора того, как организован SDK.</p>
      <div class="hx-gcCount">установка · обзор</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Архитектура</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Обзор архитектуры — как низкоуровневый, среднеуровневый и sugar-слои сочетаются друг с другом.</p>
      <div class="hx-gcCount">структура · слои</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Экосистема</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Зеркалируйте стратегию между счетами — как PyMT5 работает в паре с PyCopier (мастер → подписчики).</p>
      <div class="hx-gcCount">копировщик · мастер → подписчики</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Справочник · Низкоуровневый</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Прямой слой gRPC / protobuf. Максимальный контроль над каждым запросом и ответом.</p>
      <div class="hx-gcCount">чистый gRPC · полный контроль</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Справочник · Среднеуровневый</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Чистая обёртка над MT5Account с нативными типами Python и удобными методами.</p>
      <div class="hx-gcCount">на 30–50% меньше кода</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Справочник · Высокоуровневый</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Операции в одну строку, расчёт объёма на основе риска и умные значения по умолчанию для быстрых стратегий.</p>
      <div class="hx-gcCount">однострочники · расчёт по риску</div>
    </div>
  </a>

</div>

</div>
