# MT5 para principiantes: primeros pasos en trading

¡Te damos la bienvenida! Esta guía está dirigida a quienes nunca han usado MetaTrader 5 ni han operado. Aquí encontrarás los pasos para empezar.

---

## ¿Qué es MetaTrader 5 (MT5)?

**MetaTrader 5** es una plataforma de trading utilizada por millones de personas. Permite:

- Operar en forex, acciones, materias primas y criptomonedas.
- Analizar los mercados con gráficos e indicadores.
- Ejecutar estrategias de trading automatizadas.
- Supervisar posiciones en tiempo real.

Puedes pensar en MT5 como el panel de control para acceder a los mercados financieros. PyMT5 permite controlarlo mediante código Python.

---

## Cuenta demo o real: empieza con cuidado

### ¿Por qué empezar con una cuenta demo?

Una **cuenta demo** permite practicar con fondos virtuales. Recomendamos empezar con una para:

- ✅ **Practicar sin arriesgar dinero real:** normalmente incluye entre 10 000 y 100 000 unidades virtuales.
- ✅ **Familiarizarte con el terminal:** aprender cómo funciona MT5 antes de operar con fondos reales.
- ✅ **Probar el código:** desarrollar y probar aplicaciones PyMT5.

La demo puede utilizar precios y condiciones de mercado similares a los reales, pero no garantiza los mismos resultados de ejecución.

### Cuenta real

Una **cuenta real** opera con dinero real. Considera pasar a ella solo cuando entiendas MT5, hayas probado tus estrategias en demo y comprendas los riesgos.

---

## Inicio rápido: crear una cuenta demo

Puedes conseguir una cuenta demo de MT5 de dos formas: **al instante por $1** con el Explorer de MetaRPC, o **gratis** creándola en el terminal MT5 (la ruta paso a paso de abajo).

### ⚡ Lo más rápido — un clic en mrpc.pro ($1)

El **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (un entorno de pruebas de API en vivo) crea una cuenta demo al instante, sin instalar el terminal:

1. Abre el **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** (inicia sesión primero). Tu **clave de API** ya aparece arriba (*Active* · **Copy key**).
2. El servidor de la demo **está fijado a `MetaQuotes-Demo`**. Haz clic en **Open demo account ($1)**. El **$1 se cobra a tu saldo de MetaRPC** (la cuenta que posee tu clave de API), *no* a un bróker.
3. La demo se crea **al instante** con un **login / contraseña / servidor** listos — incluso puedes ejecutar llamadas reales a la API en esa misma página (la clave se adjunta automáticamente).

Copia el **login / contraseña / servidor** de la demo y ve directo a [Introducción](GETTING_STARTED.md) para conectarte desde Python.

### 🖥️ Gratis — crear una demo en el terminal MT5

La ruta sin coste: crea una cuenta demo de MetaQuotes directamente en la aplicación de terminal MT5. El resto de esta sección te guía paso a paso.

### Paso 1️⃣: descarga e instala el terminal MT5

1. Visita el sitio oficial de MetaTrader: [descargar MetaTrader 5](https://www.metatrader5.com/en/download).
2. Descarga la versión para tu sistema operativo (Windows, Mac o Linux).
3. Instala la aplicación.

---

### Paso 2️⃣: abre MT5 y localiza el panel Navegador

Al abrir MetaTrader 5, puede aparecer una ventana que ofrece registrarte en la comunidad MQL, abrir una cuenta o iniciar sesión. Si no aparece, localiza el panel **Navegador**.

![Ubicación del panel Navegador](../../Guide_Images/1.%20NAV.png)

El panel **Navegador** suele estar en el lado izquierdo de la pantalla, debajo de **Observación del mercado**. Puede incluir secciones como:

- Cuentas
- Suscripciones
- Indicadores
- Asesores expertos
- Otras secciones

---

### Paso 3️⃣: abre una cuenta demo

1. En el panel **Navegador**, busca la sección **Cuentas**.
2. Haz clic con el botón derecho en **Cuentas**.
3. Selecciona **Abrir una cuenta** en el menú contextual.

Se abrirá el buscador de servidores de brókeres.

---

### Paso 4️⃣: selecciona el servidor demo de MetaQuotes

En la ventana de búsqueda aparecerá una lista de servidores MT5 disponibles.

Para crear tu primera demo, puedes usar el servidor de MetaQuotes:

- Busca **MetaQuotes-Demo** o **MetaQuotes Ltd**.
- Este es el servidor demo estándar que ofrece MetaTrader.
- Si no aparece de inmediato, usa el campo de búsqueda de la parte superior.
- Selecciona el servidor de MetaQuotes y haz clic en **Siguiente**.

![Selección del servidor MetaQuotes](../../Guide_Images/2.%20META.png)

---

### Paso 5️⃣: selecciona el tipo de cuenta

En la pantalla siguiente tendrás varias opciones:

- **Abrir una cuenta demo nueva** (la opción superior).
- Iniciar sesión en una cuenta existente, demo o real.

Selecciona **Abrir una cuenta demo nueva** y haz clic en **Siguiente**.

![Abrir una cuenta demo nueva](../../Guide_Images/3.%20OPEN.png)

---

### Paso 6️⃣: introduce tus datos

Completa el formulario:

- **Nombre** y **apellidos**.
- **Correo electrónico**.
- **Teléfono**, si lo solicitan (puede ser opcional para una demo).
- **Tipo de cuenta** y **divisa**.
- **Depósito virtual**, por ejemplo, $10 000.
- **Apalancamiento**, por ejemplo, 1:100.
- **Divisa**, por ejemplo, USD o EUR.

Acepta los términos y condiciones y haz clic en **Siguiente**.

![Formulario de datos personales](../../Guide_Images/4.%20creator.png)

---

### Paso 7️⃣: guarda las credenciales de la cuenta

MT5 creará la cuenta demo y mostrará sus credenciales:

- **Login:** número de cuenta, por ejemplo, `591129415`.
- **Contraseña:** contraseña principal para operar.
- **Contraseña de inversor:** contraseña de solo lectura para supervisión.
- **Servidor:** nombre del servidor, por ejemplo, `MetaQuotes-Demo`.

**⚠️ Guarda las credenciales en un lugar seguro.** Las necesitarás para volver a iniciar sesión en MT5 y configurar PyMT5 en `examples/0_common/settings.json`.

Haz clic en **Finalizar**.

![Credenciales de la cuenta](../../Guide_Images/5.%20OKK.png)

---

### Paso 8️⃣: configura PyMT5 con tus credenciales

1. Abre tu proyecto PyMT5.
2. Ve a `examples/0_common/settings.json`.
3. Introduce los datos que acabas de guardar:

```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```


**Notas:**

- Sustituye `user` por tu número de login y `password` por tu contraseña.
- Usa en `mt_cluster` el nombre exacto del servidor que aparece en MT5.
- `host`, `port` y `grpc_server` te los proporciona el equipo de MetaRPC; déjalos como están.
- `api_key` es tu clave MetaRPC. `TRIAL` sirve para probar el servicio; también puedes configurar `MRPC_API_KEY`.

---

### Paso 9️⃣: comprueba la conexión de MT5

Vuelve al terminal MT5:

1. MT5 debería iniciar sesión automáticamente en tu nueva cuenta demo.
2. Comprueba la esquina inferior derecha de la ventana del terminal. Deberías ver:
   - **Un indicador de conexión verde**, que significa que hay conexión con el servidor.
   - **El balance de la cuenta**, por ejemplo, $10 000.

**Ya puedes empezar a probar.**

---

### Paso 🔟: empieza a probar PyMT5

Con la cuenta demo y `settings.json` configurados, ejecuta los ejemplos:

```bash
# Ve al directorio de ejemplos
cd examples

# Ejecuta el primer ejemplo
python main.py 1

# O abre el menú interactivo
python main.py
```


Cuando se ejecuten operaciones de trading, el balance de la cuenta demo aumentará o disminuirá según corresponda. **Experimenta con libertad:** es dinero virtual, así que no hay riesgo.

---

## 💡 Conceptos básicos de trading

Antes de automatizar nada, estas son las pocas ideas que hacen que el resto de la documentación encaje.

### Términos financieros básicos

| Término | En una línea |
| ------- | ------------ |
| **Balance** | Tu dinero liquidado (sin contar operaciones abiertas). |
| **Equity (Patrimonio)** | El balance **más** las ganancias/pérdidas de las operaciones que tienes abiertas ahora mismo. |
| **Margin (Margen)** | Dinero "reservado" mientras una operación está abierta. |
| **Free margin (Margen libre)** | Lo que queda para abrir nuevas operaciones. |

Cuando abres una operación, el patrimonio se mueve tick a tick. Cuando la cierras, el resultado se integra en el balance. En PyMT5 son `sugar.get_balance()`, `sugar.get_equity()`, `sugar.get_margin()` y `sugar.get_free_margin()`.

### Comprar y vender

* **Buy** (ponerse largo) — ganas si el precio **sube**.
* **Sell** (ponerse corto) — ganas si el precio **baja**.

Operas en **lotes** (volumen). `0.01` es un microlote, el tamaño típico más pequeño, perfecto para aprender.

Dos formas de entrar:

* **Orden a mercado** — se ejecuta **ahora** al precio actual (`sugar.buy_market` / `sugar.sell_market`).
* **Orden pendiente** — espera a un precio. Un **LIMIT** espera un precio mejor; un **STOP** espera una ruptura (`sugar.buy_limit` / `sugar.sell_stop`, …).

### Proteger una operación

* **Stop-Loss (SL)** — cierra automáticamente si el precio va en tu contra cierta distancia. Limita la pérdida.
* **Take-Profit (TP)** — cierra automáticamente al alcanzar tu objetivo.

Defínelos como precios, o deja que el SDK los calcule a partir de distancias en **pips**:

```python
# stop de 20 pips, objetivo de 40 pips, dimensionado automáticamente (riesgo 1% del balance)
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```


### Órdenes, posiciones, operaciones (deals)

Esto confunde a los principiantes, así que recuerda:

* Una **orden (order)** es la *instrucción*.
* Una **posición (position)** es la *operación abierta* resultante.
* Un **deal** es cada *ejecución* (fill) que construye una posición.

En MT5 son cosas **separadas** (a diferencia de MT4). Un BUY a mercado ejecutado te da una **posición**, identificada por un **ticket** — el número que devuelve `buy_market()` y que toma `close_position(ticket)`.

---

## 🧩 Tipos de contraseña de MT5

MT5 utiliza **dos tipos de contraseña** para ofrecer seguridad y flexibilidad:

### Contraseña principal

- **Acceso completo** a la cuenta de trading.
- Permite abrir y cerrar operaciones, depositar y retirar fondos y cambiar ajustes.
- **Es la contraseña que creaste** al registrar la cuenta.
- Se usa para:
  - Operar, incluidas las aplicaciones PyMT5.
  - Cambiar los ajustes de la cuenta.
  - Retirar fondos de cuentas reales.

### Contraseña de inversor (solo lectura)

- Permite **consultar la cuenta sin operar**.
- Se pueden ver las operaciones, el balance y el historial, **pero no operar**.
- Es útil para:
  - Compartir tus resultados de trading con otras personas (inversores, amigos).
  - Supervisar la cuenta sin riesgo.
  - Usar herramientas de auditoría y análisis.

**Cómo obtener la contraseña de inversor:**

1. En MT5, abre **Herramientas → Opciones**.
2. Selecciona la pestaña **Servidor**.
3. Haz clic en **Cambiar** junto a «Contraseña de inversor».
4. Define una contraseña nueva.

---

## Elegir un bróker (opcional)

Puedes practicar con el servidor demo de MetaQuotes, pero quizá quieras elegir un bróker concreto para:

- Operar con dinero real más adelante.
- Obtener mejores condiciones en la cuenta demo (spreads, instrumentos).
- Contar con soporte en tu región.

### Brókeres de MT5 populares

**Nota:** esto no es asesoramiento financiero. Investiga por tu cuenta antes de elegir un bróker.

- **IC Markets:** popular para forex y con spreads bajos.
- **Pepperstone:** bien regulado y adecuado para principiantes.
- **OANDA:** tiene una sólida reputación y acepta clientes de Estados Unidos.
- **XM:** facilita la apertura de cuentas y ofrece varios tipos de cuenta.
- **RoboForex:** adecuado para trading automatizado.
- **FxPro:** ofrece buenas condiciones de demo y se utiliza en los ejemplos de PyMT5.

### Qué debes tener en cuenta

- ✅ **Regulación:** comprueba si está regulado por FCA, ASIC, CySEC, entre otros.
- ✅ **Compatibilidad con MT5:** asegúrate de que ofrece MT5, no solo MT4.
- ✅ **Cuenta demo:** busca una cuenta demo gratuita sin fecha de caducidad (aunque las cuentas demo suelen quedar inactivas después de 30 días).
- ✅ **Spreads competitivos:** cuanto más bajos sean, menores serán los costes de trading.
- ✅ **Atención al cliente:** comprueba que ofrece asistencia ágil en tu idioma.

---

## ¿Qué sigue?

### 1. Configura PyMT5

Sigue la guía de inicio para conectar PyMT5 a tu cuenta MT5:

👉 **[Introducción a PyMT5](GETTING_STARTED.md)**

### 2. Conoce la arquitectura de la API

PyMT5 tiene tres capas; puedes elegir por cuál empezar según lo que necesites:

#### Capa 1: MT5Account (gRPC de bajo nivel)

👉 **[Descripción de MT5Account](../MT5Account/MT5Account.Master.Overview.md)**

- Llamadas gRPC directas al terminal MT5.
- Base interna de las demás capas.
- Mayor control y flexibilidad; apropiada si necesitas control detallado.

#### Capa 2: MT5Service (métodos de conveniencia)

👉 **[Descripción de MT5Service](../MT5Service/MT5Service.Overview.md)**

- Wrappers sobre las llamadas gRPC de MT5Account.
- Simplifica la gestión de errores y el análisis de respuestas.
- Adecuada para los casos habituales de trading.

#### Capa 3: MT5Sugar (ayudantes de alto nivel)

👉 **[Descripción de la API MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- Métodos abreviados y valores predeterminados útiles.
- Operaciones encadenables y una interfaz más sencilla.
- Adecuada para prototipos y estrategias sencillas.

---

## Recordatorios importantes

### 🛡️ Seguridad

- No compartas tu contraseña principal.
- Usa la contraseña de inversor para herramientas de supervisión y análisis.
- Guarda las credenciales de forma segura; considera usar un gestor de contraseñas.

### 📊 Gestión del riesgo

- Aunque la cuenta demo no usa fondos reales, practica buenos hábitos: define Stop Loss, comprende el tamaño de las posiciones y evalúa el riesgo de cada operación.
- Los porcentajes de riesgo son decisiones de estrategia, no garantizan un resultado.

### 🧪 Pruebas

- Prueba primero el código PyMT5 con una cuenta demo.
- Evalúa las estrategias durante períodos prolongados y en distintas condiciones.
- Los resultados de la demo no garantizan los resultados de trading real.

### 📚 Formación

- El trading requiere aprendizaje y práctica.
- Prioriza comprender el funcionamiento y los riesgos.
- Consulta materiales educativos y comunidades con criterio.

---

## Comandos útiles de Python

### Instalación

```bash
# Instala PyMT5 y sus dependencias
pip install MetaRpcMT5
```


### Ejecutar ejemplos

```bash
# Primero ve al directorio de ejemplos
cd examples

# Opción 1: ejecuta un ejemplo por número
python main.py 1

# Opción 2: abre el menú interactivo
python main.py

# Opción 3: ejecuta directamente un archivo de ejemplo
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```


### Comprobar el entorno

```bash
# Consulta la versión de Python (el proyecto requiere 3.8 o posterior)
python --version
```


---

¿Listo para empezar a programar? Ve a [Introducción](GETTING_STARTED.md) para conectar PyMT5 a tu cuenta MT5.

¡Éxito en tu aprendizaje! 🚀
