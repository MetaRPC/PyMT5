# Obter spread (`get_spread`)

> **Método Sugar:** Retorna o spread atual (ASK - BID) em unidades de preço.

**Informações da API:**

* **Método:** `sugar.get_spread(symbol)`
* **Retorna:** spread como `float` (em unidades de preço, não em pips)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Entrada / Saída

| Entrada | Tipo | Descrição |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Símbolo de trading (por exemplo, "EURUSD"). Usa default_symbol se None |

| Saída | Tipo | Descrição |
|--------|------|-------------|
| `spread` | `float` | Spread atual (ASK - BID) em unidades de preço |

---

## 🏛️ Essencial

* **O que é:** Spread = ASK - BID, a taxa do broker por trade.
* **Por que você precisa dele:** avaliar os custos de trading, escolher momentos de spread baixo.
* **Fórmula:** Spread (pips) = (ASK - BID) × 10000 (para EURUSD)

---

## ⚡ Nos bastidores

```
MT5Sugar.get_spread(symbol)
    ↓ chama
MT5Service.get_symbol_tick(symbol)
    ↓ chama
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Cálculo:** a camada Sugar calcula `tick.ask - tick.bid`

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Quando usar

**Análise de custos** - Entender as taxas de trading

**Momento das operações** - Escolher períodos de spread baixo

**Comparação de brokers** - Comparar custos de execução

**Scalping** - Crítico para estratégias de curto prazo

**Cálculo de risco** - Incluir o spread no P/L

---

## 🔗 Exemplos de uso

### 1) Verificar o spread atual

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Converter para pips

print(f"Spread do EURUSD: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Saída: Spread (pips): 1.2
```

---

### 2) Aguardar um spread baixo antes de operar

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Bom spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread muito alto: {spread_pips:.1f} pips - aguardando")
```

---

### 3) Calcular o preço de break-even

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Após comprar no ASK, o preço precisa subir pelo spread para empatar
breakeven = ask + spread

print(f"Entrada (ASK): {ask:.5f}")
print(f"Spread:        {spread:.5f}")
print(f"Break-even:    {breakeven:.5f}")
print(f"Deve mover:    {spread * 10000:.1f} pips para lucrar")
```

---

## Métodos relacionados

**Métodos de preço:**

* `get_bid()` - Preço BID
* `get_ask()` - Preço ASK
* `get_price_info()` - Dados de preço completos, incluindo o spread
* `get_symbol_info()` - Parâmetros do símbolo, incluindo o spread típico

**Cálculo manual:**

```python
# O método retorna isto automaticamente:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Ou use get_spread() diretamente:
spread = await sugar.get_spread("EURUSD")
```

---

## Armadilhas comuns

### 1) Confundir unidades de preço com pips

```python
# ERRADO - o spread está em unidades de preço, não em pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Errado! Mostra 0.00012, não 1.2

# CORRETO - converter para pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Não considerar o spread nos cálculos de lucro

```python
# ERRADO - ignorar o spread
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Não considera o spread!

# CORRETO - o spread já está incluído
# Ao comprar no ASK e vender no BID, o spread é um custo automático
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Inclui o custo do spread
```

---

## Dicas de especialista

1. **Varia conforme o horário** - O spread aumenta durante baixa liquidez (notícias, abertura/fechamento do mercado)

2. **Quanto menor, melhor** - Spread típico do EURUSD: 0,5-2 pips

3. **Custo oculto** - O spread é pago em cada trade, tanto na entrada quanto na saída

4. **Mata o scalping** - Spread alto torna o trading de curto prazo não lucrativo

5. **Use get_price_info()** - Obtenha BID, ASK e spread em uma só chamada

---

## 📚 Veja também

- [get_bid](get_bid.md) - Obter o preço BID
- [get_ask](get_ask.md) - Obter o preço ASK
- [get_price_info](get_price_info.md) - Obter BID, ASK e spread juntos
