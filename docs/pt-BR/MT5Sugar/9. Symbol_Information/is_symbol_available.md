# Verificar se o símbolo está disponível (`is_symbol_available`)

> **Método Sugar:** Verifica se um símbolo de trading existe e está disponível.

**Informações da API:**

* **Método:** `sugar.is_symbol_available(symbol)`
* **Retorna:** Booleano indicando se o símbolo existe
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Default | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading a verificar (por exemplo, "EURUSD") |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se o símbolo existe e está disponível, `False` caso contrário |

---

## 🏛️ Essencial

**O que faz:**

- Verifica se o símbolo existe no broker
- Confirma que o símbolo está disponível no momento
- Validação rápida antes de operar
- Retorna um booleano (True/False)

**Comportamentos principais:**

- Retorna False se o símbolo não existir
- Retorna False se o símbolo estiver desativado
- O nome do símbolo diferencia maiúsculas de minúsculas
- Consulta única e rápida (não em lote)
- NÃO verifica se o símbolo é negociável (apenas se ele existe)

---

## ⚡ Nos bastidores

```
MT5Sugar.is_symbol_available()
    ↓ chama
MT5Service.symbol_exist(symbol)
    ↓ chama
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ retorna (exists: bool, _)
```

**Cadeia de chamadas:**

1. O Sugar chama Service.symbol_exist() com o nome do símbolo
2. O Service encaminha para Account.symbol_exist()
3. O Account envia a solicitação gRPC ao terminal
4. O terminal verifica se o símbolo existe
5. Retorna uma tupla (exists: bool, unknown)
6. O Sugar extrai e retorna o booleano exists

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## Quando usar

**Use `is_symbol_available()` quando:**

- Validar a entrada do usuário antes de operar
- Verificar a existência do símbolo antes de buscar suas informações
- Prevenir erros em laços de trading
- Validar símbolos na configuração
- Construir aplicações de trading seguras

**Não use quando:**

- Já souber que o símbolo existe (dispense a verificação)
- Precisar das informações completas do símbolo (use `get_symbol_info()`)
- Listar todos os símbolos (use `get_all_symbols()`)
- O símbolo estiver fixo no código e for conhecidamente válido

---

## 🔗 Exemplos

### Exemplo 1: Validar o símbolo antes de operar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Verificar se o símbolo existe
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} está disponível")

        # Seguro para operar
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Ordem posicionada: {ticket}")
    else:
        print(f"{symbol} não está disponível neste broker")

# Saída:
# EURUSD está disponível
# Ordem posicionada: 123456789
```

### Exemplo 2: Validar a entrada do usuário

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # O usuário fornece o símbolo
    user_symbol = input("Digite o símbolo: ").upper()

    # Validar
    if not await sugar.is_symbol_available(user_symbol):
        print(f"Erro: '{user_symbol}' não está disponível")
        print("Verifique o nome do símbolo e tente novamente")
        return

    # Continuar com um símbolo válido
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# Exemplo de interação:
# Digite o símbolo: FAKEUSD
# Erro: 'FAKEUSD' não está disponível
# Verifique o nome do símbolo e tente novamente
```

### Exemplo 3: Validar uma lista de símbolos

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # A watchlist do usuário
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # Validar todos os símbolos
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"Símbolos válidos ({len(valid_symbols)}): {valid_symbols}")
    print(f"Símbolos inválidos ({len(invalid_symbols)}): {invalid_symbols}")

# Saída:
# Símbolos válidos (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Símbolos inválidos (1): ['FAKEUSD']
```

---

## Armadilhas comuns

**Armadilha 1: Diferenciação de maiúsculas e minúsculas**
```python
# ERRO: As maiúsculas/minúsculas do símbolo importam
exists = await sugar.is_symbol_available("eurusd")
# Retorna False se o broker usar "EURUSD"
```

**Solução:** Sempre use maiúsculas
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**Armadilha 2: Presumir que disponível significa negociável**
```python
# O símbolo existe mas pode não estar negociável no momento
if await sugar.is_symbol_available("EURUSD"):
    # O símbolo existe, mas pode estar:
    # - Mercado fechado
    # - Trading desativado
    # - Margem insuficiente
    await sugar.buy_market("EURUSD", volume=0.1)  # Ainda pode falhar
```

**Solução:** Trate os erros de trade separadamente
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"Trade falhou: {e}")
```

**Armadilha 3: Verificar antes de cada operação**
```python
# Verificações redundantes
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Já valida

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Também valida
```

**Solução:** Verifique uma vez e prossiga
```python
# Validação única
if await sugar.is_symbol_available("EURUSD"):
    # Todas as chamadas seguintes funcionarão
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## Dicas de especialista

**Dica 1: Validar com fallback**
```python
async def get_symbol_with_fallback(primary, fallback):
    """Tentar o símbolo principal, recorrer ao fallback se indisponível."""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} não disponível, usando {fallback}")
        return fallback
    else:
        raise ValueError(f"Nem {primary} nem {fallback} disponíveis")

# Uso
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**Dica 2: Função auxiliar de validação em lote**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """Validar múltiplos símbolos de forma eficiente."""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# Uso
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"Válidos: {valid}")
print(f"Inválidos: {invalid}")
```

**Dica 3: Obtenção segura de símbolo**
```python
async def get_symbol_info_safe(symbol: str):
    """Obter as informações do símbolo com verificação de existência."""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Símbolo '{symbol}' não está disponível")

    return await sugar.get_symbol_info(symbol)

# Uso
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"Informações obtidas: {info.name}")
except ValueError as e:
    print(f"Erro: {e}")
```

---

## 📚 Veja também

- [get_symbol_info](get_symbol_info.md) - Obter as informações completas do símbolo
- [get_all_symbols](get_all_symbols.md) - Listar todos os símbolos disponíveis
- [get_symbol_digits](get_symbol_digits.md) - Obter o número de casas decimais
