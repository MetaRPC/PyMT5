# Obter Posições por Símbolo (`get_positions_by_symbol`)

> **Método Sugar:** Retorna todas as posições de um símbolo específico.

**Informações da API:**

* **Método:** `sugar.get_positions_by_symbol(symbol)`
* **Retorna:** Lista de posições do símbolo (pode estar vazia)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (ex.: "EURUSD") |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `list[PositionInfo]` | Lista de posições do símbolo (lista vazia se nenhuma) |

---

## 🏛️ Fundamentos

**O que faz:**

- Filtra todas as posições abertas por símbolo
- Retorna uma lista das posições correspondentes
- Retorna uma lista vazia se não houver correspondências
- Correspondência de símbolo sensível a maiúsculas/minúsculas

**Comportamentos principais:**

- Retorna uma lista (pode estar vazia)
- Exige correspondência exata do símbolo
- Inclui posições BUY e SELL
- Suporta múltiplas posições para o mesmo símbolo

---

## ⚡ Nos Bastidores

```
MT5Sugar.get_positions_by_symbol()
    ↓ chama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filtra position_infos
    ↓ pos.symbol == symbol
    ↓ retorna a lista filtrada
```

**Cadeia de chamadas:**

1. Sugar chama Service.get_opened_orders()
2. Sugar filtra position_infos por símbolo
3. Retorna a lista das posições correspondentes
4. Retorna uma lista vazia se não houver correspondências

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1353`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando Usar

**Use `get_positions_by_symbol()` quando:**

- Gerenciar posições de um símbolo específico
- Calcular a exposição específica de um símbolo
- Fechar todas as posições de um símbolo
- Estratégias focadas em um símbolo

**Não use quando:**

- Precisar de todas as posições (use `get_open_positions()`)
- Precisar apenas da contagem (use `count_open_positions(symbol)`)
- Apenas verificar a existência (use `has_open_position(symbol)`)

---

## 🔗 Exemplos

### Exemplo 1: Obter Posições de EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtém todas as posições de EURUSD
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("Nenhuma posição de EURUSD")
    else:
        print(f"Posições de EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")

# Saída:
# Posições de EURUSD: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### Exemplo 2: Fechar Todas as Posições de um Símbolo

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # Obtém todas as posições de GBPUSD
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"Fechando {len(positions)} posições de {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"Fechada #{pos.ticket}")

    print(f"Fechadas {closed}/{len(positions)} posições")
```

### Exemplo 3: Análise de Exposição por Símbolo

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # Calcula a exposição líquida
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # Calcula o P&L
        total_profit = sum(p.profit for p in positions)

        print(f"Exposição de {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  LÍQUIDA: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## Armadilhas Comuns

**Armadilha 1: Sensibilidade a maiúsculas/minúsculas**
```python
# ERRO: a capitalização do símbolo importa
positions = await sugar.get_positions_by_symbol("eurusd")
# Retorna [] se as posições forem "EURUSD"
```

**Solução:** Use nomes de símbolo em maiúsculas
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# ou
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**Armadilha 2: Assumir que a lista nunca está vazia**
```python
# ERRO: Trava se não houver posições
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # IndexError se estiver vazia
```

**Solução:** Verifique se a lista está vazia
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("Nenhuma posição de EURUSD")
```

**Armadilha 3: Modificar durante a iteração**
```python
# ERRO: Fechar posições durante a iteração
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # A lista não será atualizada durante a iteração
```

**Solução:** Colete os tickets primeiro
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## Dicas Profissionais

**Dica 1: Calcular a posição líquida**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# Calcula a exposição líquida (BUY - SELL)
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"LONG líquido: {net} lots")
elif net < 0:
    print(f"SHORT líquido: {abs(net)} lots")
else:
    print("Neutro (hedge)")
```

**Dica 2: Encontrar a maior posição**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"Maior posição: #{largest.ticket} ({largest.volume} lots)")
```

**Dica 3: Verificar todos os símbolos de uma vez**
```python
async def analyze_all_symbols(sugar):
    """Analisa a exposição de todos os símbolos negociados."""
    all_positions = await sugar.get_open_positions()

    # Agrupa por símbolo
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} pos, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 Veja Também

- [get_open_positions](get_open_positions.md) - Obtém todas as posições
- [get_position_by_ticket](get_position_by_ticket.md) - Obtém uma posição específica
- [count_open_positions](count_open_positions.md) - Conta por símbolo
- [get_profit_by_symbol](get_profit_by_symbol.md) - Lucro por símbolo
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - Fecha todas de um símbolo
