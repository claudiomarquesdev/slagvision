"""
Slag groups configuration.
Each group defines:
  - name: human-readable name
  - description: what this slag type indicates
  - color_visual: approximate visual appearance
  - hsv_rules: list of HSV range rules (any rule matching → group matches)
  - estimated_composition: chemical estimates from literature
      each key has {min, max} in percentage (%)
  - basicity_range: (CaO/SiO2) range
"""

SLAG_GROUPS: dict = {
    "A": {
        "name": "Esverdeada / Silicatada",
        "description": (
            "Escória com alto teor de SiO₂ e baixa basicidade. "
            "Presença de sulfetos pode gerar tonalidade azul-esverdeada. "
            "Frequente quando há excesso de sílica na carga."
        ),
        "color_visual": "#4a8c55",
        "hsv_rules": [
            # Hue verde/azul-verde, saturação e valor moderados
            {"h_min": 60,  "h_max": 150, "s_min": 40, "s_max": 255, "v_min": 40, "v_max": 200},
        ],
        "estimated_composition": {
            "SiO2":     {"min": 36.0, "max": 42.0, "unit": "%"},
            "CaO":      {"min": 30.0, "max": 36.0, "unit": "%"},
            "Al2O3":    {"min": 10.0, "max": 16.0, "unit": "%"},
            "MgO":      {"min": 5.0,  "max": 10.0, "unit": "%"},
            "FeO":      {"min": 0.1,  "max": 0.5,  "unit": "%"},
            "MnO":      {"min": 1.0,  "max": 3.0,  "unit": "%"},
            "S":        {"min": 1.0,  "max": 2.0,  "unit": "%"},
        },
        "basicity_range": {"min": 0.75, "max": 1.0},
    },
    "B": {
        "name": "Equilibrada / Normal",
        "description": (
            "Escória de processo estável, basicidade controlada. "
            "Coloração cinza-esverdeada, superfície opaca. "
            "Indica operação regular do alto-forno."
        ),
        "color_visual": "#7a9070",
        "hsv_rules": [
            # Hue verde-amarelado, saturação baixa-média (cinza-esverdeado)
            {"h_min": 40, "h_max": 95, "s_min": 10, "s_max": 100, "v_min": 60, "v_max": 180},
        ],
        "estimated_composition": {
            "SiO2":     {"min": 32.0, "max": 38.0, "unit": "%"},
            "CaO":      {"min": 38.0, "max": 44.0, "unit": "%"},
            "Al2O3":    {"min": 10.0, "max": 16.0, "unit": "%"},
            "MgO":      {"min": 6.0,  "max": 12.0, "unit": "%"},
            "FeO":      {"min": 0.3,  "max": 1.0,  "unit": "%"},
            "MnO":      {"min": 0.5,  "max": 2.0,  "unit": "%"},
            "S":        {"min": 0.5,  "max": 1.5,  "unit": "%"},
        },
        "basicity_range": {"min": 1.0, "max": 1.3},
    },
    "C": {
        "name": "Âmbar / Oxidada",
        "description": (
            "Presença elevada de óxidos de Mn e Fe, oxidação parcial. "
            "Coloração amarelo-mel a âmbar. "
            "Pode indicar variação no processo de fundição."
        ),
        "color_visual": "#c8a83a",
        "hsv_rules": [
            # Hue amarelo/âmbar
            {"h_min": 15, "h_max": 45, "s_min": 60, "s_max": 255, "v_min": 80, "v_max": 220},
        ],
        "estimated_composition": {
            "SiO2":     {"min": 30.0, "max": 36.0, "unit": "%"},
            "CaO":      {"min": 35.0, "max": 42.0, "unit": "%"},
            "Al2O3":    {"min": 10.0, "max": 18.0, "unit": "%"},
            "MgO":      {"min": 5.0,  "max": 10.0, "unit": "%"},
            "FeO":      {"min": 1.0,  "max": 5.0,  "unit": "%"},
            "MnO":      {"min": 3.0,  "max": 8.0,  "unit": "%"},
            "S":        {"min": 0.3,  "max": 1.0,  "unit": "%"},
        },
        "basicity_range": {"min": 1.0, "max": 1.4},
    },
    "D": {
        "name": "Escura / Alto-forno Frio",
        "description": (
            "Alto FeO primário (20–30% no gusa primário), temperatura baixa. "
            "Coloração preta a marrom muito escuro. "
            "Indicativo de desequilíbrio térmico no alto-forno."
        ),
        "color_visual": "#2e2420",
        "hsv_rules": [
            # Qualquer hue com valor muito baixo (escuro)
            {"h_min": 0, "h_max": 180, "s_min": 0, "s_max": 255, "v_min": 0, "v_max": 60},
        ],
        "estimated_composition": {
            "SiO2":     {"min": 28.0, "max": 35.0, "unit": "%"},
            "CaO":      {"min": 34.0, "max": 40.0, "unit": "%"},
            "Al2O3":    {"min": 8.0,  "max": 14.0, "unit": "%"},
            "MgO":      {"min": 4.0,  "max": 9.0,  "unit": "%"},
            "FeO":      {"min": 5.0,  "max": 25.0, "unit": "%"},
            "MnO":      {"min": 1.0,  "max": 5.0,  "unit": "%"},
            "S":        {"min": 0.5,  "max": 2.0,  "unit": "%"},
        },
        "basicity_range": {"min": 0.9, "max": 1.2},
    },
    "E": {
        "name": "Clara / Básica",
        "description": (
            "Excesso de CaO (calcário), alta basicidade, baixo SiO₂. "
            "Coloração branca, creme ou bege. "
            "Pode indicar excesso de fundente na carga."
        ),
        "color_visual": "#e8dfc8",
        "hsv_rules": [
            # Baixa saturação + valor alto (claro/acinzentado)
            {"h_min": 0, "h_max": 180, "s_min": 0, "s_max": 40, "v_min": 160, "v_max": 255},
            # Creme/bege (hue baixo, saturação baixa-média, valor alto)
            {"h_min": 10, "h_max": 40, "s_min": 10, "s_max": 80, "v_min": 180, "v_max": 255},
        ],
        "basicity_range": {"min": 1.3, "max": 2.0},
        "estimated_composition": {
            "SiO2":     {"min": 26.0, "max": 33.0, "unit": "%"},
            "CaO":      {"min": 44.0, "max": 52.0, "unit": "%"},
            "Al2O3":    {"min": 8.0,  "max": 14.0, "unit": "%"},
            "MgO":      {"min": 7.0,  "max": 14.0, "unit": "%"},
            "FeO":      {"min": 0.1,  "max": 0.5,  "unit": "%"},
            "MnO":      {"min": 0.5,  "max": 1.5,  "unit": "%"},
            "S":        {"min": 0.5,  "max": 1.0,  "unit": "%"},
        },
    },
}

# Fallback group when no rule matches
UNKNOWN_GROUP = {
    "id": "UNKNOWN",
    "name": "Não Classificada",
    "description": "A cor da escória não se enquadrou em nenhum grupo pré-definido. Revise o ROI ou calibre os grupos.",
    "color_visual": "#888888",
    "estimated_composition": {},
    "basicity_range": {"min": 0.0, "max": 0.0},
}
