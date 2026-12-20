## market_book_add / market_book_get / market_book_release — Cómo funcionan

---

## 📌 Descripción general

Este ejemplo muestra **el ciclo completo de trabajo con la profundidad de mercado (DOM)**:

1. suscribirse a la DOM de un símbolo;
2. obtener periódicamente el estado actual del libro de órdenes;
3. mostrar los niveles de órdenes;
4. cerrar correctamente la suscripción.

Aquí, la DOM representa **el estado del mercado en tiempo real**, que cambia con el tiempo. Los métodos de bajo nivel sirven como fuentes de datos y operaciones de control.

---

## Métodos utilizados

Este ejemplo utiliza tres métodos de bajo nivel:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Sus funciones son:

* `market_book_add`: abre la DOM y registra la suscripción;
* `market_book_get`: devuelve una instantánea actual del libro de órdenes;
* `market_book_release`: cierra la DOM y libera los recursos.

---

## 🧩 Ejemplo de código — Suscribirse a la DOM y supervisarla

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Suscribirse a la DOM del símbolo y supervisarla durante el tiempo indicado"""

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
        # 1. Suscribirse a la DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] No se pudo suscribir a la DOM de {symbol}")
            return

        print(f"[SUBSCRIBED] Supervisando la DOM de {symbol} durante {duration} segundos\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Leer periódicamente una instantánea de la DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # Limpiar la pantalla

            print(f"=== Profundidad de mercado de {symbol} ===")
            print(f"Niveles totales: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tipo':<10} {'Precio':<15} {'Volumen':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Cancelar la suscripción a la DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Se dejó de supervisar la DOM de {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Suscribirse a la DOM

```python
result = await account.market_book_add(symbol)
```

En este paso:

* el terminal abre el libro de órdenes del símbolo;
* el servidor empieza a mantener el estado de la DOM;
* se devuelve un indicador de éxito.

Sin este paso, `market_book_get` no funcionará.

---

### 2️⃣ Bucle de supervisión

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

El bucle:

* se ejecuta durante el tiempo especificado;
* solicita periódicamente el estado actual de la DOM;
* no conserva un historial: solo obtiene la instantánea actual.

---

### 3️⃣ Obtener el estado actual del libro de órdenes

```python
dom_data = await account.market_book_get(symbol)
```

El método devuelve:

* una lista de niveles de órdenes;
* el precio, el volumen y el tipo en cada nivel.

Se trata de **una instantánea del estado del mercado en ese momento**.

---

### 4️⃣ Mostrar los niveles

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

El código de la aplicación:

* elige cuántos niveles mostrar;
* interpreta el tipo de orden (BUY / SELL);
* da formato a la salida.

La API no se encarga de la visualización.

---

### 5️⃣ Cerrar la suscripción

```python
await account.market_book_release(symbol)
```

Es importante que:

* la DOM se cierre explícitamente;
* se liberen los recursos del servidor y del terminal;
* se evite que la suscripción siga activa.

---

## Responsabilidad de los métodos de bajo nivel

La responsabilidad está claramente delimitada:

**`market_book_add`**:

* abre la DOM;
* registra la suscripción.

**`market_book_get`**:

* devuelve una instantánea actual del libro de órdenes;
* no transmite los datos como un flujo.

**`market_book_release`**:

* cierra la DOM;
* libera los recursos.

**Código de la aplicación:**

* determina la frecuencia de consulta;
* da formato a los datos;
* decide durante cuánto tiempo supervisar el mercado.

---

## Resumen

Este ejemplo muestra el patrón habitual para trabajar con DOM:

> **suscribirse → obtener el estado periódicamente → procesar → cancelar la suscripción correctamente**

Los métodos de bajo nivel controlan el acceso a la DOM; la aplicación implementa la supervisión y el uso de los datos.