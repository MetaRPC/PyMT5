---
hide:
  - navigation
  - toc
---

# PyMT5 SDK dokumentáció

> ℹ️ **Account ID / Session ID**: A `Connect` / `ConnectEx` hívással való csatlakozáskor a MetaRPC automatikusan létrehoz egy terminál-munkamenet GUID-ot, és azt a `terminalInstanceGuid` mezőben adja vissza. Nem kell meghívni a `GetId`-t, és nem kell `id` fejlécet megadni csatlakozás előtt. A további hívások (például feliratkozások vagy megbízások) automatikusan ezt a munkamenet-azonosítót használják.

!!! info "Használja az MT5 SDK-t a MetaRPC-vel"

    A MetaRPC API-kat és üzemeltetett terminálinfrastruktúrát ad a fejlesztőknek. Az ügyfélprogramot Windows, macOS vagy Linux alatt építi; a brókerszámlák és a kereskedési döntések az önéi maradnak.

    Kezdje az API beállítási útmutatóval, próbálja ki a kipróbálófelületet a böngészőben, vagy kapcsoljon be egy ügyletmásolási folyamatot.

    [API-beállítás és árak](https://mrpc.pro/start/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [API-kipróbálófelület kipróbálása](https://mrpc.pro/api?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [Ügyletmásolás megtekintése](https://mrpc.pro/start/copier?lang=en&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[MT5-számlakivonat olvasása Pythonban](https://mrpc.pro/sdks/python?lang=en&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_en&platform=mt5#request) REST-en keresztül. Ehhez a külön példához csatlakoztatott demóterminál kell. Az API-kulcsot a saját szerverén tartsa.

<details>
<summary>MT5-oktatóanyagok és bemutatóvideók — angol nyelvű videók</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=en&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_en">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>Csak olvasható példa 16 nyelven</summary>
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
  <p class="hx-sub">Teljes Python SDK a MetaTrader 5 kereskedés automatizálásához gRPC &amp; REST felett — csatlakozz, streamelj élő tickeket, és hajts végre ügyleteket bármely Python alkalmazásból.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">API-rétegek</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ REST protokoll</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">felhőterminál</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">futtatókörnyezet</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Kezdés</div>
      <div class="hx-gcTitle">Gyors kezdés</div>
      <p class="hx-gcDesc">Első projekted a nulláról 10 perc alatt. Csatlakozz, olvasd ki az egyenleget, nyiss ügyletet.</p>
      <div class="hx-gcCount">10 perc · gyakorlat</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Tanulás</div>
      <div class="hx-gcTitle">Első lépések</div>
      <p class="hx-gcDesc">Új vagy itt? Kezdd a telepítéssel, konfigurációval és az SDK felépítésének áttekintésével.</p>
      <div class="hx-gcCount">telepítés · áttekintés</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Architektúra</div>
      <div class="hx-gcTitle">Projekt-térkép</div>
      <p class="hx-gcDesc">Architektúra-áttekintés — hogyan illeszkedik az alacsony, közepes és sugar réteg.</p>
      <div class="hx-gcCount">struktúra · rétegek</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ökoszisztéma</div>
      <div class="hx-gcTitle">Trade Copier</div>
      <p class="hx-gcDesc">Tükrözz egy stratégiát számlák között — hogyan párosul a PyMT5 a PyCopierrel (master → followers).</p>
      <div class="hx-gcCount">másoló · master → followers</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hivatkozás · Alacsony szint</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Közvetlen gRPC / protobuf réteg. Maximális kontroll minden kérés és válasz felett.</p>
      <div class="hx-gcCount">nyers gRPC · teljes kontroll</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hivatkozás · Középszint</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Letisztult wrapper az MT5Account felett natív Python típusokkal és kényelmes metódusokkal.</p>
      <div class="hx-gcCount">30–50%-kal kevesebb kód</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Hivatkozás · Magas szint</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Egysoros műveletek, kockázatalapú méretezés és okos alapértelmezések.</p>
      <div class="hx-gcCount">egysoros · kockázat szerint</div>
    </div>
  </a>

</div>

</div>
