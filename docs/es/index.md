---
hide:
  - navigation
  - toc
---

# Documentación del SDK PyMT5

> ℹ️ **Account ID / Session ID**: al conectarse mediante `Connect` o `ConnectEx`, MetaRPC genera automáticamente un GUID de sesión del terminal y lo devuelve en `terminalInstanceGuid`. No hace falta llamar a `GetId` ni proporcionar un encabezado `id` antes de conectarse. Las llamadas posteriores, como las suscripciones o las solicitudes de órdenes, usan automáticamente este ID de sesión.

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
