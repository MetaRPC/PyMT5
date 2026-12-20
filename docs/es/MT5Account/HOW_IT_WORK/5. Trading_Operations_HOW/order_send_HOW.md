## order_send — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo utilizar el método de bajo nivel `order_send()` para **enviar realmente una orden de trading al servidor**, gestionar el resultado y reintentar el envío.

El método `order_send()` es un punto clave de toda la secuencia de trading:

* antes se realizan los cálculos y las comprobaciones;
* después, el estado de la cuenta puede cambiar.

En este punto, la decisión de trading se convierte en una acción.

---

## Firma del método

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Puntos clave:

* el método es asíncrono;
* ejecuta una operación de trading real;
* envía la orden al servidor;
* devuelve el resultado de la ejecución.

---

## 🧩 Ejemplo de código — Enviar una orden con reintentos

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Orden con reintentos",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[INTENTO {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Orden ejecutada en el intento {attempt}")
        print(f"Operación: #{result.deal}, precio: {result.price}")
        break
    else:
        print(f"[FAILED] Código: {result.returned_code}")
        print(f"Motivo: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Explicación detallada

---

### 1️⃣ Crear la solicitud de trading

```python
request = OrderSendRequest(...)
```

En esta etapa:

* se crea una solicitud de trading completa;
* se especifican los parámetros necesarios;
* se describe la operación prevista.

Es el mismo tipo de objeto que se utiliza para operar realmente.

---

### 2️⃣ Enviar la orden al servidor

```python
result = await account.order_send(request)
```

En cada llamada:

* la solicitud se envía al servidor de trading;
* el servidor intenta ejecutarla;
* se devuelve el resultado.

Importante: que no se produzca una excepción **no significa que la operación haya tenido éxito**.

---

### 3️⃣ Comprobar el resultado de la ejecución

```python
result.returned_code
```

El código de retorno indica el resultado:

* `10009`: la orden se ejecutó correctamente;
* cualquier otro valor: rechazo.

El servidor también devuelve:

* el número de operación (`deal`);
* el precio de ejecución (`price`);
* una descripción textual del motivo del rechazo.

---

### 4️⃣ Lógica de reintentos

```python
for attempt in range(...)
```

La lógica de reintentos se implementa **íntegramente en el código de la aplicación**:

* la API no reintenta automáticamente;
* el usuario decide cuántas veces volver a intentarlo;
* se espera un intervalo entre los intentos.

Esto permite adaptarse a las condiciones cambiantes del mercado.

---

### 5️⃣ Finalizar el bucle

El bucle termina:

* cuando la orden se ejecuta correctamente;
* cuando se agotan todos los intentos.

En ambos casos, el código de la aplicación conoce el resultado de la operación.

---

## Responsabilidad del método de bajo nivel

La responsabilidad está claramente delimitada:

**`order_send()`**:

* envía la orden de trading;
* intenta ejecutarla en el servidor;
* devuelve el resultado técnico;
* no garantiza el éxito;
* no reintenta la operación.

**Código de la aplicación:**

* forma la decisión de trading;
* define la estrategia de reintentos;
* analiza el resultado;
* gestiona el riesgo de los envíos repetidos.

---

## Resumen

`order_send()` es el paso final de la secuencia de trading:

> **cálculo → validación → envío → resultado**

Para utilizarlo correctamente:

* hay que comprobar `returned_code`;
* gestionar los rechazos;
* controlar conscientemente los reintentos.

Este enfoque hace que los sistemas de trading sean más robustos y previsibles en condiciones reales de mercado.