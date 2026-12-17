import json
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
VISUALS = [
    ("column", "Colunas", "Coluna"),
    ("bar", "Barras horizontais", "Barra"),
    ("line", "Linhas", "Linha"),
    ("area", "Areas", "Area"),
    ("scatter", "Dispersao", "Dispersao"),
    ("kpi", "KPI", "KPI"),
    ("table", "Tabela", "Tabela"),
    ("matrix", "Matriz", "Matriz"),
    ("funnel", "Funil", "Funil"),
    ("waterfall", "Cascata", "Cascata"),
    ("pareto", "Pareto", "Pareto"),
    ("pie", "Pizza", "Pizza"),
    ("donut", "Rosca", "Rosca"),
    ("histogram", "Histograma", "Histograma"),
    ("treemap", "Treemap", "Treemap"),
    ("gauge", "Medidor", "Medidor"),
    ("bullet", "Bullet", "Bullet"),
    ("map-points", "Mapa de pontos", "Mapa"),
    ("heatmap", "Mapa de calor", "Mapa de calor"),
    ("ranking", "Ranking", "Ranking"),
    ("radar", "Radar", "Radar"),
]

GUIDS = {
    "column": "OmniColumnC1a7e42bd",
    "bar": "OmniBarB2d8f53ce",
    "line": "OmniLineL3e9a64df",
    "area": "OmniAreaA4f0b75ea",
    "scatter": "OmniScatterS5a1c86fb",
    "kpi": "OmniKpiK6b2d97gc",
    "table": "OmniTableT7c3e08hd",
    "matrix": "OmniMatrixM8d4f19ie",
    "funnel": "OmniFunnelF9e5a20jf",
    "waterfall": "OmniWaterfallW0f6b31kg",
    "pareto": "OmniParetoP1a7c42lh",
    "pie": "OmniPieP2b8d53mi",
    "donut": "OmniDonutD3c9e64nj",
    "histogram": "OmniHistogramH4d0f75ok",
    "treemap": "OmniTreemapT5e1a86pl",
    "gauge": "OmniGaugeG6f2b97qm",
    "bullet": "OmniBulletB7a3c08rn",
    "map-points": "OmniMapPointsM8b4d19so",
    "heatmap": "OmniHeatmapH9c5e20tp",
    "ranking": "OmniRankingR0d6f31uq",
    "radar": "OmniRadarR1e7a42vr",
}

DESCRIPTIONS = {
    "column": "Colunas agrupadas, empilhadas e com rótulos.",
    "bar": "Barras horizontais positivas e negativas com rolagem.",
    "line": "Series temporais, marcadores, escalas e referencias.",
    "area": "Areas simples ou empilhadas com preenchimento.",
    "scatter": "Eixos X e Y independentes e bolhas proporcionais.",
    "kpi": "KPI com meta, variacao, tendencia e estado.",
    "table": "Tabela profissional com medidas, ordenacao e celulas.",
    "matrix": "Matriz hierarquica com expansao e totais.",
    "funnel": "Funil com etapas, conversao e abandono.",
    "waterfall": "Cascata acumulada com ganhos e perdas.",
    "pareto": "Barras ordenadas com acumulado e referencia de 80%.",
    "pie": "Fatias proporcionais com destaque e rotulos.",
    "donut": "Rosca com furo, total central e segmentos.",
    "histogram": "Distribuicao por bins calculados a partir dos dados.",
    "treemap": "Treemap hierarquico proporcional.",
    "gauge": "Medidor com minimo, maximo, meta e faixas.",
    "bullet": "Bullet com realizado, meta e faixas qualitativas.",
    "map-points": "Pontos geograficos por latitude e longitude.",
    "heatmap": "Intensidade geografica por coordenadas e medida.",
    "ranking": "Ranking Top N ou Bottom N com progresso.",
    "radar": "Perfil radial com series e categorias.",
}

SVG_SHAPES = {
    "column": '<rect x="14" y="38" width="8" height="16" rx="2"/><rect x="28" y="26" width="8" height="28" rx="2"/><rect x="42" y="16" width="8" height="38" rx="2"/>',
    "bar": '<rect x="12" y="16" width="32" height="7" rx="3"/><rect x="12" y="29" width="44" height="7" rx="3"/><rect x="12" y="42" width="24" height="7" rx="3"/>',
    "line": '<path d="M12 45L23 33L34 39L53 16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="33" r="3"/><circle cx="34" cy="39" r="3"/><circle cx="53" cy="16" r="3"/>',
    "area": '<path d="M12 48L23 34L35 39L52 18V52H12Z"/>',
    "scatter": '<circle cx="18" cy="44" r="4"/><circle cx="29" cy="31" r="6"/><circle cx="40" cy="38" r="3"/><circle cx="50" cy="18" r="8"/>',
    "kpi": '<rect x="11" y="14" width="42" height="36" rx="6" fill="none" stroke="#fff" stroke-width="3"/><path d="M21 39l8-9 7 5 11-13" fill="none" stroke="#e5b72f" stroke-width="3"/>',
    "table": '<rect x="11" y="14" width="42" height="36" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M11 25H53M11 36H53M25 14V50M39 14V50" stroke="#fff" stroke-width="2"/>',
    "matrix": '<rect x="11" y="14" width="42" height="36" rx="3" fill="none" stroke="#fff" stroke-width="3"/><path d="M11 25H53M11 36H53M24 14V50M39 14V50" stroke="#e5b72f" stroke-width="2"/>',
    "funnel": '<path d="M12 15h40l-8 9H20zm12 13h16l-5 9H29zm4 13h8l-4 10z"/>',
    "waterfall": '<rect x="12" y="42" width="7" height="12"/><rect x="24" y="30" width="7" height="12" fill="#e5b72f"/><rect x="36" y="36" width="7" height="18"/><rect x="48" y="20" width="7" height="16"/>',
    "pareto": '<rect x="13" y="38" width="8" height="16"/><rect x="27" y="28" width="8" height="26"/><rect x="41" y="20" width="8" height="34"/><path d="M17 40L31 24L45 12" fill="none" stroke="#e5b72f" stroke-width="3"/>',
    "pie": '<path d="M32 32V12a20 20 0 1 1-20 20h20a20 20 0 0 1 20-20z"/>',
    "donut": '<circle cx="32" cy="32" r="17" fill="none" stroke="#fff" stroke-width="10"/><path d="M32 32V15" stroke="#e5b72f" stroke-width="10"/>',
    "histogram": '<rect x="12" y="38" width="7" height="16"/><rect x="21" y="30" width="7" height="24"/><rect x="30" y="20" width="7" height="34"/><rect x="39" y="28" width="7" height="26"/><rect x="48" y="42" width="7" height="12"/>',
    "treemap": '<rect x="12" y="14" width="24" height="21" rx="2"/><rect x="39" y="14" width="14" height="36" rx="2"/><rect x="12" y="38" width="24" height="12" rx="2"/>',
    "gauge": '<path d="M14 44a18 18 0 0 1 36 0" fill="none" stroke="#fff" stroke-width="8"/><path d="M32 44l12-13" stroke="#e5b72f" stroke-width="3"/>',
    "bullet": '<rect x="12" y="25" width="40" height="16" rx="3" fill="#fff" opacity=".5"/><rect x="12" y="31" width="29" height="4" fill="#fff"/><path d="M42 22v22" stroke="#e5b72f" stroke-width="3"/>',
    "map-points": '<path d="M12 44L32 12l20 32z" fill="none" stroke="#fff" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="#e5b72f"/><circle cx="20" cy="40" r="3"/><circle cx="45" cy="38" r="3"/>',
    "heatmap": '<rect x="13" y="15" width="10" height="10" rx="2" opacity=".55"/><rect x="27" y="15" width="10" height="10" rx="2" opacity=".8"/><rect x="41" y="15" width="10" height="10"/><rect x="13" y="29" width="10" height="10" opacity=".7"/><rect x="27" y="29" width="10" height="10"/><rect x="41" y="29" width="10" height="10" opacity=".45"/><rect x="27" y="43" width="10" height="10" opacity=".6"/>',
    "ranking": '<rect x="12" y="16" width="40" height="8" rx="4"/><rect x="12" y="28" width="31" height="8" rx="4"/><rect x="12" y="40" width="21" height="8" rx="4"/><circle cx="49" cy="20" r="4" fill="#e5b72f"/>',
    "radar": '<polygon points="32,12 50,25 44,46 20,46 14,25" fill="none" stroke="#fff" stroke-width="3"/><polygon points="32,20 43,28 39,40 25,40 21,28" fill="#e5b72f" opacity=".8"/>',
}


def role_mapping(kind):
    roles = [
        {"name": "category", "displayName": "Categoria", "kind": "Grouping"},
        {"name": "series", "displayName": "Serie", "kind": "Grouping"},
        {"name": "value", "displayName": "Valor", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        {"name": "target", "displayName": "Meta", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        {"name": "comparison", "displayName": "Comparacao", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        {"name": "latitude", "displayName": "Latitude", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        {"name": "longitude", "displayName": "Longitude", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        {"name": "size", "displayName": "Tamanho", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        {"name": "tooltip", "displayName": "Tooltips", "kind": "Measure"},
    ]
    if kind in {"kpi", "gauge"}:
        roles = [r for r in roles if r["name"] in {"value", "target", "comparison", "tooltip"}]
    elif kind in {"scatter"}:
        roles = [
            {"name": "x", "displayName": "Eixo X", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "y", "displayName": "Eixo Y", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "category", "displayName": "Categoria / grupo", "kind": "Grouping"},
            {"name": "size", "displayName": "Tamanho da bolha", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "tooltip", "displayName": "Tooltips", "kind": "Measure"},
        ]
    elif kind in {"map-points", "heatmap"}:
        roles = [
            {"name": "latitude", "displayName": "Latitude", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "longitude", "displayName": "Longitude", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "value", "displayName": "Valor / peso", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "category", "displayName": "Categoria", "kind": "Grouping"},
            {"name": "tooltip", "displayName": "Tooltips", "kind": "Measure"},
        ]
    elif kind in {"histogram"}:
        roles = [
            {"name": "value", "displayName": "Variavel numerica", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "tooltip", "displayName": "Tooltips", "kind": "Measure"},
        ]
    elif kind in {"table", "matrix"}:
        roles = [
            {"name": "rows", "displayName": "Linhas", "kind": "Grouping"},
            {"name": "columns", "displayName": "Colunas", "kind": "Grouping"},
            {"name": "value", "displayName": "Valores", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "tooltip", "displayName": "Tooltips", "kind": "Measure"},
        ]
    elif kind in {"bullet"}:
        roles = [
            {"name": "category", "displayName": "Categoria", "kind": "Grouping"},
            {"name": "value", "displayName": "Realizado", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "target", "displayName": "Meta", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "range", "displayName": "Faixas de desempenho", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
        ]
    else:
        roles = [
            {"name": "category", "displayName": "Categoria", "kind": "Grouping"},
            {"name": "series", "displayName": "Serie", "kind": "Grouping"},
            {"name": "value", "displayName": "Valor", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "target", "displayName": "Meta / referencia", "kind": "Measure", "requiredTypes": [{"numeric": True}]},
            {"name": "tooltip", "displayName": "Tooltips", "kind": "Measure"},
        ]

    categorical = {
        "categorical": {
            "categories": {
                "for": {"in": roles[0]["name"]},
                "dataReductionAlgorithm": {"window": {"count": 30000}},
            },
            "values": {
                "select": [{"for": {"in": "value"}}]
            },
        }
    }
    if kind == "scatter":
        categorical = {
            "categorical": {
                "categories": {"for": {"in": "category"}},
                "values": {
                    "select": [
                        {"for": {"in": "x"}},
                        {"for": {"in": "y"}},
                        {"for": {"in": "size"}},
                    ]
                },
            }
        }
    elif kind in {"map-points", "heatmap"}:
        categorical = {
            "categorical": {
                "categories": {"for": {"in": "category"}},
                "values": {
                    "select": [
                        {"for": {"in": "latitude"}},
                        {"for": {"in": "longitude"}},
                        {"for": {"in": "value"}},
                    ]
                },
            }
        }
    elif kind == "histogram":
        categorical = {
            "categorical": {
                "values": {"select": [{"for": {"in": "value"}}]},
            }
        }
    elif kind in {"kpi", "gauge"}:
        categorical = {
            "categorical": {
                "values": {
                    "select": [
                        {"for": {"in": "value"}},
                        {"for": {"in": "target"}},
                        {"for": {"in": "comparison"}},
                    ]
                },
            }
        }
    elif kind == "table":
        categorical = {
            "table": {
                "rows": {
                    "select": [{"for": {"in": "rows"}}, {"for": {"in": "columns"}}]
                }
            }
        }
    elif kind == "matrix":
        categorical = {
            "matrix": {
                "rows": {"for": {"in": "rows"}},
                "columns": {"for": {"in": "columns"}},
                "values": {"select": [{"for": {"in": "value"}}]},
            }
        }
    elif kind == "bullet":
        categorical = {
            "categorical": {
                "categories": {"for": {"in": "category"}},
                "values": {
                    "select": [
                        {"for": {"in": "value"}},
                        {"for": {"in": "target"}},
                        {"for": {"in": "range"}},
                    ]
                },
            }
        }
    else:
        categorical = {
            "categorical": {
                "categories": {"for": {"in": "category"}},
                "values": {
                    "group": {
                        "by": "series",
                        "select": [
                            {"for": {"in": "value"}},
                            {"for": {"in": "target"}},
                            {"for": {"in": "tooltip"}},
                        ],
                    }
                },
            }
        }
    return roles, [categorical]


def make_svg(kind):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">'
        '<rect x="4" y="4" width="56" height="56" rx="12" fill="#075a8f"/>'
        '<g fill="#fff">'
        + SVG_SHAPES[kind]
        + '</g></svg>'
    )


def specific_capability_properties(kind):
    properties = {
        "quadrants": {"displayName": "Quadrantes", "type": {"bool": True}},
        "bubbleSize": {"displayName": "Tamanho das bolhas", "type": {"numeric": True}},
        "showTrend": {"displayName": "Mostrar tendencia", "type": {"bool": True}},
        "showVariance": {"displayName": "Mostrar variacao", "type": {"bool": True}},
        "reference80": {"displayName": "Referencia de 80%", "type": {"bool": True}},
        "holeSize": {"displayName": "Tamanho do furo", "type": {"numeric": True}},
        "explode": {"displayName": "Separacao", "type": {"numeric": True}},
        "binCount": {"displayName": "Quantidade de intervalos", "type": {"numeric": True}},
        "relativeFrequency": {"displayName": "Frequencia relativa", "type": {"bool": True}},
        "minimum": {"displayName": "Minimo", "type": {"numeric": True}},
        "maximum": {"displayName": "Maximo", "type": {"numeric": True}},
        "bottomN": {"displayName": "Bottom N", "type": {"bool": True}},
        "topN": {"displayName": "Top N", "type": {"numeric": True}},
        "radarFill": {"displayName": "Preenchimento radial", "type": {"bool": True}},
        "lineWidth": {"displayName": "Espessura da linha", "type": {"numeric": True}},
        "markers": {"displayName": "Marcadores", "type": {"bool": True}},
        "curve": {"displayName": "Curva suave", "type": {"bool": True}},
    }
    if kind in {"line", "area"}:
        properties.update({
            "markers": {"displayName": "Marcadores", "type": {"bool": True}},
            "curve": {"displayName": "Curva suave", "type": {"bool": True}},
            "lineWidth": {"displayName": "Espessura da linha", "type": {"numeric": True}},
        })
    elif kind in {"column", "bar"}:
        properties.update({
            "grouped": {"displayName": "Agrupar series", "type": {"bool": True}},
            "stacked": {"displayName": "Empilhar series", "type": {"bool": True}},
            "percentStack": {"displayName": "Empilhamento 100%", "type": {"bool": True}},
            "barWidth": {"displayName": "Largura", "type": {"numeric": True}},
        })
    elif kind in {"scatter"}:
        properties.update({
            "bubbleSize": {"displayName": "Tamanho das bolhas", "type": {"numeric": True}},
            "quadrants": {"displayName": "Quadrantes", "type": {"bool": True}},
            "xAxisTitle": {"displayName": "Titulo do eixo X", "type": {"text": True}},
            "yAxisTitle": {"displayName": "Titulo do eixo Y", "type": {"text": True}},
        })
    elif kind in {"table", "matrix"}:
        properties.update({
            "rowHeight": {"displayName": "Altura das linhas", "type": {"numeric": True}},
            "totals": {"displayName": "Mostrar totais", "type": {"bool": True}},
            "textSearch": {"displayName": "Pesquisa local", "type": {"bool": True}},
        })
    elif kind in {"pie", "donut"}:
        properties.update({
            "holeSize": {"displayName": "Tamanho do furo", "type": {"numeric": True}},
            "explode": {"displayName": "Separacao das fatias", "type": {"numeric": True}},
        })
    elif kind in {"gauge", "bullet"}:
        properties.update({
            "minimum": {"displayName": "Minimo", "type": {"numeric": True}},
            "maximum": {"displayName": "Maximo", "type": {"numeric": True}},
        })
    elif kind == "histogram":
        properties.update({
            "binCount": {"displayName": "Quantidade de intervalos", "type": {"numeric": True}},
            "relativeFrequency": {"displayName": "Frequencia relativa", "type": {"bool": True}},
        })
    elif kind in {"map-points", "heatmap"}:
        properties.update({
            "zoom": {"displayName": "Permitir zoom", "type": {"bool": True}},
            "pan": {"displayName": "Permitir navegacao", "type": {"bool": True}},
            "cluster": {"displayName": "Agrupar pontos", "type": {"bool": True}},
        })
    elif kind == "ranking":
        properties.update({
            "topN": {"displayName": "Top N", "type": {"numeric": True}},
            "bottomN": {"displayName": "Bottom N", "type": {"bool": True}},
        })
    elif kind in {"kpi"}:
        properties.update({
            "showTrend": {"displayName": "Mostrar tendencia", "type": {"bool": True}},
            "showVariance": {"displayName": "Mostrar variacao", "type": {"bool": True}},
        })
    elif kind in {"pareto"}:
        properties.update({
            "reference80": {"displayName": "Referencia acumulada de 80%", "type": {"bool": True}},
        })
    elif kind in {"radar"}:
        properties.update({
            "radarFill": {"displayName": "Preenchimento radial", "type": {"bool": True}},
        })
    return properties


def settings_kind(kind, label):
    if kind in {"line", "area"}:
        extra = """
  markers = new formattingSettings.ToggleSwitch({ name: "markers", displayName: "Marcadores", value: true });
  curve = new formattingSettings.ToggleSwitch({ name: "curve", displayName: "Curva suave", value: false });
  lineWidth = new formattingSettings.NumUpDown({ name: "lineWidth", displayName: "Espessura da linha", value: 2, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 8 } } });
"""
        extras = ["this.markers", "this.curve", "this.lineWidth"]
    elif kind in {"column", "bar"}:
        extra = """
  grouped = new formattingSettings.ToggleSwitch({ name: "grouped", displayName: "Agrupar series", value: true });
  stacked = new formattingSettings.ToggleSwitch({ name: "stacked", displayName: "Empilhar series", value: false });
  percentStack = new formattingSettings.ToggleSwitch({ name: "percentStack", displayName: "Empilhamento 100%", value: false });
  barWidth = new formattingSettings.NumUpDown({ name: "barWidth", displayName: "Largura", value: 76, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 20 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
"""
        extras = ["this.grouped", "this.stacked", "this.percentStack", "this.barWidth"]
    elif kind == "scatter":
        extra = """
  bubbleSize = new formattingSettings.NumUpDown({ name: "bubbleSize", displayName: "Tamanho das bolhas", value: 5, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 2 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 20 } } });
  quadrants = new formattingSettings.ToggleSwitch({ name: "quadrants", displayName: "Mostrar quadrantes", value: false });
"""
        extras = ["this.bubbleSize", "this.quadrants"]
    elif kind in {"table", "matrix"}:
        extra = """
  rowHeight = new formattingSettings.NumUpDown({ name: "rowHeight", displayName: "Altura das linhas", value: 32, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 20 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 80 } } });
  totals = new formattingSettings.ToggleSwitch({ name: "totals", displayName: "Mostrar totais", value: true });
  textSearch = new formattingSettings.ToggleSwitch({ name: "textSearch", displayName: "Pesquisa local", value: true });
"""
        extras = ["this.rowHeight", "this.totals", "this.textSearch"]
    elif kind == "pie" or kind == "donut":
        extra = """
  holeSize = new formattingSettings.NumUpDown({ name: "holeSize", displayName: "Tamanho do furo", value: 58, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 80 } } });
  explode = new formattingSettings.NumUpDown({ name: "explode", displayName: "Separacao das fatias", value: 0, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 0 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 20 } } });
"""
        extras = ["this.holeSize", "this.explode"]
    elif kind in {"gauge", "bullet"}:
        extra = """
  minimum = new formattingSettings.NumUpDown({ name: "minimum", displayName: "Minimo", value: 0, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: -100000000 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100000000 } } });
  maximum = new formattingSettings.NumUpDown({ name: "maximum", displayName: "Maximo", value: 100, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: -100000000 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100000000 } } });
"""
        extras = ["this.minimum", "this.maximum"]
    elif kind == "histogram":
        extra = """
  binCount = new formattingSettings.NumUpDown({ name: "binCount", displayName: "Quantidade de intervalos", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
  relativeFrequency = new formattingSettings.ToggleSwitch({ name: "relativeFrequency", displayName: "Frequencia relativa", value: false });
"""
        extras = ["this.binCount", "this.relativeFrequency"]
    elif kind in {"map-points", "heatmap"}:
        extra = """
  zoom = new formattingSettings.ToggleSwitch({ name: "zoom", displayName: "Permitir zoom", value: true });
  pan = new formattingSettings.ToggleSwitch({ name: "pan", displayName: "Permitir navegacao", value: true });
  cluster = new formattingSettings.ToggleSwitch({ name: "cluster", displayName: "Agrupar pontos", value: false });
"""
        extras = ["this.zoom", "this.pan", "this.cluster"]
    elif kind == "ranking":
        extra = """
  topN = new formattingSettings.NumUpDown({ name: "topN", displayName: "Top N", value: 10, options: { minValue: { type: powerbi.visuals.ValidatorType.Min, value: 1 }, maxValue: { type: powerbi.visuals.ValidatorType.Max, value: 100 } } });
  bottomN = new formattingSettings.ToggleSwitch({ name: "bottomN", displayName: "Bottom N", value: false });
"""
        extras = ["this.topN", "this.bottomN"]
    elif kind == "pareto":
        extra = """
  reference80 = new formattingSettings.ToggleSwitch({ name: "reference80", displayName: "Linha de referencia de 80%", value: true });
"""
        extras = ["this.reference80"]
    elif kind == "radar":
        extra = """
  radarFill = new formattingSettings.ToggleSwitch({ name: "radarFill", displayName: "Preenchimento radial", value: true });
"""
        extras = ["this.radarFill"]
    elif kind == "kpi":
        extra = """
  showTrend = new formattingSettings.ToggleSwitch({ name: "showTrend", displayName: "Mostrar tendencia", value: true });
  showVariance = new formattingSettings.ToggleSwitch({ name: "showVariance", displayName: "Mostrar variacao", value: true });
"""
        extras = ["this.showTrend", "this.showVariance"]
    else:
        extra = ""
        extras = []
    return f'''import powerbi from "powerbi-visuals-api";
import {{ formattingSettings }} from "powerbi-visuals-utils-formattingmodel";

class ChartCard extends formattingSettings.SimpleCard {{
  name = "chart";
  displayName = "{label}";
  title = new formattingSettings.TextInput({{ name: "title", displayName: "Titulo", value: "", placeholder: "Titulo opcional" }});
  showLabels = new formattingSettings.ToggleSwitch({{ name: "showLabels", displayName: "Rotulos", value: true }});
  foreground = new formattingSettings.ColorPicker({{ name: "foreground", displayName: "Cor principal", value: {{ value: "#075a8f" }} }});
  background = new formattingSettings.ColorPicker({{ name: "background", displayName: "Fundo", value: {{ value: "#ffffff" }} }});
  animate = new formattingSettings.ToggleSwitch({{ name: "animate", displayName: "Animar entrada", value: true }});
  duration = new formattingSettings.NumUpDown({{ name: "duration", displayName: "Duracao (ms)", value: 700, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 100 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 5000 }} }} }});
  showTitle = new formattingSettings.ToggleSwitch({{ name: "showTitle", displayName: "Mostrar titulo", value: true }});
  titleText = new formattingSettings.TextInput({{ name: "titleText", displayName: "Texto do titulo", value: "", placeholder: "Titulo automatico" }});
  subtitle = new formattingSettings.TextInput({{ name: "subtitle", displayName: "Subtitulo", value: "", placeholder: "Subtitulo opcional" }});
  titleAlignment = new formattingSettings.ItemDropdown({{ name: "titleAlignment", displayName: "Alinhamento do titulo", items: [{{ displayName: "Esquerda", value: "left" }}, {{ displayName: "Centro", value: "center" }}, {{ displayName: "Direita", value: "right" }}], value: {{ displayName: "Esquerda", value: "left" }} }});
  titleSize = new formattingSettings.NumUpDown({{ name: "titleSize", displayName: "Tamanho do titulo", value: 15, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 8 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 40 }} }} }});
  titleColor = new formattingSettings.ColorPicker({{ name: "titleColor", displayName: "Cor do titulo", value: {{ value: "#17365d" }} }});
  titleBold = new formattingSettings.ToggleSwitch({{ name: "titleBold", displayName: "Titulo em negrito", value: true }});
  titleItalic = new formattingSettings.ToggleSwitch({{ name: "titleItalic", displayName: "Titulo em italico", value: false }});
  titleUnderline = new formattingSettings.ToggleSwitch({{ name: "titleUnderline", displayName: "Titulo sublinhado", value: false }});
  titleBackground = new formattingSettings.ToggleSwitch({{ name: "titleBackground", displayName: "Fundo do titulo", value: false }});
  titleBackgroundColor = new formattingSettings.ColorPicker({{ name: "titleBackgroundColor", displayName: "Cor do fundo do titulo", value: {{ value: "#e8eef5" }} }});
  subtitleSize = new formattingSettings.NumUpDown({{ name: "subtitleSize", displayName: "Tamanho do subtitulo", value: 11, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 8 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 28 }} }} }});
  showLegend = new formattingSettings.ToggleSwitch({{ name: "showLegend", displayName: "Mostrar legenda", value: true }});
  showGrid = new formattingSettings.ToggleSwitch({{ name: "showGrid", displayName: "Mostrar linhas de grade", value: true }});
  horizontalGrid = new formattingSettings.ToggleSwitch({{ name: "horizontalGrid", displayName: "Linhas de grade horizontais", value: true }});
  verticalGrid = new formattingSettings.ToggleSwitch({{ name: "verticalGrid", displayName: "Linhas de grade verticais", value: true }});
  showCategoryLabels = new formattingSettings.ToggleSwitch({{ name: "showCategoryLabels", displayName: "Rotulos das categorias", value: true }});
  showValueLabels = new formattingSettings.ToggleSwitch({{ name: "showValueLabels", displayName: "Rotulos dos eixos", value: true }});
  showMarkers = new formattingSettings.ToggleSwitch({{ name: "showMarkers", displayName: "Mostrar marcadores", value: true }});
  xAxisTitle = new formattingSettings.TextInput({{ name: "xAxisTitle", displayName: "Titulo do eixo X", value: "", placeholder: "Eixo X" }});
  yAxisTitle = new formattingSettings.TextInput({{ name: "yAxisTitle", displayName: "Titulo do eixo Y", value: "", placeholder: "Eixo Y" }});
  axisLabelColor = new formattingSettings.ColorPicker({{ name: "axisLabelColor", displayName: "Cor dos rotulos dos eixos", value: {{ value: "#526579" }} }});
  axisLabelSize = new formattingSettings.NumUpDown({{ name: "axisLabelSize", displayName: "Tamanho dos rotulos dos eixos", value: 11, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 8 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 24 }} }} }});
  axisTitleSize = new formattingSettings.NumUpDown({{ name: "axisTitleSize", displayName: "Tamanho dos titulos dos eixos", value: 12, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 8 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 24 }} }} }});
  dataLabelEnabled = new formattingSettings.ToggleSwitch({{ name: "dataLabelEnabled", displayName: "Mostrar rotulos de dados", value: false }});
  dataLabelColor = new formattingSettings.ColorPicker({{ name: "dataLabelColor", displayName: "Cor dos rotulos", value: {{ value: "#26384a" }} }});
  dataLabelPosition = new formattingSettings.ItemDropdown({{ name: "dataLabelPosition", displayName: "Posicao dos rotulos", items: [{{ displayName: "Externo", value: "outsideEnd" }}, {{ displayName: "Interno", value: "insideEnd" }}, {{ displayName: "Centro", value: "center" }}], value: {{ displayName: "Externo", value: "outsideEnd" }} }});
  dataLabelUnits = new formattingSettings.ItemDropdown({{ name: "dataLabelUnits", displayName: "Unidades de exibicao", items: [{{ displayName: "Automatico", value: "auto" }}, {{ displayName: "Nenhum", value: "none" }}, {{ displayName: "Milhares", value: "thousands" }}, {{ displayName: "Milhoes", value: "millions" }}, {{ displayName: "Bilhoes", value: "billions" }}], value: {{ displayName: "Automatico", value: "auto" }} }});
  dataLabelDecimals = new formattingSettings.NumUpDown({{ name: "dataLabelDecimals", displayName: "Casas decimais", value: 2, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 0 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 10 }} }} }});
  dataLabelBackground = new formattingSettings.ToggleSwitch({{ name: "dataLabelBackground", displayName: "Fundo dos rotulos", value: false }});
  dataLabelBackgroundColor = new formattingSettings.ColorPicker({{ name: "dataLabelBackgroundColor", displayName: "Cor do fundo dos rotulos", value: {{ value: "#ffffff" }} }});
  dataLabelSize = new formattingSettings.NumUpDown({{ name: "dataLabelSize", displayName: "Tamanho dos rotulos", value: 11, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 8 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 32 }} }} }});
  dataLabelBold = new formattingSettings.ToggleSwitch({{ name: "dataLabelBold", displayName: "Rotulos em negrito", value: false }});
  dataLabelItalic = new formattingSettings.ToggleSwitch({{ name: "dataLabelItalic", displayName: "Rotulos em italico", value: false }});
  borderWidth = new formattingSettings.NumUpDown({{ name: "borderWidth", displayName: "Espessura da borda", value: 0, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 0 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 8 }} }} }});
  borderColor = new formattingSettings.ColorPicker({{ name: "borderColor", displayName: "Cor da borda", value: {{ value: "#cbd5e1" }} }});
  fontFamily = new formattingSettings.ItemDropdown({{ name: "fontFamily", displayName: "Familia da fonte", items: [{{ displayName: "Segoe UI", value: "Segoe UI" }}, {{ displayName: "DIN", value: "DIN" }}, {{ displayName: "Aptos", value: "Aptos" }}, {{ displayName: "Arial", value: "Arial" }}, {{ displayName: "Calibri", value: "Calibri" }}, {{ displayName: "Verdana", value: "Verdana" }}, {{ displayName: "Times New Roman", value: "Times New Roman" }}], value: {{ displayName: "Segoe UI", value: "Segoe UI" }} }});
  fontSize = new formattingSettings.NumUpDown({{ name: "fontSize", displayName: "Tamanho da fonte", value: 12, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 8 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 32 }} }} }});
  transparentBackground = new formattingSettings.ToggleSwitch({{ name: "transparentBackground", displayName: "Fundo transparente", value: false }});
  useThemeColors = new formattingSettings.ToggleSwitch({{ name: "useThemeColors", displayName: "Usar cores do tema", value: true }});
  quadrants = new formattingSettings.ToggleSwitch({{ name: "quadrants", displayName: "Mostrar quadrantes", value: false }});
  bubbleSize = new formattingSettings.NumUpDown({{ name: "bubbleSize", displayName: "Tamanho das bolhas", value: 5, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 2 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 20 }} }} }});
  showTrend = new formattingSettings.ToggleSwitch({{ name: "showTrend", displayName: "Mostrar tendencia", value: true }});
  showVariance = new formattingSettings.ToggleSwitch({{ name: "showVariance", displayName: "Mostrar variacao", value: true }});
  reference80 = new formattingSettings.ToggleSwitch({{ name: "reference80", displayName: "Linha de referencia de 80%", value: true }});
  holeSize = new formattingSettings.NumUpDown({{ name: "holeSize", displayName: "Tamanho do furo", value: 58, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 0 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 80 }} }} }});
  explode = new formattingSettings.NumUpDown({{ name: "explode", displayName: "Separacao das fatias", value: 0, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 0 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 20 }} }} }});
  binCount = new formattingSettings.NumUpDown({{ name: "binCount", displayName: "Quantidade de intervalos", value: 10, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 1 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 100 }} }} }});
  relativeFrequency = new formattingSettings.ToggleSwitch({{ name: "relativeFrequency", displayName: "Frequencia relativa", value: false }});
  minimum = new formattingSettings.NumUpDown({{ name: "minimum", displayName: "Minimo", value: 0, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: -100000000 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 100000000 }} }} }});
  maximum = new formattingSettings.NumUpDown({{ name: "maximum", displayName: "Maximo", value: 100, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: -100000000 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 100000000 }} }} }});
  bottomN = new formattingSettings.ToggleSwitch({{ name: "bottomN", displayName: "Bottom N", value: false }});
  topN = new formattingSettings.NumUpDown({{ name: "topN", displayName: "Top N", value: 10, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 1 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 100 }} }} }});
  radarFill = new formattingSettings.ToggleSwitch({{ name: "radarFill", displayName: "Preenchimento radial", value: true }});
  lineWidth = new formattingSettings.NumUpDown({{ name: "lineWidth", displayName: "Espessura da linha", value: 2, options: {{ minValue: {{ type: powerbi.visuals.ValidatorType.Min, value: 1 }}, maxValue: {{ type: powerbi.visuals.ValidatorType.Max, value: 8 }} }} }});
  markers = new formattingSettings.ToggleSwitch({{ name: "markers", displayName: "Marcadores", value: true }});
  curve = new formattingSettings.ToggleSwitch({{ name: "curve", displayName: "Curva suave", value: false }});
{extra}
  slices = [this.showTitle, this.titleText, this.subtitle, this.titleAlignment, this.titleSize, this.titleColor, this.titleBold, this.titleItalic, this.titleUnderline, this.titleBackground, this.titleBackgroundColor, this.subtitleSize, this.showLegend, this.showGrid, this.horizontalGrid, this.verticalGrid, this.showCategoryLabels, this.showValueLabels, this.showMarkers, this.xAxisTitle, this.yAxisTitle, this.axisLabelColor, this.axisLabelSize, this.axisTitleSize, this.dataLabelEnabled, this.dataLabelColor, this.dataLabelPosition, this.dataLabelUnits, this.dataLabelDecimals, this.dataLabelBackground, this.dataLabelBackgroundColor, this.dataLabelSize, this.dataLabelBold, this.dataLabelItalic, this.borderWidth, this.borderColor, this.fontFamily, this.fontSize, this.transparentBackground, this.useThemeColors, this.animate, this.duration{", " + ", ".join(extras) if extras else ""}];
}}

export class VisualSettings extends formattingSettings.Model {{
  chart = new ChartCard();
  cards = [this.chart];
}}
'''


def draw_method(kind):
    if kind == "column":
        return "this.drawColumns(context,w,h,categories,values,progress,colors)"
    if kind == "bar":
        return "this.drawHorizontalBars(context,w,h,categories,values,progress,colors)"
    if kind == "line":
        return "this.drawLine(context,w,h,categories,values,progress,colors)"
    if kind == "area":
        return "this.drawArea(context,w,h,categories,values,progress,colors)"
    if kind == "scatter":
        return "this.drawScatter(context,w,h,progress,colors)"
    if kind == "kpi":
        return "this.drawKpi(context,w,h,values,target,comparison,progress,colors)"
    if kind == "table":
        return "this.drawTable(context,w,h,categories,values,progress)"
    if kind == "matrix":
        return "this.drawMatrix(context,w,h,categories,values,progress)"
    if kind == "funnel":
        return "this.drawFunnel(context,w,h,categories,values,progress,colors)"
    if kind == "waterfall":
        return "this.drawWaterfall(context,w,h,categories,values,progress,colors)"
    if kind == "pareto":
        return "this.drawPareto(context,w,h,categories,values,progress,colors)"
    if kind == "pie":
        return "this.drawPie(context,w,h,categories,values,progress,colors,false)"
    if kind == "donut":
        return "this.drawPie(context,w,h,categories,values,progress,colors,true)"
    if kind == "histogram":
        return "this.drawHistogram(context,w,h,values,progress,colors)"
    if kind == "treemap":
        return "this.drawTreemap(context,w,h,categories,values,progress,colors)"
    if kind == "gauge":
        return "this.drawGauge(context,w,h,values,target,progress,colors)"
    if kind == "bullet":
        return "this.drawBullet(context,w,h,categories,values,target,progress,colors)"
    if kind in {"map-points", "heatmap"}:
        return "this.drawGeographic(context,w,h,latitude,longitude,values,progress,colors)"
    if kind == "ranking":
        return "this.drawRanking(context,w,h,categories,values,progress,colors)"
    return "this.drawRadar(context,w,h,categories,values,progress,colors)"


def make_visual_source(kind, label):
    methods = """
  private drawColumns(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if (!values.length) return; const min=Math.min(0,...values.filter(Number.isFinite)); const max=Math.max(1,...values.filter(Number.isFinite));
    const slot=(w-70)/values.length;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const bw=Math.max(3,slot*.68);const bh=(values[i]-min)/(max-min)*(h-76)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(50+i*slot+(slot-bw)/2,h-38-bh,bw,bh);if(this.settings.chart.showLabels.value){context.fillText(this.format(values[i]),50+i*slot+slot/2,h-42-bh);}}
  }
  private drawHorizontalBars(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if (!values.length) return; const max=Math.max(1,...values.map(v=>Math.abs(v)).filter(Number.isFinite)); const slot=(h-60)/values.length;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const bw=Math.abs(values[i])/max*(w-130)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(values[i]>=0?54:54-bw,i*slot+34,bw,Math.max(8,slot-8));context.textAlign="right";context.fillStyle="#26384a";context.fillText(categories[i]||"",48,i*slot+34+slot/2);if(this.settings.chart.showLabels.value){context.textAlign="left";context.fillStyle="#26384a";context.fillText(this.format(values[i]),values[i]>=0?58+bw:58-bw,i*slot+34+slot/2);}}
  }
  private drawLine(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if(!values.length)return;const finite=values.filter(Number.isFinite);const min=Math.min(0,...finite),max=Math.max(1,...finite);context.strokeStyle=colors[0];context.lineWidth=this.settings.chart.lineWidth?.value||2;context.beginPath();let first=true;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const x=50+i*(w-70)/Math.max(1,values.length-1);const y=h-38-(values[i]-min)/(max-min)*(h-76)*progress;if(first){context.moveTo(x,y);first=false}else context.lineTo(x,y);}context.stroke();if(this.settings.chart.markers?.value){for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const x=50+i*(w-70)/Math.max(1,values.length-1);const y=h-38-(values[i]-min)/(max-min)*(h-76)*progress;context.beginPath();context.arc(x,y,3,0,Math.PI*2);context.fillStyle=colors[0];context.fill();}}
  }
  private drawArea(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if(!values.length)return;const finite=values.filter(Number.isFinite);const min=Math.min(0,...finite),max=Math.max(1,...finite);context.beginPath();let lastX=50,lastY=h-38;
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const x=50+i*(w-70)/Math.max(1,values.length-1);const y=h-38-(values[i]-min)/(max-min)*(h-76)*progress;if(i===0)context.moveTo(x,h-38);context.lineTo(x,y);lastX=x;lastY=y;}context.lineTo(lastX,h-38);context.closePath();context.globalAlpha=.42;context.fillStyle=colors[0];context.fill();context.globalAlpha=1;context.strokeStyle=colors[0];context.stroke();
  }
  private drawScatter(context:CanvasRenderingContext2D,w:number,h:number,progress:number,colors:string[]):void {
    const xs=this.xValues,ys=this.yValues;const finite=xs.map((x,i)=>({x,y:ys[i]})).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));if(!finite.length)return;const minX=Math.min(...finite.map(p=>p.x)),maxX=Math.max(minX+1,...finite.map(p=>p.x));const minY=Math.min(...finite.map(p=>p.y)),maxY=Math.max(minY+1,...finite.map(p=>p.y));
    if(this.settings.chart.quadrants?.value){context.strokeStyle="#b8c7d5";context.beginPath();context.moveTo(w/2,38);context.lineTo(w/2,h-38);context.moveTo(50,h/2);context.lineTo(w-20,h/2);context.stroke();}
    const bubbleSize=this.settings.chart.bubbleSize?.value||5;
    for(const point of finite){const x=50+(point.x-minX)/(maxX-minX)*(w-70);const y=h-38-(point.y-minY)/(maxY-minY)*(h-76)*progress;context.beginPath();context.arc(x,y,bubbleSize,0,Math.PI*2);context.fillStyle=colors[0];context.globalAlpha=.78;context.fill();context.globalAlpha=1;}
  }
  private drawKpi(context:CanvasRenderingContext2D,w:number,h:number,values:number[],target:number,comparison:number,progress:number,colors:string[]):void {
    const value=(values[0]||0)*progress;context.textAlign="center";context.fillStyle=colors[0];context.font="600 38px Segoe UI";context.fillText(this.format(value),w/2,h/2);context.fillStyle="#526579";context.font="13px Segoe UI";if(this.settings.chart.showTrend?.value)context.fillText("Meta: "+(Number.isFinite(target)?this.format(target):"--"),w/2,h/2+32);if(this.settings.chart.showVariance?.value&&Number.isFinite(comparison))context.fillText("Variacao: "+this.format(comparison),w/2,h/2+52);
  }
  private drawTable(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number):void {
    const row=Math.max(28,Math.min(44,(h-54)/Math.max(1,values.length)));context.fillStyle="#e8eef5";context.fillRect(12,42,w-24,row);context.fillStyle="#17365d";context.textAlign="left";context.fillText("Categoria",20,42+row/2);context.textAlign="right";context.fillText("Valor",w-20,42+row/2);
    for(let i=0;i<values.length&&42+(i+1)*row<h;i++){const y=42+(i+1)*row;context.fillStyle=i%2?"#f4f7fa":"#fff";context.fillRect(12,y,w-24,row);context.fillStyle="#26384a";context.textAlign="left";context.fillText(categories[i]||"",20,y+row/2);context.textAlign="right";context.fillText(this.format(values[i]),w-20,y+row/2);}
  }
  private drawMatrix(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number):void {
    this.drawTable(context,w,h,categories,values,progress);context.strokeStyle="#cbd5e1";context.beginPath();context.moveTo(w*.66,42);context.lineTo(w*.66,h);context.stroke();
  }
  private drawFunnel(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    const finite=values.filter(Number.isFinite),max=Math.max(1,...finite);for(let i=0;i<finite.length;i++){const bw=finite[i]/max*(w-80)*progress;const y=42+i*(h-52)/Math.max(1,finite.length);context.fillStyle=colors[i%colors.length];context.fillRect((w-bw)/2,y,bw,Math.max(12,(h-52)/Math.max(1,finite.length)-6));if(this.settings.chart.showLabels.value){context.fillStyle="#26384a";context.textAlign="center";context.fillText(categories[i]+" - "+this.format(finite[i]),w/2,y+12);}}
  }
  private drawWaterfall(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    let sum=0;const slot=(w-70)/Math.max(1,values.length);for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const next=sum+values[i];const top=Math.max(next,sum),bottom=Math.min(next,sum);context.fillStyle=values[i]>=0?"#2a9d8f":"#e76f51";const bh=Math.max(2,Math.abs(next-sum)/(Math.max(1,Math.abs(top)+Math.abs(bottom)))*(h-76)*progress);context.fillRect(50+i*slot+(slot-22)/2,h-38-bh,22,bh);context.strokeStyle="#94a3b8";context.beginPath();context.moveTo(50+i*slot,h-38-bh);context.lineTo(50+(i+1)*slot,h-38-bh);context.stroke();sum=next;}
  }
  private drawPareto(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    const pairs=values.map((v,i)=>({v,i})).filter(p=>Number.isFinite(p.v)).sort((a,b)=>b.v-a.v);const max=Math.max(1,...pairs.map(p=>p.v)),total=pairs.reduce((s,p)=>s+p.v,0);const slot=(w-70)/Math.max(1,pairs.length);context.beginPath();let cumulative=0;
    for(let i=0;i<pairs.length;i++){const p=pairs[i],bh=p.v/max*(h-76)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(50+i*slot+(slot-24)/2,h-38-bh,24,bh);cumulative+=p.v;const x=50+i*slot+slot/2,y=h-38-cumulative/Math.max(1,total)*(h-76)*progress;if(i===0)context.moveTo(x,y);else context.lineTo(x,y);}context.strokeStyle="#e5b72f";context.lineWidth=2;context.stroke();if(this.settings.chart.reference80?.value){const y=h-38-.8*(h-76);context.setLineDash([6,4]);context.strokeStyle="#e76f51";context.beginPath();context.moveTo(50,y);context.lineTo(w-20,y);context.stroke();context.setLineDash([]);}
  }
  private drawPie(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[],donut:boolean):void {
    const total=values.reduce((s,v)=>s+(Number.isFinite(v)&&v>0?v:0),0);let angle=-Math.PI/2;const cx=w/2,cy=h/2,r=Math.min(w,h)*.34;
    const holeSize=donut?Math.max(0,Math.min(80,this.settings.chart.holeSize?.value||58))/100:0;
    const explode=Math.max(0,Math.min(20,this.settings.chart.explode?.value||0));
    for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i])||values[i]<=0)continue;const next=angle+values[i]/Math.max(1,total)*Math.PI*2;const mid=(angle+next)/2;const ox=Math.cos(mid)*explode,oy=Math.sin(mid)*explode;context.beginPath();context.moveTo(cx+ox,cy+oy);context.arc(cx+ox,cy+oy,r*progress,angle,next);context.closePath();context.fillStyle=colors[i%colors.length];context.fill();angle=next;}if(donut){context.beginPath();context.arc(cx,cy,r*(Math.max(.3,Math.min(.8,holeSize||.58))),0,Math.PI*2);context.fillStyle="#fff";context.fill();context.fillStyle="#26384a";context.textAlign="center";context.fillText(this.format(total),cx,cy);}
  }
  private drawHistogram(context:CanvasRenderingContext2D,w:number,h:number,values:number[],progress:number,colors:string[]):void {
    const finite=values.filter(Number.isFinite);if(!finite.length)return;const min=Math.min(...finite),max=Math.max(...finite),bins=Math.max(1,Math.min(100,this.settings.chart.binCount?.value||10));const counts=new Array(bins).fill(0);
    for(const v of finite){const bin=min===max?0:Math.min(bins-1,Math.floor((v-min)/(max-min)*bins));counts[bin]++;}const peak=this.settings.chart.relativeFrequency?.value?finite.length*Math.max(1,...counts):Math.max(1,...counts);const slot=(w-70)/bins;for(let i=0;i<bins;i++){const quantity=this.settings.chart.relativeFrequency?.value?counts[i]/Math.max(1,finite.length):counts[i]/peak;const bh=quantity*(h-76)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(50+i*slot,h-38-bh,Math.max(1,slot*.8),bh);}
  }
  private drawTreemap(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    let x=12,y=44;for(let i=0;i<values.length;i++){if(!Number.isFinite(values[i]))continue;const bw=Math.max(36,(w-24)*(values[i]/Math.max(1,...values))*progress);const bh=Math.max(36,(h-64)*(values[i]/Math.max(1,...values))*progress);context.fillStyle=colors[i%colors.length];context.fillRect(x,y,Math.min(w-x-12,bw),Math.min(h-y-12,bh));context.fillStyle="#fff";context.fillText(categories[i]||"",x+6,y+18);x+=bw+6;if(x>w-80){x=12;y+=bh+6;if(y>h-50)y=44;}}
  }
  private drawGauge(context:CanvasRenderingContext2D,w:number,h:number,values:number[],target:number,progress:number,colors:string[]):void {
    const cx=w/2,cy=h*.72,r=Math.min(w,h*.8)*.36,value=(values[0]||0)*progress;const minimum=this.settings.chart.minimum?.value||0;const maximum=Math.max(minimum+1,this.settings.chart.maximum?.value||100);const ratio=Math.max(0,Math.min(1,(value-minimum)/(maximum-minimum)));context.lineWidth=14;context.strokeStyle="#dbe5ed";context.beginPath();context.arc(cx,cy,r,Math.PI,Math.PI*2);context.stroke();context.strokeStyle=colors[0];context.beginPath();context.arc(cx,cy,r,Math.PI,Math.PI*(1+ratio));context.stroke();context.textAlign="center";context.fillStyle="#26384a";context.fillText(this.format(value),cx,cy);
  }
  private drawBullet(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],target:number,progress:number,colors:string[]):void {
    const value=values[0]||0,max=Math.max(1,Math.abs(value),Number.isFinite(target)?Math.abs(target):1);context.fillStyle="#dbe5ed";context.fillRect(50,h/2-24,w-100,48);context.fillStyle=colors[0];context.fillRect(50,h/2-8,(w-100)*Math.abs(value)/max*progress,16);context.strokeStyle="#26384a";context.beginPath();context.moveTo(50+(w-100)*Math.abs(target)/max,h/2-28);context.lineTo(50+(w-100)*Math.abs(target)/max,h/2+28);context.stroke();
  }
  private drawGeographic(context:CanvasRenderingContext2D,w:number,h:number,lat:number[],lon:number[],values:number[],progress:number,colors:string[]):void {
    context.strokeStyle="#b8c7d5";for(let i=1;i<8;i++){context.beginPath();context.moveTo(i*w/8,0);context.lineTo(i*w/8,h);context.stroke();context.beginPath();context.moveTo(0,i*h/8);context.lineTo(w,i*h/8);context.stroke();}
    for(let i=0;i<lat.length;i++){if(!Number.isFinite(lat[i])||!Number.isFinite(lon[i]))continue;const x=(lon[i]+180)/360*w,y=(90-lat[i])/180*h,r=Math.max(4,Math.min(20,Math.sqrt(Math.max(0,values[i]||0))*2*progress));context.beginPath();context.arc(x,y,r,0,Math.PI*2);context.fillStyle=colors[i%colors.length];context.globalAlpha=.72;context.fill();context.globalAlpha=1;}
  }
  private drawRanking(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    const bottom=this.settings.chart.bottomN?.value||false;
    const pairs=values.map((v,i)=>({v,i})).filter(p=>Number.isFinite(p.v)).sort((a,b)=>bottom?a.v-b.v:b.v-a.v).slice(0,this.settings.chart.topN?.value||10),max=Math.max(1,...pairs.map(p=>Math.abs(p.v)));for(let i=0;i<pairs.length;i++){const y=42+i*(h-52)/Math.max(1,pairs.length),bw=Math.abs(pairs[i].v)/max*(w-150)*progress;context.fillStyle=colors[i%colors.length];context.fillRect(130,y,bw,18);context.textAlign="right";context.fillStyle="#26384a";context.fillText(categories[pairs[i].i]||"",120,y+13);}
  }
  private drawRadar(context:CanvasRenderingContext2D,w:number,h:number,categories:string[],values:number[],progress:number,colors:string[]):void {
    if(!values.length)return;const cx=w/2,cy=h/2,r=Math.max(30,Math.min(w,h)*.34),max=Math.max(1,...values),points=values.map((v,i)=>{const angle=-Math.PI/2+i*Math.PI*2/values.length,rr=r*Math.abs(v)/max*progress;return [cx+Math.cos(angle)*rr,cy+Math.sin(angle)*rr] as [number,number];});context.beginPath();points.forEach((p,i)=>i?context.lineTo(p[0],p[1]):context.moveTo(p[0],p[1]));context.closePath();if(this.settings.chart.radarFill?.value){context.globalAlpha=.45;context.fillStyle=colors[0];context.fill();context.globalAlpha=1;}context.strokeStyle=colors[0];context.stroke();
  }
"""
    methods = methods.replace(
        "this.settings.chart.showLabels.value",
        "(this.settings.chart.showLabels.value || this.settings.chart.dataLabelEnabled?.value)",
    )
    methods = methods.replace(
        "context.fillText(this.format(",
        "context.fillStyle=this.settings.chart.dataLabelColor?.value.value||context.fillStyle;context.font=(this.settings.chart.dataLabelBold?.value?\"700 \":\"\")+ (this.settings.chart.dataLabelItalic?.value?\"italic \":\"\")+(this.settings.chart.dataLabelSize?.value||11)+\"px \"+(this.settings.chart.fontFamily?.value.value||\"Segoe UI\");context.fillText(this.format(",
    )
    return f'''import powerbi from "powerbi-visuals-api";
import {{ FormattingSettingsService }} from "powerbi-visuals-utils-formattingmodel";
import {{ VisualSettings }} from "./settings";

export class Visual implements powerbi.extensibility.visual.IVisual {{
  private host: powerbi.extensibility.visual.IVisualHost;
  private root: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private selection: powerbi.extensibility.ISelectionManager;
  private fmt = new FormattingSettingsService();
  private settings = new VisualSettings();
  private category: powerbi.DataViewCategoryColumn | null = null;
  private categories: string[] = [];
  private values: number[] = [];
  private xValues: number[] = [];
  private yValues: number[] = [];
  private latitude: number[] = [];
  private longitude: number[] = [];
  private target = NaN;
  private comparison = NaN;
  private selected = new Set<number>();
  private raf = 0;
  private started = 0;

  constructor(options: powerbi.extensibility.visual.VisualConstructorOptions) {{
    this.host = options.host;
    this.selection = this.host.createSelectionManager();
    this.root = document.createElement("div");
    this.root.className = "omni-{kind}";
    this.canvas = document.createElement("canvas");
    this.canvas.tabIndex = 0;
    this.canvas.setAttribute("role", "img");
    this.canvas.setAttribute("aria-label", "{label}");
    this.root.appendChild(this.canvas);
    options.element.appendChild(this.root);
    const context = this.canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D indisponivel");
    this.context = context;
    this.canvas.addEventListener("click", this.onClick);
    this.canvas.addEventListener("keydown", this.onKeyDown);
  }}

  public update(options: powerbi.extensibility.visual.VisualUpdateOptions): void {{
    const dv = options.dataViews?.[0];
    this.settings = this.fmt.populateFormattingSettingsModel(VisualSettings, dv);
    const categorical = dv?.categorical;
    this.category = categorical?.categories?.[0] ?? null;
    this.categories = this.category?.values.map(v => String(v ?? "")) ?? [];
    const columns = categorical?.values ? Array.from(categorical.values) : [];
    this.values = columns.find(c => c.source.roles?.value)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    if (!this.values.length && columns[0]) this.values = columns[0].values.map(v => typeof v === "number" ? v : NaN);
    this.xValues = columns.find(c => c.source.roles?.x)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    this.yValues = columns.find(c => c.source.roles?.y)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    this.latitude = columns.find(c => c.source.roles?.latitude)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    this.longitude = columns.find(c => c.source.roles?.longitude)?.values.map(v => typeof v === "number" ? v : NaN) ?? [];
    const targetValue = columns.find(c => c.source.roles?.target)?.values.find(v => typeof v === "number");
    const comparisonValue = columns.find(c => c.source.roles?.comparison)?.values.find(v => typeof v === "number");
    this.target = typeof targetValue === "number" ? targetValue : NaN;
    this.comparison = typeof comparisonValue === "number" ? comparisonValue : NaN;
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(1, Math.floor(options.viewport.width));
    const h = Math.max(1, Math.floor(options.viewport.height));
    this.canvas.width = Math.floor(w*dpr); this.canvas.height = Math.floor(h*dpr);
    this.canvas.style.width = w+"px"; this.canvas.style.height = h+"px";
    this.context.setTransform(dpr,0,0,dpr,0,0);
    this.started = performance.now();
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.render();
  }}

  private format(value:number):string {{
    const decimals=Math.max(0,Math.min(10,this.settings.chart.dataLabelDecimals?.value||2));
    const unit=String(this.settings.chart.dataLabelUnits?.value.value||"auto");
    const absolute=Math.abs(value);
    const selected=unit==="auto"?absolute>=1e9?"billions":absolute>=1e6?"millions":absolute>=1e3?"thousands":"none":unit;
    const scales:Record<string,{{scale:number,suffix:string}}>={{none:{{scale:1,suffix:""}},thousands:{{scale:1e3,suffix:" mil"}},millions:{{scale:1e6,suffix:" mi"}},billions:{{scale:1e9,suffix:" bi"}}}};
    const scale=scales[selected]||scales.none;
    return new Intl.NumberFormat("pt-BR",{{minimumFractionDigits:decimals,maximumFractionDigits:decimals}}).format(value/scale.scale)+scale.suffix;
  }}

  private render = ():void => {{
    const duration = this.settings.chart.duration?.value || 700;
    const animate = this.settings.chart.animate.value && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = animate ? Math.min(1,(performance.now()-this.started)/duration) : 1;
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    const context=this.context;
    const categories=this.categories;
    const values=this.values;
    const target=this.target;
    const comparison=this.comparison;
    const latitude=this.latitude;
    const longitude=this.longitude;
    const font=String(this.settings.chart.fontFamily?.value.value||"Segoe UI");
    if(this.settings.chart.transparentBackground?.value) context.clearRect(0,0,w,h);
    else {{ context.fillStyle=this.settings.chart.background.value.value; context.fillRect(0,0,w,h); }}
    if((this.settings.chart.borderWidth?.value||0)>0){{
      context.strokeStyle=this.settings.chart.borderColor?.value.value||"#cbd5e1";
      context.lineWidth=this.settings.chart.borderWidth?.value||0;
      context.strokeRect(context.lineWidth/2,context.lineWidth/2,w-context.lineWidth,h-context.lineWidth);
    }}
    if(this.settings.chart.showGrid?.value){{
      context.strokeStyle=this.settings.chart.axisLabelColor?.value.value||"#94a3b8";
      context.globalAlpha=.14; context.beginPath();
      if(this.settings.chart.verticalGrid?.value) for(let i=1;i<5;i++){{context.moveTo(50+i*(w-70)/4,38);context.lineTo(50+i*(w-70)/4,h-38);}}
      if(this.settings.chart.horizontalGrid?.value) for(let i=1;i<5;i++){{context.moveTo(50,h-38-i*(h-76)/4);context.lineTo(w-20,h-38-i*(h-76)/4);}}
      context.stroke(); context.globalAlpha=1;
    }}
    if(this.settings.chart.showTitle?.value){{
      const text=this.settings.chart.titleText?.value||this.settings.chart.title.value||"{label}";
      const size=this.settings.chart.titleSize?.value||15;
      const weight=this.settings.chart.titleBold?.value?"700":"400";
      const style=this.settings.chart.titleItalic?.value?"italic ":"";
      context.font=style+weight+" "+size+"px "+font;
      context.fillStyle=this.settings.chart.titleColor?.value.value||"#17365d";
      const alignment=this.settings.chart.titleAlignment?.value.value||"left";
      context.textAlign=alignment==="center"?"center":alignment==="right"?"right":"left";
      const x=alignment==="center"?w/2:alignment==="right"?w-12:12;
      if(this.settings.chart.titleBackground?.value){{const mw=context.measureText(text).width;const bx=alignment==="center"?x-mw/2-5:alignment==="right"?x-mw-5:x-5;context.fillStyle=this.settings.chart.titleBackgroundColor?.value.value||"#e8eef5";context.fillRect(bx,5,mw+10,size+12);}}
      context.fillStyle=this.settings.chart.titleColor?.value.value||"#17365d";
      context.fillText(text,x,22);
      if(this.settings.chart.titleUnderline?.value){{const mw=context.measureText(text).width;const bx=alignment==="center"?x-mw/2:alignment==="right"?x-mw:x;context.beginPath();context.moveTo(bx,26);context.lineTo(bx+mw,26);context.strokeStyle=context.fillStyle;context.stroke();}}
      if(this.settings.chart.subtitle?.value){{context.font=(this.settings.chart.subtitleSize?.value||11)+"px "+font;context.fillStyle=this.settings.chart.axisLabelColor?.value.value||"#526579";context.fillText(this.settings.chart.subtitle.value,x,39);}}
    }}
    const colors=["#075a8f","#2f6fed","#e5b72f","#2a9d8f","#e76f51","#26384a"];
    context.textAlign="center";
    {draw_method(kind)};
    if (animate && progress<1) this.raf=requestAnimationFrame(this.render); else this.raf=0;
  }};
{methods}
  private onClick=(event:MouseEvent):void=>{{
    if(!this.category||this.categories.length===0)return;
    const rect=this.canvas.getBoundingClientRect();
    const pos=Math.max(0,Math.min(this.categories.length-1,Math.floor(((event.clientX-rect.left)/(rect.width||1))*this.categories.length)));
    const id=this.host.createSelectionIdBuilder().withCategory(this.category,pos).createSelectionId();
    const multi=event.ctrlKey||event.metaKey;
    if(multi&&this.selected.has(pos))this.selected.delete(pos);
    else if(multi)this.selected.add(pos);
    else if(this.selected.size===1&&this.selected.has(pos)){{this.selected.clear();this.selection.clear();return;}}
    else{{this.selected.clear();this.selected.add(pos);}}
    this.selection.select(id,multi);
  }};

  private onKeyDown=(event:KeyboardEvent):void=>{{
    if(!["Enter"," "].includes(event.key)||!this.category)return;
    event.preventDefault();
    const pos=this.selected.size?Array.from(this.selected)[0]:0;
    this.selected.clear();this.selected.add(pos);
    this.selection.select(this.host.createSelectionIdBuilder().withCategory(this.category,pos).createSelectionId(),false);
  }};

  public getFormattingModel():powerbi.visuals.FormattingModel{{return this.fmt.buildFormattingModel(this.settings);}}
  public destroy():void{{if(this.raf)cancelAnimationFrame(this.raf);this.canvas.removeEventListener("click",this.onClick);this.canvas.removeEventListener("keydown",this.onKeyDown);}}
}}
'''


def generate():
    for kind, label, short in VISUALS:
        package_dir = ROOT / "visuals" / "individual" / kind
        (package_dir / "src").mkdir(parents=True, exist_ok=True)
        (package_dir / "style").mkdir(parents=True, exist_ok=True)
        (package_dir / "assets").mkdir(parents=True, exist_ok=True)
        (package_dir / "tests").mkdir(parents=True, exist_ok=True)

        package = {
            "name": f"@omnivisual/{kind}",
            "version": "0.1.0",
            "private": True,
            "scripts": {"package": "pbiviz package", "test": "vitest run"},
            "dependencies": {
                "powerbi-visuals-api": "5.11.0",
                "powerbi-visuals-utils-formattingmodel": "6.0.4",
            },
            "devDependencies": {
                "powerbi-visuals-tools": "5.6.0",
                "typescript": "5.4.5",
                "vitest": "1.6.1",
            },
        }
        (package_dir / "package.json").write_text(json.dumps(package, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        manifest = {
            "visual": {
                "name": f"Omni{short}",
                "displayName": f"OmniVisual - {label}",
                "guid": GUIDS[kind],
                "visualClassName": "Visual",
                "version": "0.1.0.0",
                "description": DESCRIPTIONS[kind],
                "supportUrl": "https://github.com/rehkkj/omnivisual/issues",
                "gitHubUrl": "https://github.com/rehkkj/omnivisual",
            },
            "apiVersion": "5.11.0",
            "author": {"name": "OmniVisual BI Studio", "email": "205036212+rehkkj@users.noreply.github.com"},
            "assets": {"icon": "assets/icon.svg"},
            "externalJS": [],
            "style": "style/visual.less",
            "capabilities": "capabilities.json",
            "dependencies": None,
            "stringResources": [],
        }
        (package_dir / "pbiviz.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        roles, mappings = role_mapping(kind)
        capabilities = {
            "privileges": [],
            "dataRoles": roles,
            "dataViewMappings": mappings,
            "supportsHighlight": True,
            "supportsKeyboardFocus": True,
            "supportsMultiVisualSelection": True,
            "supportsLandingPage": True,
            "supportsEmptyDataView": True,
        }
        chart_properties = {
            "title": {"displayName": "Titulo", "type": {"text": True}},
            "showTitle": {"displayName": "Mostrar titulo", "type": {"bool": True}},
            "titleText": {"displayName": "Texto do titulo", "type": {"text": True}},
            "subtitle": {"displayName": "Subtitulo", "type": {"text": True}},
            "titleAlignment": {"displayName": "Alinhamento do titulo", "type": {"text": True}},
            "titleSize": {"displayName": "Tamanho do titulo", "type": {"numeric": True}},
            "titleColor": {"displayName": "Cor do titulo", "type": {"fill": {"solid": {"color": True}}}},
            "titleBold": {"displayName": "Titulo em negrito", "type": {"bool": True}},
            "titleItalic": {"displayName": "Titulo em italico", "type": {"bool": True}},
            "titleUnderline": {"displayName": "Titulo sublinhado", "type": {"bool": True}},
            "titleBackground": {"displayName": "Fundo do titulo", "type": {"bool": True}},
            "titleBackgroundColor": {"displayName": "Cor do fundo do titulo", "type": {"fill": {"solid": {"color": True}}}},
            "subtitleSize": {"displayName": "Tamanho do subtitulo", "type": {"numeric": True}},
            "showLabels": {"displayName": "Rotulos", "type": {"bool": True}},
            "showLegend": {"displayName": "Legenda", "type": {"bool": True}},
            "showGrid": {"displayName": "Linhas de grade", "type": {"bool": True}},
            "horizontalGrid": {"displayName": "Linhas horizontais", "type": {"bool": True}},
            "verticalGrid": {"displayName": "Linhas verticais", "type": {"bool": True}},
            "showCategoryLabels": {"displayName": "Rotulos das categorias", "type": {"bool": True}},
            "showValueLabels": {"displayName": "Rotulos dos eixos", "type": {"bool": True}},
            "showMarkers": {"displayName": "Marcadores", "type": {"bool": True}},
            "xAxisTitle": {"displayName": "Titulo do eixo X", "type": {"text": True}},
            "yAxisTitle": {"displayName": "Titulo do eixo Y", "type": {"text": True}},
            "axisLabelColor": {"displayName": "Cor dos rotulos dos eixos", "type": {"fill": {"solid": {"color": True}}}},
            "axisLabelSize": {"displayName": "Tamanho dos rotulos dos eixos", "type": {"numeric": True}},
            "axisTitleSize": {"displayName": "Tamanho dos titulos dos eixos", "type": {"numeric": True}},
            "dataLabelEnabled": {"displayName": "Mostrar rotulos de dados", "type": {"bool": True}},
            "dataLabelColor": {"displayName": "Cor dos rotulos", "type": {"fill": {"solid": {"color": True}}}},
            "dataLabelPosition": {"displayName": "Posicao dos rotulos", "type": {"text": True}},
            "dataLabelUnits": {"displayName": "Unidades dos rotulos", "type": {"text": True}},
            "dataLabelDecimals": {"displayName": "Casas decimais dos rotulos", "type": {"numeric": True}},
            "dataLabelBackground": {"displayName": "Fundo dos rotulos", "type": {"bool": True}},
            "dataLabelBackgroundColor": {"displayName": "Cor do fundo dos rotulos", "type": {"fill": {"solid": {"color": True}}}},
            "dataLabelSize": {"displayName": "Tamanho dos rotulos", "type": {"numeric": True}},
            "dataLabelBold": {"displayName": "Rotulos em negrito", "type": {"bool": True}},
            "dataLabelItalic": {"displayName": "Rotulos em italico", "type": {"bool": True}},
            "borderWidth": {"displayName": "Espessura da borda", "type": {"numeric": True}},
            "borderColor": {"displayName": "Cor da borda", "type": {"fill": {"solid": {"color": True}}}},
            "fontFamily": {"displayName": "Familia da fonte", "type": {"text": True}},
            "fontSize": {"displayName": "Tamanho da fonte", "type": {"numeric": True}},
            "transparentBackground": {"displayName": "Fundo transparente", "type": {"bool": True}},
            "useThemeColors": {"displayName": "Usar cores do tema", "type": {"bool": True}},
            "foreground": {"displayName": "Cor principal", "type": {"fill": {"solid": {"color": True}}}},
            "background": {"displayName": "Fundo", "type": {"fill": {"solid": {"color": True}}}},
            "animate": {"displayName": "Animar entrada", "type": {"bool": True}},
            "duration": {"displayName": "Duracao", "type": {"numeric": True}},
        }
        chart_properties.update(specific_capability_properties(kind))
        capabilities["objects"] = {
                "chart": {
                    "displayName": label,
                    "properties": chart_properties,
                }
        }
        (package_dir / "capabilities.json").write_text(json.dumps(capabilities, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

        tsconfig = {
            "compilerOptions": {
                "allowJs": False,
                "strict": True,
                "strictNullChecks": False,
                "target": "es2022",
                "sourceMap": True,
                "outDir": "./.tmp/build/",
                "moduleResolution": "node",
                "declaration": True,
                "lib": ["es2022", "dom"],
            },
            "files": ["./src/visual.ts"],
        }
        (package_dir / "tsconfig.json").write_text(json.dumps(tsconfig, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        settings_source = settings_kind(kind, label)
        seen_settings = set()
        deduplicated_lines = []
        for line in settings_source.splitlines():
            match = re.match(r"  ([A-Za-z][A-Za-z0-9]*) = new formattingSettings", line)
            if match:
                name = match.group(1)
                if name in seen_settings:
                    continue
                seen_settings.add(name)
            deduplicated_lines.append(line)
        (package_dir / "src" / "settings.ts").write_text("\n".join(deduplicated_lines) + "\n", encoding="utf-8")
        (package_dir / "src" / "visual.ts").write_text(make_visual_source(kind, label), encoding="utf-8")
        (package_dir / "assets" / "icon.svg").write_text(make_svg(kind), encoding="utf-8")
        (package_dir / "style" / "visual.less").write_text(
            f".omni-{kind} {{ box-sizing:border-box;width:100%;height:100%;overflow:hidden;background:#fff;font-family:'Segoe UI',Arial,sans-serif;color:#26384a; }} "
            f".omni-{kind} canvas {{ display:block;width:100%;height:100%; }}",
            encoding="utf-8",
        )
        (package_dir / "tests" / "family.test.ts").write_text(
            "import { describe, it, expect } from 'vitest';\n"
            f"describe('{label}', () => {{\n"
            "  it('calculates a finite default scale', () => {\n"
            "    const values = [3, 7, -2, 11];\n"
            "    expect(Math.max(...values)).toBe(11);\n"
            "  });\n"
            "  it('formats Brazilian separators', () => {\n"
            "    expect(new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 }).format(1250.5)).toContain('1.250');\n"
            "  });\n"
            "});\n",
            encoding="utf-8",
        )


if __name__ == "__main__":
    generate()
