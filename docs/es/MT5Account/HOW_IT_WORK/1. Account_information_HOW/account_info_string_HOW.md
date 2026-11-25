## account_info_string — Cómo funciona

---

## 📌 Descripción general

Este ejemplo muestra cómo obtener **una propiedad de tipo cadena de la cuenta de trading** mediante el método asíncrono de bajo nivel `account_info_string()`.

El método solicita valores que MetaTrader representa como cadenas: el nombre del servidor, el nombre de la cuenta, la divisa del depósito y otros parámetros de texto.

El método realiza **una solicitud** y devuelve **un valor de tipo cadena (`str`)**.

---

## Firma del método

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Puntos clave:**

* El método es asíncrono y debe llamarse con `await`.
* `property_id` indica **qué propiedad de tipo cadena** se solicita.
* `deadline` y `cancellation_event` controlan el tiempo de ejecución de la llamada.
* El resultado se devuelve como una cadena normal de Python (`str`).

---

## 🧩 Ejemplo de código — Verificar la conexión al servidor

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[ADVERTENCIA] Conectado a {server}; se esperaba {expected_server}")
        return False

    print(f"[OK] Conexión confirmada: {server}")
    return True
```

En este ejemplo, `account_info_string()` obtiene el nombre del servidor, que luego se compara con el entorno de trading esperado.

---

## 🟢 Explicación detallada

---

### 1️⃣ Solicitar una propiedad de tipo cadena

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

En este paso se solicita una única propiedad de tipo cadena de la cuenta.

* `ACCOUNT_SERVER` indica **qué valor se quiere obtener**.
* El método espera de forma asíncrona la respuesta.
* El resultado es una cadena normal de Python.

Lo que **no** ocurre aquí:

* no se valida el contenido de la cadena;
* no se normaliza el uso de mayúsculas y minúsculas;
* no se interpreta el valor.

El método simplemente devuelve el texto recibido del terminal.

---

### 2️⃣ Trabajar con la cadena obtenida

```python
if server.lower() != expected_server.lower():
```

Después de recibir el valor, comienza la lógica propia de la aplicación.

En este ejemplo:

* `server` es el nombre del servidor recibido del terminal;
* `expected_server` es el nombre de servidor esperado por el usuario o la estrategia.

Ambos valores se convierten a minúsculas para que la comparación no distinga entre mayúsculas y minúsculas.

---

### 3️⃣ Reaccionar al resultado de la comprobación

```python
print(f"[ADVERTENCIA] Conectado a {server}; se esperaba {expected_server}")
return False
```

Si el servidor no coincide:

* se muestra una advertencia;
* la función devuelve `False`.

Esta decisión pertenece al código de la aplicación. El propio método `account_info_string()`:

* no sabe qué servidor se considera correcto;
* no determina si la conexión es válida.

---

```python
print(f"[OK] Conexión confirmada: {server}")
return True
```

Si el servidor coincide:

* se muestra un mensaje de confirmación;
* la función devuelve `True`.

---

## Resumen

En este ejemplo, `account_info_string()` se utiliza como fuente de propiedades de texto de la cuenta.

El método devuelve una cadena, mientras que la lógica de verificación y la reacción al resultado corresponden al código que lo llama.
