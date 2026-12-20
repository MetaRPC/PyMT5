## symbol_info_margin_rate — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **los requisitos de margen de un símbolo de trading** según la dirección de la operación mediante el método asíncrono de bajo nivel `symbol_info_margin_rate()`.

A diferencia de los parámetros del símbolo que no dependen de la dirección (decimales, spread, swap, etc.), los requisitos de margen **pueden variar entre BUY y SELL**.

Este método sirve para averiguar:

* cuánto margen hace falta para abrir una posición;
* si las condiciones son iguales para comprar y vender;
* cómo influyen el tipo de cuenta o el instrumento en el cálculo del margen.

---

## Firma del método

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Puntos clave:

* El método es asíncrono y debe llamarse con `await`.
* `symbol`: nombre del símbolo de trading (por ejemplo, `"XAUUSD"`).
* `order_type` indica la dirección de la operación (`BUY`, `SELL`, etc.).
* `deadline` y `cancellation_event` controlan el tiempo de ejecución.
* El método devuelve un objeto con los coeficientes de margen.

---

## 🧩 Ejemplo de código — Comparar el margen para BUY y SELL

```python
# Obtener las tasas de margen para BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Obtener las tasas de margen para SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Tasas de margen de XAUUSD:")
print(f"  BUY  - Inicial: {buy_rates.initial_margin_rate}, mantenimiento: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Inicial: {sell_rates.initial_margin_rate}, mantenimiento: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Las tasas de margen son iguales en ambas direcciones (cuenta de cobertura)")
else:
    print("  Las tasas de margen son distintas (comprueba el tipo de cuenta)")
```

En este ejemplo, se llama al método dos veces para el mismo símbolo, pero con distintas direcciones de operación.

---

## 🟢 Explicación detallada

---

### 1️⃣ Solicitar los parámetros de margen para BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

En este paso:

* se realiza una llamada asíncrona;
* se pasan al terminal el nombre del símbolo y el tipo de orden BUY;
* se devuelve un objeto con los parámetros de margen para una compra.

El objeto devuelto contiene los coeficientes que utiliza el terminal al calcular el margen de una posición BUY.

---

### 2️⃣ Solicitar los parámetros de margen para SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Se vuelve a llamar al método con:

* el mismo símbolo;
* el mismo método;
* una dirección de operación distinta.

El resultado es un segundo objeto con los parámetros de margen, esta vez para una posición SELL.

Cada llamada:

* es independiente;
* se ejecuta mediante una solicitud aparte;
* devuelve datos únicamente para la dirección indicada.

---

### 3️⃣ Trabajar con los datos obtenidos

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Ambos objetos (`buy_rates` y `sell_rates`) contienen los mismos campos:

* `initial_margin_rate`: coeficiente de margen inicial;
* `maintenance_margin_rate`: coeficiente de margen de mantenimiento.

Son valores numéricos que puedes:

* comparar;
* registrar;
* utilizar en tus propios cálculos.

---

### 4️⃣ Comparar los requisitos de margen

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Aquí comienza la lógica de la aplicación.

En el ejemplo se compara el **margen inicial** para BUY y SELL:

* si los valores son iguales, las condiciones de margen son simétricas;
* si son distintos, los requisitos dependen de la dirección de la operación.

Esta comparación no forma parte de la API: es una decisión del código de la aplicación.

---

### 5️⃣ Interpretar los resultados

```python
print("Las tasas de margen son iguales en ambas direcciones (cuenta de cobertura)")
```

Si los valores coinciden, normalmente se puede concluir que:

* la cuenta funciona en modo de cobertura;
* los requisitos de margen son iguales para BUY y SELL.

---

```python
print("Las tasas de margen son distintas (comprueba el tipo de cuenta)")
```

Si los valores son distintos:

* el margen depende de la dirección de la posición;
* esto puede estar relacionado con el tipo de cuenta o el instrumento.

El código no presupone la causa; solo registra que hay una diferencia.

---

## Resumen

En este ejemplo, `symbol_info_margin_rate()` obtiene y compara los requisitos de margen de un símbolo para distintas direcciones de operación.

El método devuelve los coeficientes de margen correspondientes al símbolo y al tipo de orden indicados. El código que lo llama se encarga del análisis y la interpretación.
