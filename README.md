# SlagVision

Plataforma de **visão computacional** para análise e classificação de escórias de alto-forno (ferro gusa). Analisa imagens de escória via OpenCV, classifica o grupo (A–E) pela cor dominante do ROI selecionado, e exibe estimativas de composição química. Suporte futuro a machine learning com retroalimentação de resultados laboratoriais.

---

## Estrutura

```
slagvision/
├── backend/     # Python + FastAPI + OpenCV + MongoDB
└── frontend/    # Next.js + Tailwind CSS
```

---

## Pré-requisitos

- Python ≥ 3.10
- Node.js ≥ 18
- [MongoDB Community](https://www.mongodb.com/try/download/community) rodando localmente (porta 27017)

---

## Backend — Setup

```bash
cd backend

# 1. Criar e ativar ambiente virtual
python -m venv .venv
.venv\Scripts\activate      # Windows
# ou: source .venv/bin/activate  # Linux/Mac

# 2. Instalar dependências
pip install -r requirements.txt

# 3. Iniciar a API
uvicorn main:app --reload --port 8000
```

A API estará disponível em: http://localhost:8000  
Documentação interativa: http://localhost:8000/docs

### Rodar testes (backend)
```bash
cd backend
pytest tests/ -v
```

---

## Frontend — Setup

```bash
cd frontend

# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento
npm run dev
```

A aplicação estará em: http://localhost:3000

---

## Páginas

| Rota | Descrição |
|------|-----------|
| `/` | Upload de imagem + seleção de ROI + análise |
| `/analysis/[id]` | Resultado completo + confirmar resultado laboratorial |
| `/dashboard` | Sessão diária com lista de análises e estatísticas |

---

## API Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/api/analyze` | Envia imagem + ROI, retorna análise |
| `GET` | `/api/analyses` | Lista análises (filtro por data) |
| `GET` | `/api/analyses/{id}` | Detalhe de uma análise |
| `PATCH` | `/api/analyses/{id}/confirm` | Registra resultado laboratorial real |
| `GET` | `/uploads/{filename}` | Serve a imagem salva |

---

## Grupos de Escória

| Grupo | Nome | Aparência Visual |
|-------|------|-----------------|
| A | Esverdeada / Silicatada | Verde a azul-esverdeado |
| B | Equilibrada / Normal | Cinza-esverdeado, opaco |
| C | Âmbar / Oxidada | Amarelo mel a âmbar |
| D | Escura / Alto-forno Frio | Preto a marrom muito escuro |
| E | Clara / Básica | Branco, creme, bege |

---

## Roadmap

- [x] Phase 1 — Backend Python/FastAPI com OpenCV
- [x] Phase 2 — Frontend Next.js com Tailwind
- [ ] Phase 3 — ML: treinar modelo com resultados laboratoriais confirmados
- [ ] Phase 4 — App mobile (React Native / Expo)
