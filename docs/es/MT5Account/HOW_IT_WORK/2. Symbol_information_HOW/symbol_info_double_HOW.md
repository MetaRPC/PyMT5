## symbol_info_double — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **una propiedad numérica de un símbolo de trading** mediante el método asíncrono de bajo nivel `symbol_info_double()`.

El método permite leer parámetros que MetaTrader representa con números de coma flotante: swaps, spreads, incrementos de precio, distancias mínimas y otras características de trading.

Cada llamada solicita **una propiedad numérica concreta de un símbolo**.

---

## Firma del método

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y debe llamarse con `await`.
* `symbol`: nombre del símbolo de trading (por ejemplo, `"GBPUSD"`).
* `property` indica **qué propiedad numérica del símbolo** se quiere obtener.
* `deadline` y `cancellation_event` controlan el tiempo de ejecución.
* El método devuelve un objeto con el valor de la propiedad numérica.

---

## 🧩 Ejemplo de código — Obtener las tasas swap de un símbolo

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Obtener el swap para posiciones largas
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Obtener el swap para posiciones cortas
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap de {symbol}:")
    print(f"  Largo: {long_swap_data.value:.2f}")
    print(f"  Corto: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

En este ejemplo, `symbol_info_double()` obtiene los valores swap para posiciones largas y cortas de un mismo símbolo.

---

## 🟢 Explicación detallada

---

### 1️⃣ Solicitar una propiedad numérica del símbolo

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

En este paso se realiza una llamada asíncrona.

* Se pasa el nombre del símbolo al método.
* El segundo argumento indica el tipo de propiedad numérica.
* Se envía una solicitud al terminal.

El resultado es un objeto de respuesta que contiene el valor de la propiedad.

---

### 2️⃣ Llamar de nuevo para otra propiedad

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

El método se vuelve a llamar, esta vez con otro valor para `property`.

Ten en cuenta que:

* cada llamada solicita **exactamente una propiedad**;
* los valores no se almacenan en caché;
* cada parámetro se obtiene mediante una solicitud independiente.

---

### 3️⃣ Extraer el valor numérico

```python
long_swap_data.value
short_swap_data.value
```

El objeto devuelto contiene un campo `value`.

* Este campo contiene el valor numérico de la propiedad.
* El tipo del valor es `float`.

Una vez extraído `.value`, puedes utilizar el número como cualquier valor normal de Python.

---

### 4️⃣ Usar los datos obtenidos

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Los valores obtenidos se agrupan en un diccionario.

Esto se hace únicamente para facilitar el uso desde el código que llama al método. `symbol_info_double()`:

* no combina propiedades;
* no interpreta los valores;
* no sabe cómo se utilizarán.

---

## Resumen

En este ejemplo, `symbol_info_double()` se utiliza para obtener parámetros numéricos de un símbolo de trading.

El método se llama tantas veces como propiedades se necesiten. El código de la aplicación se encarga de procesar y combinar los datos.
