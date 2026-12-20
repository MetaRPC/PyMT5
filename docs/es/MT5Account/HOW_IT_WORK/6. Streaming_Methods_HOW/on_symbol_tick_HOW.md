## on_symbol_tick — Cómo funciona

---

## 📌 Descripción general

`on_symbol_tick()` es un método de streaming de bajo nivel que permite recibir **datos de ticks sin procesar y en tiempo real** para uno o varios símbolos.

El método da acceso a cada tick del mercado (bid / ask), pero **no realiza cálculos ni conserva el estado**. Todas las métricas derivadas, los análisis y la lógica de trading se implementan en la aplicación.

En este ejemplo, el flujo de ticks se utiliza para **recopilar estadísticas del spread Bid-Ask** durante un período determinado.

---

## Firma del método

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Características principales:

* método asíncrono de streaming (`async for`);
* devuelve un flujo de actualizaciones de ticks;
* no incorpora un mecanismo de detención propio;
* el usuario controla por completo cuánto dura el flujo.

---

## 🧩 Ejemplo de código — Recopilar estadísticas del spread Bid-Ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Estadísticas del spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks recibidos: {len(values)}")
            print(f"  Spread promedio: {avg_spread * 10000:.1f} pips")
            print(f"  Spread mínimo: {min(values) * 10000:.1f} pips")
            print(f"  Spread máximo: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Preparar el almacenamiento de datos

```python
spreads = defaultdict(list)
```

Se crea una estructura para acumular datos en la aplicación:

* la clave es el nombre del símbolo de trading;
* el valor es la lista de spreads registrados.

`on_symbol_tick()` **no agrega los datos ni conserva un historial**, por lo que las estadísticas se recopilan manualmente.

---

### 2️⃣ Gestionar la duración del flujo

```python
cancel_event = asyncio.Event()
```

El flujo no tiene un mecanismo de finalización propio.

El usuario controla su duración mediante `cancellation_event`.

---

### 3️⃣ Detener el flujo con un temporizador asíncrono

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Esta corrutina auxiliar:

* se ejecuta en paralelo al procesamiento de ticks;
* espera el intervalo indicado;
* detiene el flujo de forma controlada, sin generar una excepción.

---

### 4️⃣ Suscribirse al flujo de ticks

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

En esta etapa:

* se crea una suscripción para los símbolos indicados;
* el servidor comienza a enviar actualizaciones;
* cada iteración del bucle corresponde a un tick del mercado.

El método devuelve un **flujo de eventos**, no el estado del mercado.

---

### 5️⃣ Procesar los ticks en la aplicación

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Aquí se ejecuta toda la lógica de la aplicación:

* se calculan valores derivados;
* se agregan los datos;
* se preparan los análisis.

La API actúa únicamente como fuente de datos.

---

### 6️⃣ Detener el flujo y procesar los datos

Cuando se activa `cancel_event`:

* el flujo termina correctamente;
* el código de la aplicación continúa con el análisis;
* se realizan los cálculos necesarios.

---

### 7️⃣ Calcular y mostrar las estadísticas

```python
print("\n=== Estadísticas del spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks recibidos: {len(values)}")
    print(f"  Spread promedio: {avg_spread * 10000:.1f} pips")
    print(f"  Spread mínimo: {min(values) * 10000:.1f} pips")
    print(f"  Spread máximo: {max(values) * 10000:.1f} pips")
```

En esta etapa, el flujo ya ha terminado y el código trabaja **solo con los datos acumulados**.

A continuación, se realizan estas acciones:

* se recorren los símbolos con ticks recibidos;
* se analizan los spreads;
* se calculan métricas agregadas.

---

#### Cantidad de ticks recibidos

```python
len(values)
```

Muestra:

* cuántos eventos de mercado se recibieron;
* la densidad efectiva del flujo;
* una valoración indirecta de la liquidez del símbolo durante el período seleccionado.

---

#### Spread promedio

```python
avg_spread = sum(values) / len(values)
```

El promedio se calcula **después de terminar el flujo**:

* la API no proporciona agregados preparados;
* el cálculo se realiza en la aplicación;
* la fórmula se puede adaptar a cada necesidad.

Conversión a pips:

```python
avg_spread * 10000
```

Es una convención de la aplicación, no una función de la API.

---

#### Spread mínimo y máximo

```python
min(values)
max(values)
```

Estos valores permiten:

* evaluar el rango de variación del spread;
* identificar extremos;
* comparar el comportamiento de distintos símbolos.

---

## Modelo de responsabilidades

**`on_symbol_tick()`**:

* entrega eventos de mercado sin procesar;
* no interpreta los datos;
* no gestiona la duración del flujo;
* no conserva un historial.

**Código de la aplicación:**

* gestiona la suscripción;
* determina su duración;
* calcula las métricas;
* crea análisis o estrategias.

---

## Resumen

Este ejemplo muestra el patrón de streaming de datos sin procesar:

**suscribirse → recibir ticks sin procesar → acumular datos → calcular estadísticas**

Puntos clave:

* `on_symbol_tick()` entrega ticks de mercado sin procesar (bid/ask), no métricas derivadas;
* cada tick es un evento de mercado individual;
* el código de la aplicación se encarga de:
  * guardar el historial de ticks;
  * calcular valores derivados (spread, promedios, mínimos y máximos);
  * determinar la duración del flujo;
  * procesar los datos acumulados.

La API actúa únicamente como fuente de datos; el análisis, la agregación y la interpretación corresponden a la aplicación.