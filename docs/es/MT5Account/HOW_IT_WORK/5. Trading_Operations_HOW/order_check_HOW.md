## order_check — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de bajo nivel `order_check()` para **verificar si se puede ejecutar una solicitud de trading antes de enviarla realmente al servidor**.

El método se utiliza en la etapa de validación previa a la operación y responde a una pregunta clave:

> «¿Aceptará el servidor esta operación en las condiciones actuales?»

Importante: `order_check()` **no abre una operación ni modifica el estado de la cuenta**. Se utiliza exclusivamente para validar la solicitud.

---

## Firma del método

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Puntos clave:

* el método es asíncrono;
* acepta una solicitud de trading prácticamente completa;
* realiza la validación en el servidor;
* no crea una orden ni reserva fondos.

---

## 🧩 Ejemplo de código — Comprobar varios volúmenes

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Comprobación de volúmenes para una compra de EURUSD:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lotes - "
                f"Margen: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Libre: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lotes - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Recorrer los posibles volúmenes

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

El código de la aplicación:

* define los tamaños de posición posibles;
* no sabe de antemano cuáles serán aceptables;
* utiliza `order_check()` como herramienta de comprobación.

---

### 2️⃣ Crear la solicitud de trading

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Ten en cuenta que:

* la estructura de la solicitud corresponde a una orden real;
* se especifican todos los parámetros esenciales;
* se trata de una operación prevista, no de una operación real.

---

### 3️⃣ Validación de la orden en el servidor

```python
result = await account.order_check(request)
```

En esta etapa, el servidor comprueba:

* la validez de los parámetros;
* si hay fondos suficientes;
* las restricciones del bróker;
* las condiciones actuales del mercado;
* la posibilidad de ejecución (tipo de ejecución y desviación).

El estado de la cuenta no cambia.

---

### 4️⃣ Analizar el resultado de la validación

```python
result.mql_trade_check_result.returned_code
```

Interpretación:

* `0`: la orden se puede ejecutar;
* cualquier valor distinto de cero: la orden será rechazada.

También se devuelven:

* el margen calculado;
* el margen libre después de la operación;
* un comentario que explica el motivo del rechazo.

---

### 5️⃣ Determinar el intervalo de volúmenes aceptables

Al recorrer los volúmenes, el código de la aplicación:

* encuentra el volumen máximo aceptable;
* identifica a partir de qué punto empiezan los rechazos;
* obtiene el motivo concreto de la limitación.

Esta es la última etapa antes de operar realmente.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`order_check()`**:

* valida la solicitud de trading en el servidor;
* devuelve el resultado técnico;
* no toma decisiones de trading.

**Código de la aplicación:**

* forma los parámetros de trading;
* recorre los volúmenes;
* interpreta el resultado;
* decide si envía la orden.

---

## Resumen

Este ejemplo muestra el último paso seguro antes de operar:

> **comprobar la posibilidad de ejecución → analizar el resultado → decidir**

`order_check()` está pensado para una validación estricta previa a la operación y debe utilizarse **antes de `order_send()`**, especialmente al elegir el volumen de forma dinámica y en sistemas de trading automatizado.