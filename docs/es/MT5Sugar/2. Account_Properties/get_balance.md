# Obtener el balance de la cuenta (`get_balance`)

> **Método Sugar:** obtiene el balance actual de la cuenta con una sola llamada.

**Información de la API:**

* **Método:** `sugar.get_balance()`
* **Devuelve:** el balance actual como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_balance(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `balance` | `float` | Balance actual de la cuenta. |

---

## 🏛️ Conceptos básicos

* **Qué es:** obtiene el balance de la cuenta, sin incluir el resultado flotante de las posiciones abiertas.
* **Para qué sirve:** consultar el balance, calcular cantidades de riesgo y validar datos antes de operar.
* **Comprobación general:** normalmente el balance no supera al capital cuando hay pérdidas flotantes; con beneficios flotantes, el capital puede ser superior.

---

## ⚡ Funcionamiento interno

Este método muestra la arquitectura de tres capas:

```
MT5Sugar.get_balance()
    ↓ llama a
MT5Service.get_account_summary()
    ↓ llama a
MT5Account.account_summary()
    ↓ protobuf por gRPC
AccountHelperService.AccountSummary()
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** método asíncrono sencillo, sin parámetros.
2. **Capa Service:** llama a `account_summary()` y extrae el campo `balance` del dataclass `AccountSummary`.
3. **Capa Account:** realiza una llamada gRPC al terminal MT5 y recibe datos protobuf.
4. **Resultado:** un valor `float` listo para usar.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Cuándo utilizarlo

- **Antes de operar:** comprobar el balance de la cuenta.
- **Cálculo del riesgo:** calcular el tamaño de una posición según el balance.
- **Supervisión:** seguir el valor del balance.
- **Informes:** generar informes de la cuenta.
- **Validación:** comprobar los fondos disponibles para operar.

---

## 🔗 Ejemplos de uso

### 1) Uso básico

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Salida: Saldo: $10000.00
```


### 2) Comprobar el balance antes de operar

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Balance insuficiente para operar")
    return

print("Balance suficiente; se continúa con la operación")
```


### 3) Calcular una cantidad de riesgo

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:       ${balance:.2f}")
print(f"Riesgo (2 %):  ${risk_amount:.2f}")

# Alternativa recomendada: utilizar calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Tamaño del lote: {lot_size:.2f}")
```


---

## Métodos relacionados

**Otros métodos para consultar valores de la cuenta:**

* `get_equity()`: balance más P/L flotante.
* `get_margin()`: margen utilizado.
* `get_free_margin()`: margen libre.
* `get_floating_profit()`: beneficio o pérdida flotante actual.
* `get_account_info()`: obtener todos los datos de la cuenta de una vez.

**Patrón recomendado:**

```python
# En lugar de llamar a get_balance(), get_equity(), etc. por separado:
account_info = await sugar.get_account_info()
# Ya tienes balance, equity, margin, free_margin, profit, etc.
```


---

## Errores frecuentes

### 1) Confundir balance y capital (equity)

```python
# INCORRECTO: utilizar el balance cuando necesitas el capital
balance = await sugar.get_balance()  # No incluye las posiciones abiertas

# CORRECTO: utilizar el capital para conocer el valor actual de la cuenta
equity = await sugar.get_equity()  # Incluye el P/L flotante
```


### 2) Olvidar await

```python
# INCORRECTO: falta await
balance = sugar.get_balance()  # Devuelve una corrutina, no un float

# CORRECTO: utiliza await con los métodos asíncronos
balance = await sugar.get_balance()
```


---

## Consejos

1. **Utiliza `get_account_info()`:** es más práctico si necesitas varios valores.
2. **Balance para calcular el riesgo:** utiliza el balance, no el capital, para calcular el tamaño de la posición cuando corresponda a tu estrategia.
3. **Comprueba la cuenta antes de operar:** valida sus datos y restricciones.
4. **Sigue los cambios:** el balance permite medir el rendimiento realizado.
5. **Distingue balance y capital:** el balance refleja resultados realizados; el capital incluye el P/L flotante actual.

---

## 📚 Véase también

- [get_equity](get_equity.md): obtener el capital (balance más P/L flotante).
- [get_account_info](get_account_info.md): obtener todos los datos de la cuenta.
