# Obter informações do símbolo (`get_symbol_info`)

> **Método Sugar:** Retorna os parâmetros de trading completos de um símbolo.

**Informações da API:**

* **Método:** `sugar.get_symbol_info(symbol)`
* **Retorna:** dataclass `SymbolInfo` com os parâmetros de trading
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Default | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (por exemplo, "EURUSD") |

---

## Valor de retorno

dataclass `SymbolInfo` com os seguintes campos:

| Campo | Tipo | Descrição |
|-------|------|-------------|
| `name` | `str` | Nome do símbolo |
| `bid` | `float` | Preço BID atual |
| `ask` | `float` | Preço ASK atual |
| `spread` | `int` | Spread atual em points |
| `digits` | `int` | Casas decimais no preço |
| `point` | `float` | Variação mínima de preço (0.00001 para EURUSD) |
| `volume_min` | `float` | Volume mínimo em lots |
| `volume_max` | `float` | Volume máximo em lots |
| `volume_step` | `float` | Passo de volume (por exemplo, 0.01) |
| `contract_size` | `float` | Tamanho do contrato (100.000 para forex padrão) |

**Lança:**

- `ValueError` se o símbolo não for encontrado

---

## 🏛️ Essencial

**O que faz:**

- Busca os parâmetros completos do símbolo em uma única chamada
- Retorna um objeto SymbolInfo estruturado
- Mais eficiente do que várias chamadas separadas
- Inclui os preços atuais e as restrições de trading

**Comportamentos principais:**

- Lança ValueError se o símbolo não existir
- Retorna os preços atuais (bid/ask)
- Inclui as restrições de volume para validação
- Tamanho do contrato para cálculos de margem/pip

---

## ⚡ Nos bastidores

```
MT5Sugar.get_symbol_info()
    ↓ chama
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ chama
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extrai 10 campos principais para SymbolInfo
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_symbol_params_many() com o filtro de símbolo
2. O Service encaminha para Account.symbol_params_many()
3. O Account envia a solicitação gRPC ao terminal
4. O Sugar extrai 10 campos principais de SymbolParams
5. Retorna a dataclass SymbolInfo

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- dataclass SymbolInfo: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Quando usar

**Use `get_symbol_info()` quando:**

- Precisar de vários parâmetros do símbolo
- Validar o volume antes de operar
- Calcular valores de pip
- Formatar preços com os digits corretos
- Verificar as restrições de trading

**Não use quando:**

- Precisar apenas do preço atual (use `get_bid()`/`get_ask()`)
- Precisar de apenas um parâmetro (use métodos específicos)
- Precisar de todos os símbolos (use `get_all_symbols()`)

---

## 🔗 Exemplos

### Exemplo 1: Informações básicas do símbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obter informações do EURUSD
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Símbolo: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Limites de volume: {info.volume_min} - {info.volume_max}")
    print(f"Passo de volume: {info.volume_step}")
    print(f"Tamanho do contrato: {info.contract_size}")

# Saída:
# Símbolo: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Limites de volume: 0.01 - 100.0
# Passo de volume: 0.01
# Tamanho do contrato: 100000.0
```

### Exemplo 2: Validação de volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Obter as informações do símbolo
    info = await sugar.get_symbol_info(symbol)

    # Validar o volume
    if desired_volume < info.volume_min:
        print(f"Volume muito pequeno (mín: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume muito grande (máx: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Arredondar para o passo mais próximo
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume ajustado: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Agora é seguro operar
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Exemplo 3: Calcular o valor do pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Calcular o valor do pip para 1 lot
    # Para forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Valor do pip (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Tamanho do contrato: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # Para 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} por pip")

# Saída:
# EURUSD Valor do pip (1 lot):
#   Point: 1e-05
#   Tamanho do contrato: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 por pip
```

---

## Armadilhas comuns

**Armadilha 1: Não tratar o ValueError**
```python
# ERRO: O símbolo não existe
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Solução:** Envolva em try-except ou verifique primeiro
```python
# Verificar se existe primeiro
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Armadilha 2: Usar preços desatualizados**
```python
# Os preços em SymbolInfo são um snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid e info.ask agora têm 60 segundos de defasagem!
```

**Solução:** Atualize as informações ou use get_bid()/get_ask()
```python
# Para o preço atual, use métodos dedicados
current_bid = await sugar.get_bid("EURUSD")

# Ou atualize as informações do símbolo
info = await sugar.get_symbol_info("EURUSD")
```

**Armadilha 3: Confundir point e pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = variação mínima de preço (0.00001)
# Pip = 10 points (0.0001)

# Calcular pips a partir de points
spread_pips = info.spread / 10  # Converter points em pips
```

---

## Dicas de especialista

**Dica 1: Formate os preços corretamente**
```python
info = await sugar.get_symbol_info("EURUSD")

# Use digits para formatar
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Preço: {formatted}")  # 1.08432 (5 decimais)
```

**Dica 2: Valide e ajuste o volume**
```python
def adjust_volume(desired, info):
    """Ajustar o volume às restrições do símbolo."""
    # Limitar ao mín/máx
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Arredondar para o passo
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Dica 3: Armazene as informações do símbolo em cache**
```python
# Armazenar em cache os símbolos usados com frequência
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Obter as informações do símbolo com cache."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Usar as informações em cache
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Veja também

- [get_all_symbols](get_all_symbols.md) - Listar todos os símbolos disponíveis
- [is_symbol_available](is_symbol_available.md) - Verificar se um símbolo existe
- [get_symbol_digits](get_symbol_digits.md) - Obter apenas o número de casas decimais
- [get_min_stop_level](get_min_stop_level.md) - Obter a distância mínima de SL/TP
