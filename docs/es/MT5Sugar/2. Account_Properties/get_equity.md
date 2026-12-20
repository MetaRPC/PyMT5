# Obtener el capital de la cuenta (`get_equity`)

> **Método Sugar:** obtiene en una sola llamada el capital actual (balance más P/L flotante).

**Información de la API:**

* **Método:** `sugar.get_equity()`
* **Devuelve:** el capital actual como `float`.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_equity(self) -> float
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `equity` | `float` | Capital actual (balance más P/L flotante). |

---

## 🏛️ Conceptos básicos

* **Qué es:** valor actual de la cuenta, incluidas las ganancias o pérdidas flotantes de las posiciones abiertas.
* **Para qué sirve:** conocer el valor actual de la cuenta, calcular el nivel de margen y gestionar el riesgo.
* **Fórmula:** capital = balance + beneficio o pérdida flotante.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_equity()
    ↓ llama a
MT5Service.get_account_summary()
    ↓ llama a
MT5Account.account_summary()
    ↓ protobuf por gRPC
AccountHelperService.AccountSummary()
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** el método asíncrono extrae el campo del capital.
2. **Capa Service:** devuelve el dataclass `AccountSummary`.
3. **Capa Account:** realiza una llamada gRPC al terminal.
4. **Resultado:** el balance más el P/L de las posiciones abiertas.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Cuándo utilizarlo

- **Gestión del riesgo:** calcular el nivel de margen y los fondos disponibles.
- **Supervisión de posiciones:** seguir el valor actual de la cuenta.
- **Prevención del stop out:** vigilar el capital para evitar llamadas de margen.
- **Seguimiento del rendimiento:** consultar el valor total de la cuenta, incluidas las operaciones abiertas.
- **Antes de operar:** comprobar que el capital sea suficiente para abrir nuevas posiciones.

---

## 🔗 Ejemplos de uso

### 1) Uso básico

```python
equity = await sugar.get_equity()
print(f"Capital: ${equity:.2f}")
# Salida: Capital: $10250.50
```


### 2) Comparar el balance y el capital

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:       ${balance:.2f}")
print(f"Capital:       ${equity:.2f}")
print(f"P/L flotante:  ${floating_pl:+.2f}")

# Salida:
# Saldo:       $10000.00
# Capital:       $10250.50
# P/L flotante:  +$250.50
```


### 3) Supervisar el nivel de margen

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Capital:         ${equity:.2f}")
    print(f"Margen:          ${margin:.2f}")
    print(f"Nivel de margen: {margin_level:.2f}%")

    if margin_level < 100:
        print("ADVERTENCIA: el nivel de margen es bajo")
```


---

## Métodos relacionados

**Métodos para consultar el valor de la cuenta:**

* `get_balance()`: balance sin incluir el P/L de las posiciones abiertas.
* `get_floating_profit()`: solo el P/L de las posiciones abiertas.
* `get_margin()`: margen utilizado.
* `get_margin_level()`: nivel de margen en porcentaje.
* `get_account_info()`: todos los datos de la cuenta de una vez.

**Diferencia principal:**

```python
# Saldo: fondos iniciales más resultados de operaciones cerradas
balance = await sugar.get_balance()

# Capital: balance más P/L flotante
# Refleja el valor actual de la cuenta
equity = await sugar.get_equity()

# La diferencia corresponde al P/L de las posiciones abiertas
floating = equity - balance
```


---

## Errores frecuentes

### 1) Utilizar el balance en vez del capital para comprobar el margen

```python
# INCORRECTO: el balance no refleja las posiciones abiertas
balance = await sugar.get_balance()
if balance < 1000:
    print("Fondos bajos")  # Puede dar una impresión equivocada

# CORRECTO: el capital muestra el valor actual de la cuenta
equity = await sugar.get_equity()
if equity < 1000:
    print("Fondos bajos")
```


### 2) No tener en cuenta las pérdidas flotantes

```python
# INCORRECTO: consultar solo el balance
balance = await sugar.get_balance()
print(f"Tengo ${balance:.2f}")  # Puede ser engañoso si hay posiciones con pérdidas

# CORRECTO: consultar el capital para conocer la situación actual
equity = await sugar.get_equity()
print(f"Valor actual: ${equity:.2f}")
```


---

## Consejos

1. **El capital refleja el valor actual:** utilízalo para consultar el valor de la cuenta en este momento.
2. **Fórmula del nivel de margen:** (capital / margen) × 100.
3. **Vigila el stop out:** los brókeres pueden cerrar posiciones si el nivel cae por debajo de su umbral (a menudo 20-50 %).
4. **Utiliza `get_account_info()`:** permite obtener el capital, el balance y el margen en una sola llamada de alto nivel.
5. **Registra los cambios del capital:** seguirlo a lo largo del tiempo ayuda a medir el rendimiento.

---

## 📚 Véase también

- [get_balance](get_balance.md): obtener el balance actual.
- [get_floating_profit](get_floating_profit.md): obtener el P/L flotante actual.
- [get_margin_level](get_margin_level.md): obtener el nivel de margen.
