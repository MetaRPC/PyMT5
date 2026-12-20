# Calcular Margem Necessária (`calculate_required_margin`)

> **Método Sugar:** Calcula a margem necessária para abrir uma posição com os parâmetros especificados.

**Informações da API:**

* **Método:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Retorna:** Margem necessária na moeda da conta (float)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (ex.: "EURUSD") |
| `volume` | `float` | Sim | - | Volume da posição em lots |
| `order_type` | `Optional[int]` | Não | `None` | Enum do tipo de ordem (padrão BUY) |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `float` | Margem necessária na moeda da conta (ex.: USD) |

---

## 🏛️ Essencial

**O que faz:**

- Calcula a margem necessária para abrir a posição
- Usa o cálculo de margem embutido do MT5
- Considera a alavancagem e as especificações do símbolo
- Retorna o valor na moeda da conta

**Comportamentos-chave:**

- Usa ordem BUY por padrão se o tipo não for especificado
- Usa o preço de mercado atual (ASK para BUY, BID para SELL)
- Cálculo: `margin = (volume × contract_size × price) / leverage`
- Contorna a camada Service, chama o Account diretamente
- Retorna a exigência de margem real do MT5

**Fórmula:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Nos bastidores

```
MT5Sugar.calculate_required_margin()
    ↓ chama
MT5Service.get_symbol_tick(symbol)
    ↓ cria OrderCalcMarginRequest
    ↓ chama
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ o Terminal MT5 calcula a margem
    ↓ retorna result.margin
```

**Cadeia de chamadas:**

1. O Sugar chama Service.get_symbol_tick() para o preço atual
2. O Sugar determina o preço com base no order_type (ASK para BUY, BID para SELL)
3. O Sugar cria OrderCalcMarginRequest com symbol, type, volume, price
4. O Sugar obtém a instância do Account a partir do Service
5. O Sugar chama Account.order_calc_margin() diretamente
6. O Account envia a solicitação de cálculo de margem por gRPC
7. O Terminal calcula a exigência de margem exata
8. Retorna o valor da margem como float

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Quando usar

**Use `calculate_required_margin()` quando:**

- Verificar se há margem suficiente antes de operar
- Calcular o tamanho máximo de posição que você pode bancar
- Fazer cálculos de gerenciamento de risco
- Fazer validação pré-trade
- Monitorar o margin level

**Não use quando:**

- Não precisar da margem exata (use uma estimativa)
- Já conhecer a margem aproximada
- Não estiver limitado por margem
- O desempenho for crítico

---

## 🔗 Exemplos

### Exemplo 1: Verificar a Margem Antes de Operar

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Calcula a margem necessária
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Obtém a margem disponível
    free_margin = await sugar.get_free_margin()

    print(f"Margem necessária: ${margin_needed:.2f}")
    print(f"Margem disponível: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Margem suficiente - abrindo posição")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Ordem aberta: {ticket}")
    else:
        print("Margem insuficiente")
        shortage = margin_needed - free_margin
        print(f"Faltam: ${shortage:.2f}")

# Saída:
# Margem necessária: $1084.32
# Margem disponível: $5000.00
# Margem suficiente - abrindo posição
# Ordem aberta: 123456789
```

### Exemplo 2: Calcular o Volume Máximo que Você Pode Bancar

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Obtém a margem disponível
    free_margin = await sugar.get_free_margin()

    print(f"Margem disponível: ${free_margin:.2f}")

    # Busca binária pelo volume máximo
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Arredonda ao step do símbolo
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Volume máximo que você pode bancar: {best_volume} lots")
    print(f"Margem necessária: ${margin_for_best:.2f}")

# Saída:
# Margem disponível: $5000.00
# Volume máximo que você pode bancar: 4.61 lots
# Margem necessária: $4998.23
```

### Exemplo 3: Comparar a Margem para Diferentes Símbolos

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margem necessária para {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Obtém a margem disponível
    free_margin = await sugar.get_free_margin()
    print(f"\nMargem disponível: ${free_margin:.2f}")

    # Encontra o símbolo mais barato
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nMais barato para operar: {cheapest} (${margins[cheapest]:.2f})")

# Saída:
# Margem necessária para 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Margem disponível: $5000.00
#
# Mais barato para operar: EURUSD ($1084.32)
```

---

## Armadilhas comuns

**Armadilha 1: Não considerar as posições existentes**
```python
# ERRO: A free margin já considera as posições abertas
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Isto está correto - free_margin já é reduzida pelas posições abertas
if margin_needed <= free_margin:
    # Seguro para abrir
```

**Armadilha 2: Usar um cálculo de margem antigo**
```python
# ERRO: O preço muda, a margem muda
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# O cálculo de margem agora está desatualizado
if margin <= free_margin:  # Valor de margem antigo
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Solução:** Calcule imediatamente antes de operar
```python
# Calcule uma margem nova logo antes do trade
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Execute imediatamente
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Armadilha 3: Ignorar o parâmetro order_type**
```python
# Na maioria dos casos, a margem de BUY/SELL é a mesma
# Mas alguns símbolos podem ter diferenças de margem por direção

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Usa BUY por padrão
```

**Solução:** Especifique o tipo de ordem se necessário
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Para BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Para SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Dicas profissionais

**Dica 1: Verificador auxiliar de margem**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Verifica se há margem suficiente para a posição."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Uso
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Não é possível abrir: {e}")
```

**Dica 2: Calcule o margin level após o trade**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Mostra como o margin level mudaria após o trade."""
    # Estado atual
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Calcula a margem adicional necessária
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Estado simulado após o trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Estado atual:")
    print(f"  Margem: ${margin:.2f}")
    print(f"  Margem livre: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nApós abrir {volume} lots de {symbol}:")
    print(f"  Margem: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Margem livre: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nAVISO: O margin level cairia abaixo de 100%!")

# Uso
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Dica 3: Encontre o volume ótimo para um margin level alvo**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calcula o volume que mantém o margin level alvo."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Calcula a margem adicional máxima permitida
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Já está abaixo do margin level alvo")
        return 0.0

    # Busca binária pelo volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Arredonda ao step do símbolo
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Uso
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Volume seguro para manter o margin level em 200%: {volume} lots")
```

---

## 📚 Veja também

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Obter a margem disponível
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Obter o margin level em percentual
- [can_open_position](can_open_position.md) - Validar se a posição pode ser aberta
- [calculate_position_size](calculate_position_size.md) - Calcular o tamanho da posição por risco
