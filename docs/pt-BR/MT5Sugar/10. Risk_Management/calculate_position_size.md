# Calcular Tamanho da Posição (`calculate_position_size`)

> **Método Sugar:** Calcula o tamanho ótimo da posição com base no percentual de risco da conta e no stop loss.

**Informações da API:**

* **Método:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Retorna:** Tamanho da posição em lots (float)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Sim | - | Símbolo de trading (ex.: "EURUSD") |
| `risk_percent` | `float` | Sim | - | Risco como percentual do saldo (ex.: 2.0 para 2%) |
| `sl_pips` | `float` | Sim | - | Distância do Stop Loss em pips |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `float` | Tamanho ótimo da posição em lots, ajustado às restrições do símbolo |

---

## 🏛️ Essencial

**O que faz:**

- Calcula o tamanho da posição com base em um percentual de risco fixo
- Usa a fórmula padrão de gerenciamento de risco do forex
- Ajusta automaticamente às restrições de volume do símbolo
- Retorna o volume pronto para usar em ordens

**Comportamentos-chave:**

- Fórmula: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Valor do pip calculado como: `point × 10 × contract_size`
- Arredonda ao volume_step do símbolo
- Limita (clamp) a volume_min e volume_max
- Baseado no saldo atual da conta

**Fórmula de gerenciamento de risco:**

1. Calcula o valor do risco na moeda da conta
2. Calcula o valor do pip para 1 lot
3. Calcula volume = risk_amount / (sl_pips × pip_value)
4. Arredonda e limita (clamp) às restrições do símbolo

---

## ⚡ Nos bastidores

```
MT5Sugar.calculate_position_size()
    ↓ chama
MT5Sugar.get_balance()
    ↓ chama
MT5Sugar.get_symbol_info(symbol)
    ↓ calcula:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ arredonda ao volume_step
    ↓ limita (clamp) a volume_min/volume_max
    ↓ retorna o volume ajustado
```

**Cadeia de chamadas:**

1. O Sugar chama get_balance() para obter o saldo atual
2. O Sugar chama get_symbol_info() para os parâmetros do símbolo
3. O Sugar calcula risk_amount a partir do saldo e do risk_percent
4. O Sugar calcula pip_value usando point e contract_size
5. O Sugar calcula o volume bruto usando a fórmula
6. O Sugar arredonda o volume ao volume_step
7. O Sugar limita (clamp) a volume_min e volume_max
8. Retorna o volume final

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Usa: get_balance (linha 386), get_symbol_info (linha 1615)

---

## Quando usar

**Use `calculate_position_size()` quando:**

- Implementar gerenciamento de risco de percentual fixo
- Construir sistemas de trading automatizados
- Calcular tamanhos de posição seguros
- Dimensionar posições com base em risco
- Seguir regras de gestão de capital

**Não use quando:**

- Usar tamanhos de lot fixos
- Dimensionar posições manualmente
- Não usar stop loss
- Precisar de cálculos de risco mais complexos
- O tamanho da posição já estiver predeterminado

---

## 🔗 Exemplos

### Exemplo 1: 2% de Risco por Trade Básico

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Arrisca 2% por trade
    sl_pips = 50  # Stop loss de 50 pips

    # Calcula o tamanho da posição
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Obtém as informações da conta
    balance = await sugar.get_balance()

    print(f"Saldo da conta: ${balance:.2f}")
    print(f"Risco por trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Tamanho da posição: {volume} lots")

    # Coloca a ordem com o tamanho calculado
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Ordem colocada: {ticket}")

# Saída:
# Saldo da conta: $10000.00
# Risco por trade: 2.0% = $200.00
# Stop loss: 50 pips
# Tamanho da posição: 0.4 lots
# Ordem colocada: 123456789
```

### Exemplo 2: Diferentes Níveis de Risco

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Testa diferentes níveis de risco
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Tamanhos de posição para {symbol} com SL de {sl_pips} pips:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% de risco: {volume} lots")

# Saída:
# Tamanhos de posição para EURUSD com SL de 30 pips:
#   0.5% de risco: 0.17 lots
#   1.0% de risco: 0.33 lots
#   2.0% de risco: 0.67 lots
#   5.0% de risco: 1.67 lots
```

### Exemplo 3: Stop Loss Apertado vs Amplo

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Diferentes tamanhos de stop loss
    stop_losses = [20, 50, 100, 200]

    print(f"Tamanhos de posição com {risk_percent}% de risco:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  SL de {sl_pips} pips: {volume} lots")

# Saída:
# Tamanhos de posição com 2.0% de risco:
#   SL de 20 pips: 1.0 lots
#   SL de 50 pips: 0.4 lots
#   SL de 100 pips: 0.2 lots
#   SL de 200 pips: 0.1 lots
```

---

## Armadilhas comuns

**Armadilha 1: Usar points em vez de pips**
```python
# ERRO: sl_pips espera pips, não points
sl_points = 200  # 200 points = 20 pips para EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Calcula para 200 pips em vez de 20 pips, o volume ficará 10x menor
```

**Solução:** Converta points para pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Armadilha 2: Não verificar o volume mínimo**
```python
# Um SL muito apertado ou risco baixo pode dar volume < mínimo
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Retorna volume_min (0.01) mesmo que o cálculo dê 0.001
```

**Solução:** Verifique o que você obtém
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Aviso: Usando o volume mínimo {volume}")
    print("Considere aumentar o risk% ou ampliar o stop loss")
```

**Armadilha 3: O saldo muda durante o trading**
```python
# Volume calculado com base no saldo inicial
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Após vários trades, o saldo mudou
# Mas usando o cálculo de volume antigo
await sugar.buy_market("EURUSD", volume=volume)  # Pode arriscar mais/menos que 2%
```

**Solução:** Recalcule antes de cada trade
```python
# Sempre calcule de novo antes de cada trade
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Use imediatamente
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Dicas profissionais

**Dica 1: Dimensionador de posição seguro com validação**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calcula o tamanho da posição com validação."""
    # Calcula
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Obtém as restrições
    info = await sugar.get_symbol_info(symbol)

    # Verifica se está no mínimo
    if volume == info.volume_min:
        print(f"AVISO: No volume mínimo {volume}")
        print(f"O risco real pode ser maior que {risk_pct}%")

    # Verifica se está no máximo
    if volume == info.volume_max:
        print(f"AVISO: No volume máximo {volume}")
        print(f"O risco excede {risk_pct}% - reduza o risco ou amplie o SL")

    return volume

# Uso
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Dica 2: Calcule o risco real em dólares**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calcula e exibe o risco em dólares."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Obtém as informações do símbolo
    info = await sugar.get_symbol_info(symbol)

    # Calcula o valor do pip
    pip_value = info.point * 10 * info.contract_size

    # Calcula o risco em dólares
    dollar_risk = sl_pips * pip_value * volume

    print(f"Saldo: ${balance:.2f}")
    print(f"Risco: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Risco real: ${dollar_risk:.2f}")

# Uso
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Dica 3: Alocação de risco entre múltiplas posições**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Aloca o risco total entre múltiplas posições."""
    # Divide o risco igualmente
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Uso
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Cada posição arrisca 2% (6% / 3 posições)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Veja também

- [calculate_required_margin](calculate_required_margin.md) - Calcular a margem para a posição
- [can_open_position](can_open_position.md) - Verificar se a posição pode ser aberta
- [get_balance](../2.%20Account_Properties/get_balance.md) - Obter o saldo da conta
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - Obter os parâmetros do símbolo
