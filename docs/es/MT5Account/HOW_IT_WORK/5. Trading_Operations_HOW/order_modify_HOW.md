## order_modify — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de bajo nivel `order_modify()` para **modificar los parámetros de una orden existente**, concretamente, para cambiar el precio de entrada de una orden pendiente.

Ten en cuenta que:

* la orden **ya existe**;
* tiene un `ticket`;
* el método **no crea una orden nueva**;
* el método **no abre una posición**.

Se utiliza cuando es necesario adaptar una orden ya colocada a las condiciones actuales del mercado.

---

## Firma del método

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Puntos clave:

* el método es asíncrono;
* ejecuta una acción real de trading;
* trabaja con una orden existente identificada por `ticket`;
* modifica **solo los parámetros especificados explícitamente**.

---

## 🧩 Ejemplo de código — Modificar el precio de una orden pendiente

```python
# Obtener el precio actual del instrumento
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calcular el nuevo precio (15 pips por debajo del mercado)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Crear la solicitud de modificación de la orden
request = OrderModifyRequest(
    ticket=789012,      # ticket de la orden pendiente existente
    stop_loss=0,        # no modificar el SL
    take_profit=0,      # no modificar el TP
    price=new_price     # nuevo precio de entrada
)

result = await account.order_modify(request)
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Obtener el precio actual del mercado

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

En este paso:

* se solicita el último tick del símbolo;
* se utiliza el precio Bid actual;
* la API devuelve datos de mercado, sin aplicar lógica de trading.

El precio sirve de base para calcular el nuevo precio de la orden.

---

### 2️⃣ Calcular el nuevo precio de la orden pendiente

```python
new_price = current_bid - (15 * pip_size)
```

Esta es lógica de trading de la aplicación:

* la orden se desplaza por debajo del precio actual;
* es un escenario habitual para una orden BUY LIMIT;
* la estrategia determina el desplazamiento (15 pips).

La API no interviene en este cálculo.

---

### 3️⃣ Crear OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Puntos clave:

* `ticket` identifica la orden que se va a modificar;
* **solo se cambia el parámetro `price`**;
* los parámetros de SL y TP se indican explícitamente como no modificados.

El método `order_modify()` no hace suposiciones ni cambia los parámetros que no se hayan enviado.

---

### 4️⃣ Enviar la instrucción de modificación

```python
result = await account.order_modify(request)
```

En esta etapa:

* se envía una instrucción de trading al servidor;
* el servidor comprueba que el nuevo precio sea válido;
* se tienen en cuenta las restricciones del bróker y las reglas de trading.

La orden se modifica o la operación se rechaza.

---

### 5️⃣ Resultado de la operación

La respuesta contiene:

* el código de ejecución;
* una descripción del resultado;
* la información actualizada de la orden.

El código de la aplicación **debe comprobar el resultado**.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`order_modify()`**:

* recibe la solicitud de modificación;
* intenta aplicar los cambios en el servidor;
* devuelve el resultado técnico;
* no calcula la lógica de trading.

**Código de la aplicación:**

* decide cuándo y por qué cambiar la orden;
* calcula el nuevo precio;
* elige los parámetros que se modificarán;
* analiza el resultado.

---

## Resumen

`order_modify()` permite **modificar de forma precisa los parámetros de una orden existente**.

Patrón de uso:

> **obtener datos del mercado → calcular los parámetros nuevos → enviar la modificación → comprobar el resultado**

Es una herramienta importante para gestionar dinámicamente órdenes pendientes en estrategias automatizadas.