## market_book_get — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método asíncrono de bajo nivel `market_book_get()` para obtener **una instantánea actual de la profundidad de mercado (DOM)** y calcular la liquidez de los lados BUY y SELL.

En este caso, la DOM sirve como fuente del estado instantáneo del mercado; el cliente realiza todo el análisis y la interpretación.

---

## Firma del método

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y se llama con `await`.
* Devuelve **la instantánea actual de la DOM**, no un flujo de actualizaciones.
* No agrega ni analiza los datos.
* Presupone que la suscripción a la DOM ya está abierta.

---

## 🧩 Ejemplo de código — Calcular la liquidez total

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. Abrir la DOM
        await account.market_book_add(symbol)

        # 2. Obtener una instantánea actual de la DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Calcular el volumen total de cada lado
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Niveles totales de la DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Volumen del lado BUY: {buy_volume:.2f} lotes")
        print(f"  Volumen del lado SELL: {sell_volume:.2f} lotes")
        print(f"  Volumen total: {total_volume:.2f} lotes")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Liquidez claramente superior en el lado BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Liquidez claramente superior en el lado SELL")
            else:
                print("  [SIGNAL] Liquidez equilibrada")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Este ejemplo muestra un cálculo de liquidez completo en la aplicación a partir de los datos de la DOM.

---

## 🟢 Explicación detallada

---

### 1️⃣ Abrir la DOM

```python
await account.market_book_add(symbol)
```

En este paso:

* el terminal empieza a mantener el libro de órdenes del símbolo;
* sin esta llamada, `market_book_get` puede devolver datos vacíos.

---

### 2️⃣ Obtener una instantánea de la DOM

```python
dom_data = await account.market_book_get(symbol)
```

El método devuelve:

* una lista de niveles de órdenes, `mql_book_infos`;
* cada elemento representa un nivel del libro de órdenes.

Es **una instantánea**, no un flujo de datos.

---

### 3️⃣ Separar las órdenes por lado

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

El tipo de orden determina el lado del mercado:

* SELL: oferta de liquidez;
* BUY: demanda de liquidez.

La interpretación del tipo corresponde a la aplicación.

---

### 4️⃣ Sumar los volúmenes

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

En este paso:

* se suman los volúmenes de cada lado;
* la API no realiza esta agregación.

---

### 5️⃣ Análisis en la aplicación

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Los umbrales:

* los elige el usuario;
* no tienen valores fijos en la API.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`market_book_get()`**:

* devuelve el estado actual del libro de órdenes;
* no guarda un historial;
* no calcula la liquidez;
* no genera señales.

**Código de la aplicación:**

* suma los volúmenes;
* calcula porcentajes;
* interpreta el equilibrio entre oferta y demanda.

---

## Resumen

Este ejemplo muestra el patrón de análisis de DOM:

> **obtener una instantánea del libro de órdenes → sumar los niveles → evaluar la liquidez → sacar conclusiones**

`market_book_get()` proporciona datos de DOM sin procesar; el análisis y las señales se construyen en la aplicación.