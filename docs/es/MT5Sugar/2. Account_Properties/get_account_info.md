# Obtener toda la información de la cuenta (`get_account_info`)

> **Método Sugar:** devuelve la información completa de la cuenta en un objeto dataclass estructurado.

**Información de la API:**

* **Método:** `sugar.get_account_info()`
* **Devuelve:** un dataclass `AccountInfo` con 10 campos.
* **Capa:** alta (`MT5Sugar`).

---

## Firma del método

```python
async def get_account_info(self) -> AccountInfo
```


---

## ℹ️ Entrada y salida

| Entrada | Tipo | Descripción |
|---------|------|-------------|
| *Ninguna* | — | No se requieren parámetros. |

| Salida | Tipo | Descripción |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | Información completa de la cuenta. |

**Campos de `AccountInfo`:**

- `login` (`int`): número de cuenta.
- `balance` (`float`): balance de la cuenta.
- `equity` (`float`): capital actual.
- `profit` (`float`): beneficio o pérdida flotante.
- `margin` (`float`): margen utilizado.
- `free_margin` (`float`): margen libre.
- `margin_level` (`float`): nivel de margen, en porcentaje.
- `leverage` (`int`): apalancamiento de la cuenta.
- `currency` (`str`): divisa de la cuenta.
- `company` (`str`): nombre del bróker.

---

## 🏛️ Conceptos básicos

* **Qué es:** un método para obtener de una vez todos los datos de la cuenta.
* **Para qué sirve:** evita tener que llamar a más de 10 métodos por separado.
* **Ventaja:** una llamada al método Sugar; internamente se realizan varias solicitudes gRPC.

---

## ⚡ Funcionamiento interno

```
MT5Sugar.get_account_info()
    ↓ llama a
MT5Service.get_account_summary()
    ↓ realiza varias solicitudes
MT5Account.account_summary() + account_info_double() × 4
    ↓ 5 llamadas gRPC protobuf en total
AccountHelperService + AccountInformationService
    ↓ terminal MT5
```


**Qué ocurre:**

1. **Capa Sugar:** llama al servicio y convierte el resultado en un dataclass `AccountInfo`.
2. **Capa Service:** realiza 5 llamadas gRPC internas y devuelve un `AccountSummary`.
3. **Capa Account:** combina `account_summary()` con 4 llamadas a `account_info_double()`.
4. **Resultado:** una instantánea completa de la cuenta en un dataclass.

**Archivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Cuándo utilizarlo

- **Panel de cuenta:** mostrar todas las métricas de la cuenta.
- **Comprobaciones de riesgo:** verificar varios parámetros a la vez.
- **Registro:** guardar el estado completo de la cuenta.
- **Toma de decisiones:** acceder a todos los datos necesarios para la lógica de trading.
- **Eficiencia del código:** sustituir varias llamadas individuales por una llamada al método Sugar.

---

## 🔗 Ejemplos de uso

### 1) Obtener todos los datos de la cuenta

```python
info = await sugar.get_account_info()

print(f"Cuenta:            {info.login}")
print(f"Saldo:           ${info.balance:.2f}")
print(f"Capital:           ${info.equity:.2f}")
print(f"Beneficio:         ${info.profit:+.2f}")
print(f"Margen libre:      ${info.free_margin:.2f}")
print(f"Nivel de margen:   {info.margin_level:.2f}%")
print(f"Apalancamiento:    1:{info.leverage}")
print(f"Divisa:            {info.currency}")
```


### 2) Enfoque eficiente frente a uno ineficiente

```python
# INEFICIENTE: 6 llamadas separadas
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# MÁS SENCILLO: una llamada al método Sugar obtiene todos los campos
# (internamente se realizan varias llamadas gRPC)
info = await sugar.get_account_info()
# Acceder a: info.balance, info.equity, info.margin, etc.
```


### 3) Comprobación completa del estado de la cuenta

```python
info = await sugar.get_account_info()

print("=" * 50)
print("INFORME DEL ESTADO DE LA CUENTA")
print("=" * 50)
print(f"Bróker:          {info.company}")
print(f"Cuenta:          {info.login}")
print(f"Divisa:          {info.currency}")
print(f"Apalancamiento:  1:{info.leverage}")
print("-" * 50)
print(f"Saldo:         ${info.balance:>12,.2f}")
print(f"Capital:         ${info.equity:>12,.2f}")
print(f"Beneficio/Pérdida: ${info.profit:>10,.2f}")
print("-" * 50)
print(f"Margen utilizado: ${info.margin:>11,.2f}")
print(f"Margen libre:     ${info.free_margin:>11,.2f}")
print(f"Nivel de margen:  {info.margin_level:>10.2f}%")
print("=" * 50)

# Evaluar el estado de la cuenta
if info.margin_level < 100:
    status = "CRÍTICO"
elif info.margin_level < 200:
    status = "ADVERTENCIA"
elif info.free_margin < 100:
    status = "MARGEN BAJO"
else:
    status = "SALUDABLE"

print(f"Estado: {status}")
```


---

## Métodos relacionados

**Métodos para obtener datos individuales (menos eficientes si se necesitan muchos campos):**

* `get_balance()`: solo el balance.
* `get_equity()`: solo el capital.
* `get_margin()`: solo el margen utilizado.
* `get_free_margin()`: solo el margen libre.
* `get_margin_level()`: solo el nivel de margen.
* `get_floating_profit()`: solo el beneficio o la pérdida flotante.

**Práctica recomendada:**

```python
# Si necesitas 1 o 2 valores:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# Si necesitas 3 valores o más:
info = await sugar.get_account_info()
# Utiliza info.balance, info.equity, info.margin, etc.
```


---

## Errores frecuentes

### 1) Hacer varias llamadas cuando basta con una llamada al método Sugar

```python
# INEFICIENTE: se solicitan varios campos por separado
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# 4 recorridos gRPC independientes

# MÁS SENCILLO: una llamada al método Sugar devuelve todos los campos
info = await sugar.get_account_info()
# Varias solicitudes gRPC se ejecutan internamente
```


### 2) No aprovechar el dataclass

```python
# INNECESARIO: copiar los campos a variables propias
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity

# Puedes utilizar directamente el objeto
info = await sugar.get_account_info()
print(f"Saldo: ${info.balance:.2f}")
print(f"Capital: ${info.equity:.2f}")
```


---

## Consejos

1. **Utilízalo en paneles:** resulta práctico para mostrar el estado completo de la cuenta.
2. **Reutiliza el resultado:** si necesitas varios campos, llama al método una vez y aprovecha el objeto.
3. **Ventajas del dataclass:** incluye anotaciones de tipo y facilita el autocompletado del IDE.
4. **Vigila el margen:** utiliza `margin_level` y `free_margin` para supervisar el riesgo.
5. **Una llamada de alto nivel:** es más cómoda que varias llamadas a métodos individuales, aunque por debajo se ejecuten varias llamadas gRPC.

---

## 📚 Véase también

- [get_balance](get_balance.md): obtener el balance actual.
- [get_equity](get_equity.md): obtener el capital (balance más P/L flotante).
- [get_margin](get_margin.md): obtener el margen utilizado.
