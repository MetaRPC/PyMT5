---
hide:
  - navigation
  - toc
---

# Документація PyMT5 SDK

> ℹ️ **Account ID / Session ID**: Під час підключення через `Connect` / `ConnectEx` MetaRPC автоматично генерує GUID сесії термінала й повертає його в `terminalInstanceGuid`. Не потрібно викликати `GetId` або передавати заголовок `id` перед підключенням. Подальші виклики (як-от підписки чи запити ордерів) використовують цей ID сесії автоматично.

<div class="hx-wrap" markdown="0">

<div class="hx-hero">
  <p class="hx-sub">Повноцінний Python SDK для автоматизації торгівлі в MetaTrader 5 через gRPC &amp; REST — підключайтеся, стримте живі тіки та виконуйте угоди з будь-якого Python-застосунку.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">шари API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ протокол REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">хмарний термінал</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">середовище виконання</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Почати</div>
      <div class="hx-gcTitle">Швидкий старт</div>
      <p class="hx-gcDesc">Ваш перший проєкт з нуля за 10 хвилин. Підключіться, прочитайте баланс, відкрийте угоду.</p>
      <div class="hx-gcCount">10 хв · практика</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Навчання</div>
      <div class="hx-gcTitle">Getting Started</div>
      <p class="hx-gcDesc">Вперше тут? Почніть зі встановлення, налаштування й огляду структури SDK.</p>
      <div class="hx-gcCount">встановлення · огляд</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Архітектура</div>
      <div class="hx-gcTitle">Project Map</div>
      <p class="hx-gcDesc">Огляд архітектури — як поєднуються низькорівневий, середній і sugar-шари.</p>
      <div class="hx-gcCount">структура · шари</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Екосистема</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Дзеркальте стратегію між рахунками — як PyMT5 працює в парі з PyCopier (master → followers).</p>
      <div class="hx-gcCount">копіювальник · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Довідник · Низький рівень</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Прямий шар gRPC / protobuf. Максимальний контроль над кожним запитом і відповіддю.</p>
      <div class="hx-gcCount">чистий gRPC · повний контроль</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Довідник · Середній рівень</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Чиста обгортка над MT5Account з нативними типами Python і зручними методами.</p>
      <div class="hx-gcCount">на 30–50% менше коду</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Довідник · Високий рівень</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Операції в один рядок, розрахунок обсягу за ризиком і розумні значення за замовчуванням.</p>
      <div class="hx-gcCount">один рядок · за ризиком</div>
    </div>
  </a>

</div>

</div>
