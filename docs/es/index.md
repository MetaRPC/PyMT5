---
hide:
  - navigation
  - toc
---

# Documentación del SDK PyMT5

> ℹ️ **Account ID / Session ID**: al conectarse mediante `Connect` o `ConnectEx`, MetaRPC genera automáticamente un GUID de sesión del terminal y lo devuelve en `terminalInstanceGuid`. No hace falta llamar a `GetId` ni proporcionar un encabezado `id` antes de conectarse. Las llamadas posteriores, como las suscripciones o las solicitudes de órdenes, usan automáticamente este ID de sesión.

!!! info "Usa el SDK de MT5 con MetaRPC"

    MetaRPC ofrece APIs e infraestructura de terminales alojados para desarrolladores. Construyes el cliente en Windows, macOS o Linux; las cuentas del bróker y las decisiones de operación siguen siendo tuyas.

    Empieza por la guía de configuración de la API, prueba el área de pruebas en el navegador o conecta un flujo de copia de operaciones.

    [Configuración de la API y precios](https://mrpc.pro/start/api?lang=es&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_setup)

    [Probar el área de pruebas de la API](https://mrpc.pro/api?lang=es&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_playground#live-code)

    [Ver la copia de operaciones](https://mrpc.pro/start/copier?lang=es&utm_source=github&utm_medium=referral&utm_campaign=api_sdk_discovery&utm_content=pymt5_copier)

[Leer un resumen de cuenta MT5 en Python](https://mrpc.pro/sdks/python?lang=es&utm_source=github&utm_medium=referral&utm_campaign=sdk_docs_code&utm_content=pymt5_es&platform=mt5#request) por REST. Este ejemplo aparte necesita un terminal de demostración ya conectado. Guarda la clave API en tu servidor.

<details>
<summary>Tutoriales y vídeos demo de MT5</summary>
<ul>
<li><a href="https://mrpc.pro/tutorials/console/workflow?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Your first MT5 console workflow (4:33)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/connect-errors?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Connection error handling (3:08)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/trading-errors?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Trading error handling (4:14)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/other-errors?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Other methods: results and errors (3:16)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/websocket?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Live MT5 quotes with WebSockets (3:55)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/python?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Run MT5 from Python (4:13)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/pending-orders?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Manage a pending order (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/history?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Turn MT5 history into a report (4:04)</a></li>
<li><a href="https://mrpc.pro/tutorials/console/reconnect?lang=es&amp;utm_source=github&amp;utm_medium=referral&amp;utm_campaign=mt5_docs_walkthrough&amp;utm_content=pymt5_es">Handle interruptions and rate limits (4:57)</a></li>
</ul>
</details>

<details>
<summary>Ejemplo de solo lectura en 16 idiomas</summary>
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
  <p class="hx-sub">SDK completo de Python para automatizar operaciones en MetaTrader 5 mediante gRPC y REST: conéctate, recibe ticks en tiempo real y opera desde cualquier aplicación de Python.</p>
  <div class="hx-stats">
    <div class="hx-stat"><span class="hx-statV">3</span><span class="hx-statL">Capas de API</span></div>
    <div class="hx-stat"><span class="hx-statV">gRPC</span><span class="hx-statL">+ protocolo REST</span></div>
    <div class="hx-stat"><span class="hx-statV">MT5</span><span class="hx-statL">Terminal en la nube</span></div>
    <div class="hx-stat"><span class="hx-statV">Python 3.8+</span><span class="hx-statL">Entorno de ejecución</span></div>
  </div>
</div>

<div class="hx-cards hx-cards-4">

  <a href="All_Guides/Your_First_Project/" class="hx-gc hx-orange">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Primeros pasos</div>
      <div class="hx-gcTitle">Inicio rápido</div>
      <p class="hx-gcDesc">Crea tu primer proyecto desde cero en 10 minutos: conéctate, consulta el saldo y envía una operación.</p>
      <div class="hx-gcCount">10 min · práctico</div>
    </div>
  </a>

  <a href="All_Guides/GETTING_STARTED/" class="hx-gc hx-blue">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Aprender</div>
      <div class="hx-gcTitle">Guía de inicio</div>
      <p class="hx-gcDesc">¿Es tu primera vez? Empieza por la instalación y la configuración, y conoce cómo está organizado el SDK.</p>
      <div class="hx-gcCount">configuración · descripción general</div>
    </div>
  </a>

  <a href="All_Guides/PROJECT_MAP/" class="hx-gc hx-purple">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Arquitectura</div>
      <div class="hx-gcTitle">Mapa del proyecto</div>
      <p class="hx-gcDesc">Descripción de la arquitectura: cómo se relacionan las capas de bajo nivel, intermedia y Sugar.</p>
      <div class="hx-gcCount">estructura · capas</div>
    </div>
  </a>

  <a href="All_Guides/SDK_Ecosystem/" class="hx-gc hx-pink">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Ecosistema</div>
      <div class="hx-gcTitle">Copiador de operaciones</div>
      <p class="hx-gcDesc">Replica una estrategia en varias cuentas: descubre cómo se integra PyMT5 con PyCopier (cuenta maestra → cuentas seguidoras).</p>
      <div class="hx-gcCount">copiador · maestra → seguidoras</div>
    </div>
  </a>

</div>

<div class="hx-cards">

  <a href="MT5Account/MT5Account.Master.Overview/" class="hx-gc hx-teal">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referencia · bajo nivel</div>
      <div class="hx-gcTitle">MT5Account</div>
      <p class="hx-gcDesc">Capa directa de gRPC y protobuf. Control total sobre cada solicitud y respuesta.</p>
      <div class="hx-gcCount">gRPC directo · control total</div>
    </div>
  </a>

  <a href="MT5Service/MT5Service.Overview/" class="hx-gc hx-rose">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referencia · nivel intermedio</div>
      <div class="hx-gcTitle">MT5Service</div>
      <p class="hx-gcDesc">Interfaz sencilla sobre MT5Account, con tipos nativos de Python y métodos prácticos.</p>
      <div class="hx-gcCount">30–50 % menos código</div>
    </div>
  </a>

  <a href="MT5Sugar/MT5Sugar.Master.Overview/" class="hx-gc hx-green">
    <div class="hx-gcTop"></div>
    <div class="hx-gcBody">
      <div class="hx-gcTag">Referencia · alto nivel</div>
      <div class="hx-gcTitle">MT5Sugar</div>
      <p class="hx-gcDesc">Operaciones en una línea, cálculo de volumen según el riesgo y valores predeterminados adecuados para crear estrategias rápidamente.</p>
      <div class="hx-gcCount">operaciones en una línea · volumen según el riesgo</div>
    </div>
  </a>

</div>

</div>
