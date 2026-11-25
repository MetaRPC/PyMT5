## symbol_info_integer — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **propiedades enteras de un símbolo de trading** mediante el método asíncrono de bajo nivel `symbol_info_integer()`.

El método permite leer parámetros que MetaTrader representa como enteros: la cantidad de decimales, el spread, los modos de trading y otras características numéricas.

Cada llamada solicita **una propiedad entera concreta de un símbolo**.

---

## Firma del método

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y debe llamarse con `await`.
* `symbol`: nombre del símbolo de trading (por ejemplo, `"EURUSD"`).
* `property` indica **qué propiedad entera del símbolo** se quiere obtener.
* `deadline` y `cancellation_event` controlan el tiempo de ejecución.
* El método devuelve un objeto con el valor entero de la propiedad.

---

## 🧩 Ejemplo de código — Obtener la cantidad de decimales y el spread

```python
# Obtener la cantidad de decimales
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Decimales: {result.value}")

# Obtener el spread en puntos
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} puntos")
```

En este ejemplo, `symbol_info_integer()` obtiene parámetros que afectan directamente a los cálculos de precios y a las condiciones de trading del símbolo.

---

## 🟢 Explicación detallada

---

### 1️⃣ Solicitar la cantidad de decimales

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

En este paso se realiza una llamada asíncrona.

* Se pasa el nombre del símbolo al método.
* El segundo argumento indica el tipo de propiedad entera (`SYMBOL_DIGITS`).
* El terminal devuelve un objeto de respuesta con el resultado.

El valor numérico se encuentra en el campo `result.value`.

---

### 2️⃣ Usar el valor obtenido

```python
print(f"Decimales: {result.value}")
```

* `result.value`: cantidad de decimales.
* Tipo del valor: `int`.
* El valor puede utilizarse directamente en los cálculos de precios.

En este paso no se realizan llamadas adicionales a la API.

---

### 3️⃣ Solicitar el spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Se vuelve a llamar al método para el mismo símbolo, pero con otra propiedad.

Ten en cuenta que:

* cada llamada obtiene **exactamente una propiedad**;
* los valores no se almacenan automáticamente en caché;
* cada propiedad se solicita mediante una llamada independiente.

---

### 4️⃣ Trabajar con el valor del spread

```python
print(f"Spread: {spread_result.value} puntos")
```

* `spread_result.value`: spread expresado en puntos.
* El valor es un entero.
* Se utiliza directamente, sin conversiones.

---

## Resumen

En este ejemplo, `symbol_info_integer()` se utiliza para obtener parámetros enteros de un símbolo de trading.

El método se llama por separado para cada propiedad necesaria; el código que lo llama se encarga de utilizar los valores obtenidos.
