// Only synthetic orders and outputs. No production workbooks.
const examples={
  "zh": {
    "name": "分区备货练习",
    "report": {
      "input": 5,
      "prepared": 5,
      "stats": [
        [
          "A",
          "东区需求.xlsx",
          "东区",
          3,
          3
        ],
        [
          "A",
          "西区需求.xlsx",
          "西区",
          2,
          2
        ],
        [
          "B",
          "物料参数.xlsx",
          "参数",
          2,
          2
        ]
      ],
      "log": [],
      "logs": 0,
      "pending": 0,
      "outputs": [
        {
          "name": "需求明细",
          "read": 5,
          "count": 5,
          "cols": [
            "单号",
            "物料",
            "数量",
            "区域",
            "单机用量",
            "每箱件数",
            "需求数量"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "东区",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "东区",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "东区",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "西区",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "西区",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "东区需求.xlsx / 东区 / 2 | 物料参数.xlsx / 参数 / 2",
            "东区需求.xlsx / 东区 / 3 | 物料参数.xlsx / 参数 / 3",
            "东区需求.xlsx / 东区 / 4 | 物料参数.xlsx / 参数 / 2",
            "西区需求.xlsx / 西区 / 3 | 物料参数.xlsx / 参数 / 2",
            "西区需求.xlsx / 西区 / 4 | 物料参数.xlsx / 参数 / 3"
          ],
          "writes": [],
          "places": [
            "00_分区备货练习.xlsx / 需求明细"
          ],
          "actual": 5
        },
        {
          "name": "按物料汇总",
          "read": 5,
          "count": 2,
          "cols": [
            "物料",
            "总需求",
            "装箱数",
            "预计箱数"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "东区需求.xlsx / 东区 / 2 | 物料参数.xlsx / 参数 / 2 | 东区需求.xlsx / 东区 / 4 | 物料参数.xlsx / 参数 / 2 | 西区需求.xlsx / 西区 / 3 | 物料参数.xlsx / 参数 / 2",
            "东区需求.xlsx / 东区 / 3 | 物料参数.xlsx / 参数 / 3 | 西区需求.xlsx / 西区 / 4 | 物料参数.xlsx / 参数 / 3"
          ],
          "writes": [],
          "places": [
            "00_分区备货练习.xlsx / 按物料汇总"
          ],
          "actual": 2
        },
        {
          "name": "备货回填",
          "read": 5,
          "count": 2,
          "cols": [
            "物料",
            "总需求",
            "装箱数",
            "预计箱数"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "东区需求.xlsx / 东区 / 2 | 物料参数.xlsx / 参数 / 2 | 东区需求.xlsx / 东区 / 4 | 物料参数.xlsx / 参数 / 2 | 西区需求.xlsx / 西区 / 3 | 物料参数.xlsx / 参数 / 2",
            "东区需求.xlsx / 东区 / 3 | 物料参数.xlsx / 参数 / 3 | 西区需求.xlsx / 西区 / 4 | 物料参数.xlsx / 参数 / 3"
          ],
          "writes": [
            [
              "B3",
              null,
              40
            ],
            [
              "C3",
              null,
              4
            ],
            [
              "B2",
              null,
              36
            ],
            [
              "C2",
              null,
              3
            ]
          ],
          "places": [
            "03_备货表_副本.xlsx / 备货"
          ],
          "actual": 2
        },
        {
          "name": "仓库通知",
          "read": 5,
          "count": 5,
          "cols": [
            "单号",
            "物料",
            "数量",
            "区域",
            "单机用量",
            "每箱件数",
            "需求数量"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "东区",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "东区",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "东区",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "西区",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "西区",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "东区需求.xlsx / 东区 / 2 | 物料参数.xlsx / 参数 / 2",
            "东区需求.xlsx / 东区 / 3 | 物料参数.xlsx / 参数 / 3",
            "东区需求.xlsx / 东区 / 4 | 物料参数.xlsx / 参数 / 2",
            "西区需求.xlsx / 西区 / 3 | 物料参数.xlsx / 参数 / 2",
            "西区需求.xlsx / 西区 / 4 | 物料参数.xlsx / 参数 / 3"
          ],
          "writes": [
            [
              "A3",
              null,
              "D01"
            ],
            [
              "B3",
              null,
              "M-01"
            ],
            [
              "C3",
              null,
              24
            ],
            [
              "D3",
              null,
              "东区"
            ],
            [
              "A4",
              null,
              "D02"
            ],
            [
              "B4",
              null,
              "M-02"
            ],
            [
              "C4",
              null,
              24
            ],
            [
              "D4",
              null,
              "东区"
            ],
            [
              "A5",
              null,
              "D03"
            ],
            [
              "B5",
              null,
              "M-01"
            ],
            [
              "C5",
              null,
              6
            ],
            [
              "D5",
              null,
              "东区"
            ],
            [
              "A6",
              null,
              "D04"
            ],
            [
              "B6",
              null,
              "M-01"
            ],
            [
              "C6",
              null,
              10
            ],
            [
              "D6",
              null,
              "西区"
            ],
            [
              "A7",
              null,
              "D05"
            ],
            [
              "B7",
              null,
              "M-02"
            ],
            [
              "C7",
              null,
              12
            ],
            [
              "D7",
              null,
              "西区"
            ]
          ],
          "places": [
            "04_仓库通知_副本.xlsx / 明细"
          ],
          "actual": 5
        }
      ],
      "files": [
        "00_分区备货练习.xlsx",
        "03_备货表_副本.xlsx",
        "04_仓库通知_副本.xlsx"
      ],
      "changed": 24
    },
    "binary": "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"
  },
  "en": {
    "name": "Regional stock plan",
    "report": {
      "input": 5,
      "prepared": 5,
      "stats": [
        [
          "A",
          "East orders.xlsx",
          "East",
          3,
          3
        ],
        [
          "A",
          "West orders.xlsx",
          "West",
          2,
          2
        ],
        [
          "B",
          "Specifications.xlsx",
          "Specs",
          2,
          2
        ]
      ],
      "log": [],
      "logs": 0,
      "pending": 0,
      "outputs": [
        {
          "name": "Order details",
          "read": 5,
          "count": 5,
          "cols": [
            "Order",
            "Item",
            "Quantity",
            "Region",
            "Usage",
            "Units per box",
            "Required"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "East",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "East",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "East",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "West",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "West",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "East orders.xlsx / East / 2 | Specifications.xlsx / Specs / 2",
            "East orders.xlsx / East / 3 | Specifications.xlsx / Specs / 3",
            "East orders.xlsx / East / 4 | Specifications.xlsx / Specs / 2",
            "West orders.xlsx / West / 3 | Specifications.xlsx / Specs / 2",
            "West orders.xlsx / West / 4 | Specifications.xlsx / Specs / 3"
          ],
          "writes": [],
          "places": [
            "00_Regional stock plan.xlsx / Order details"
          ],
          "actual": 5
        },
        {
          "name": "By item",
          "read": 5,
          "count": 2,
          "cols": [
            "Item",
            "Demand",
            "Pack",
            "Boxes"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "East orders.xlsx / East / 2 | Specifications.xlsx / Specs / 2 | East orders.xlsx / East / 4 | Specifications.xlsx / Specs / 2 | West orders.xlsx / West / 3 | Specifications.xlsx / Specs / 2",
            "East orders.xlsx / East / 3 | Specifications.xlsx / Specs / 3 | West orders.xlsx / West / 4 | Specifications.xlsx / Specs / 3"
          ],
          "writes": [],
          "places": [
            "00_Regional stock plan.xlsx / By item"
          ],
          "actual": 2
        },
        {
          "name": "Stock update",
          "read": 5,
          "count": 2,
          "cols": [
            "Item",
            "Demand",
            "Pack",
            "Boxes"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "East orders.xlsx / East / 2 | Specifications.xlsx / Specs / 2 | East orders.xlsx / East / 4 | Specifications.xlsx / Specs / 2 | West orders.xlsx / West / 3 | Specifications.xlsx / Specs / 2",
            "East orders.xlsx / East / 3 | Specifications.xlsx / Specs / 3 | West orders.xlsx / West / 4 | Specifications.xlsx / Specs / 3"
          ],
          "writes": [
            [
              "B3",
              null,
              40
            ],
            [
              "C3",
              null,
              4
            ],
            [
              "B2",
              null,
              36
            ],
            [
              "C2",
              null,
              3
            ]
          ],
          "places": [
            "03_Stock plan_copy.xlsx / Stock"
          ],
          "actual": 2
        },
        {
          "name": "Warehouse",
          "read": 5,
          "count": 5,
          "cols": [
            "Order",
            "Item",
            "Quantity",
            "Region",
            "Usage",
            "Units per box",
            "Required"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "East",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "East",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "East",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "West",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "West",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "East orders.xlsx / East / 2 | Specifications.xlsx / Specs / 2",
            "East orders.xlsx / East / 3 | Specifications.xlsx / Specs / 3",
            "East orders.xlsx / East / 4 | Specifications.xlsx / Specs / 2",
            "West orders.xlsx / West / 3 | Specifications.xlsx / Specs / 2",
            "West orders.xlsx / West / 4 | Specifications.xlsx / Specs / 3"
          ],
          "writes": [
            [
              "A3",
              null,
              "D01"
            ],
            [
              "B3",
              null,
              "M-01"
            ],
            [
              "C3",
              null,
              24
            ],
            [
              "D3",
              null,
              "East"
            ],
            [
              "A4",
              null,
              "D02"
            ],
            [
              "B4",
              null,
              "M-02"
            ],
            [
              "C4",
              null,
              24
            ],
            [
              "D4",
              null,
              "East"
            ],
            [
              "A5",
              null,
              "D03"
            ],
            [
              "B5",
              null,
              "M-01"
            ],
            [
              "C5",
              null,
              6
            ],
            [
              "D5",
              null,
              "East"
            ],
            [
              "A6",
              null,
              "D04"
            ],
            [
              "B6",
              null,
              "M-01"
            ],
            [
              "C6",
              null,
              10
            ],
            [
              "D6",
              null,
              "West"
            ],
            [
              "A7",
              null,
              "D05"
            ],
            [
              "B7",
              null,
              "M-02"
            ],
            [
              "C7",
              null,
              12
            ],
            [
              "D7",
              null,
              "West"
            ]
          ],
          "places": [
            "04_Warehouse_copy.xlsx / Details"
          ],
          "actual": 5
        }
      ],
      "files": [
        "00_Regional stock plan.xlsx",
        "03_Stock plan_copy.xlsx",
        "04_Warehouse_copy.xlsx"
      ],
      "changed": 24
    },
    "binary": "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"
  },
  "fr": {
    "name": "Préparation régionale",
    "report": {
      "input": 5,
      "prepared": 5,
      "stats": [
        [
          "A",
          "Commandes Est.xlsx",
          "Est",
          3,
          3
        ],
        [
          "A",
          "Commandes Ouest.xlsx",
          "Ouest",
          2,
          2
        ],
        [
          "B",
          "Paramètres.xlsx",
          "Fiche",
          2,
          2
        ]
      ],
      "log": [],
      "logs": 0,
      "pending": 0,
      "outputs": [
        {
          "name": "Détail des commandes",
          "read": 5,
          "count": 5,
          "cols": [
            "Commande",
            "Article",
            "Quantité",
            "Région",
            "Consommation",
            "Unités par carton",
            "Quantité requise"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "Est",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "Est",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "Est",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "Ouest",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "Ouest",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "Commandes Est.xlsx / Est / 2 | Paramètres.xlsx / Fiche / 2",
            "Commandes Est.xlsx / Est / 3 | Paramètres.xlsx / Fiche / 3",
            "Commandes Est.xlsx / Est / 4 | Paramètres.xlsx / Fiche / 2",
            "Commandes Ouest.xlsx / Ouest / 3 | Paramètres.xlsx / Fiche / 2",
            "Commandes Ouest.xlsx / Ouest / 4 | Paramètres.xlsx / Fiche / 3"
          ],
          "writes": [],
          "places": [
            "00_Préparation régionale.xlsx / Détail des commandes"
          ],
          "actual": 5
        },
        {
          "name": "Par article",
          "read": 5,
          "count": 2,
          "cols": [
            "Article",
            "Besoin",
            "Capacité",
            "Cartons"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "Commandes Est.xlsx / Est / 2 | Paramètres.xlsx / Fiche / 2 | Commandes Est.xlsx / Est / 4 | Paramètres.xlsx / Fiche / 2 | Commandes Ouest.xlsx / Ouest / 3 | Paramètres.xlsx / Fiche / 2",
            "Commandes Est.xlsx / Est / 3 | Paramètres.xlsx / Fiche / 3 | Commandes Ouest.xlsx / Ouest / 4 | Paramètres.xlsx / Fiche / 3"
          ],
          "writes": [],
          "places": [
            "00_Préparation régionale.xlsx / Par article"
          ],
          "actual": 2
        },
        {
          "name": "Mise à jour du stock",
          "read": 5,
          "count": 2,
          "cols": [
            "Article",
            "Besoin",
            "Capacité",
            "Cartons"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "Commandes Est.xlsx / Est / 2 | Paramètres.xlsx / Fiche / 2 | Commandes Est.xlsx / Est / 4 | Paramètres.xlsx / Fiche / 2 | Commandes Ouest.xlsx / Ouest / 3 | Paramètres.xlsx / Fiche / 2",
            "Commandes Est.xlsx / Est / 3 | Paramètres.xlsx / Fiche / 3 | Commandes Ouest.xlsx / Ouest / 4 | Paramètres.xlsx / Fiche / 3"
          ],
          "writes": [
            [
              "B3",
              null,
              40
            ],
            [
              "C3",
              null,
              4
            ],
            [
              "B2",
              null,
              36
            ],
            [
              "C2",
              null,
              3
            ]
          ],
          "places": [
            "03_Préparation_copie.xlsx / Stock"
          ],
          "actual": 2
        },
        {
          "name": "Entrepôt",
          "read": 5,
          "count": 5,
          "cols": [
            "Commande",
            "Article",
            "Quantité",
            "Région",
            "Consommation",
            "Unités par carton",
            "Quantité requise"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "Est",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "Est",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "Est",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "Ouest",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "Ouest",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "Commandes Est.xlsx / Est / 2 | Paramètres.xlsx / Fiche / 2",
            "Commandes Est.xlsx / Est / 3 | Paramètres.xlsx / Fiche / 3",
            "Commandes Est.xlsx / Est / 4 | Paramètres.xlsx / Fiche / 2",
            "Commandes Ouest.xlsx / Ouest / 3 | Paramètres.xlsx / Fiche / 2",
            "Commandes Ouest.xlsx / Ouest / 4 | Paramètres.xlsx / Fiche / 3"
          ],
          "writes": [
            [
              "A3",
              null,
              "D01"
            ],
            [
              "B3",
              null,
              "M-01"
            ],
            [
              "C3",
              null,
              24
            ],
            [
              "D3",
              null,
              "Est"
            ],
            [
              "A4",
              null,
              "D02"
            ],
            [
              "B4",
              null,
              "M-02"
            ],
            [
              "C4",
              null,
              24
            ],
            [
              "D4",
              null,
              "Est"
            ],
            [
              "A5",
              null,
              "D03"
            ],
            [
              "B5",
              null,
              "M-01"
            ],
            [
              "C5",
              null,
              6
            ],
            [
              "D5",
              null,
              "Est"
            ],
            [
              "A6",
              null,
              "D04"
            ],
            [
              "B6",
              null,
              "M-01"
            ],
            [
              "C6",
              null,
              10
            ],
            [
              "D6",
              null,
              "Ouest"
            ],
            [
              "A7",
              null,
              "D05"
            ],
            [
              "B7",
              null,
              "M-02"
            ],
            [
              "C7",
              null,
              12
            ],
            [
              "D7",
              null,
              "Ouest"
            ]
          ],
          "places": [
            "04_Entrepôt_copie.xlsx / Détails"
          ],
          "actual": 5
        }
      ],
      "files": [
        "00_Préparation régionale.xlsx",
        "03_Préparation_copie.xlsx",
        "04_Entrepôt_copie.xlsx"
      ],
      "changed": 24
    },
    "binary": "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"
  },
  "ko": {
    "name": "지역별 출하 준비",
    "report": {
      "input": 5,
      "prepared": 5,
      "stats": [
        [
          "A",
          "동부 주문.xlsx",
          "동부",
          3,
          3
        ],
        [
          "A",
          "서부 주문.xlsx",
          "서부",
          2,
          2
        ],
        [
          "B",
          "자재 정보.xlsx",
          "정보",
          2,
          2
        ]
      ],
      "log": [],
      "logs": 0,
      "pending": 0,
      "outputs": [
        {
          "name": "주문 상세",
          "read": 5,
          "count": 5,
          "cols": [
            "주문번호",
            "자재",
            "수량",
            "지역",
            "단위소요량",
            "박스당 수량",
            "소요량"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "동부",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "동부",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "동부",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "서부",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "서부",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "동부 주문.xlsx / 동부 / 2 | 자재 정보.xlsx / 정보 / 2",
            "동부 주문.xlsx / 동부 / 3 | 자재 정보.xlsx / 정보 / 3",
            "동부 주문.xlsx / 동부 / 4 | 자재 정보.xlsx / 정보 / 2",
            "서부 주문.xlsx / 서부 / 3 | 자재 정보.xlsx / 정보 / 2",
            "서부 주문.xlsx / 서부 / 4 | 자재 정보.xlsx / 정보 / 3"
          ],
          "writes": [],
          "places": [
            "00_지역별 출하 준비.xlsx / 주문 상세"
          ],
          "actual": 5
        },
        {
          "name": "자재별 집계",
          "read": 5,
          "count": 2,
          "cols": [
            "자재",
            "총수요",
            "포장량",
            "예상 박스"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "동부 주문.xlsx / 동부 / 2 | 자재 정보.xlsx / 정보 / 2 | 동부 주문.xlsx / 동부 / 4 | 자재 정보.xlsx / 정보 / 2 | 서부 주문.xlsx / 서부 / 3 | 자재 정보.xlsx / 정보 / 2",
            "동부 주문.xlsx / 동부 / 3 | 자재 정보.xlsx / 정보 / 3 | 서부 주문.xlsx / 서부 / 4 | 자재 정보.xlsx / 정보 / 3"
          ],
          "writes": [],
          "places": [
            "00_지역별 출하 준비.xlsx / 자재별 집계"
          ],
          "actual": 2
        },
        {
          "name": "준비표 입력",
          "read": 5,
          "count": 2,
          "cols": [
            "자재",
            "총수요",
            "포장량",
            "예상 박스"
          ],
          "rows": [
            [
              "M-01",
              40,
              10,
              4
            ],
            [
              "M-02",
              36,
              12,
              3
            ]
          ],
          "loc": [
            "동부 주문.xlsx / 동부 / 2 | 자재 정보.xlsx / 정보 / 2 | 동부 주문.xlsx / 동부 / 4 | 자재 정보.xlsx / 정보 / 2 | 서부 주문.xlsx / 서부 / 3 | 자재 정보.xlsx / 정보 / 2",
            "동부 주문.xlsx / 동부 / 3 | 자재 정보.xlsx / 정보 / 3 | 서부 주문.xlsx / 서부 / 4 | 자재 정보.xlsx / 정보 / 3"
          ],
          "writes": [
            [
              "B3",
              null,
              40
            ],
            [
              "C3",
              null,
              4
            ],
            [
              "B2",
              null,
              36
            ],
            [
              "C2",
              null,
              3
            ]
          ],
          "places": [
            "03_준비표_사본.xlsx / 준비"
          ],
          "actual": 2
        },
        {
          "name": "창고 통지",
          "read": 5,
          "count": 5,
          "cols": [
            "주문번호",
            "자재",
            "수량",
            "지역",
            "단위소요량",
            "박스당 수량",
            "소요량"
          ],
          "rows": [
            [
              "D01",
              "M-01",
              12,
              "동부",
              2,
              10,
              24
            ],
            [
              "D02",
              "M-02",
              8,
              "동부",
              3,
              12,
              24
            ],
            [
              "D03",
              "M-01",
              3,
              "동부",
              2,
              10,
              6
            ],
            [
              "D04",
              "M-01",
              5,
              "서부",
              2,
              10,
              10
            ],
            [
              "D05",
              "M-02",
              4,
              "서부",
              3,
              12,
              12
            ]
          ],
          "loc": [
            "동부 주문.xlsx / 동부 / 2 | 자재 정보.xlsx / 정보 / 2",
            "동부 주문.xlsx / 동부 / 3 | 자재 정보.xlsx / 정보 / 3",
            "동부 주문.xlsx / 동부 / 4 | 자재 정보.xlsx / 정보 / 2",
            "서부 주문.xlsx / 서부 / 3 | 자재 정보.xlsx / 정보 / 2",
            "서부 주문.xlsx / 서부 / 4 | 자재 정보.xlsx / 정보 / 3"
          ],
          "writes": [
            [
              "A3",
              null,
              "D01"
            ],
            [
              "B3",
              null,
              "M-01"
            ],
            [
              "C3",
              null,
              24
            ],
            [
              "D3",
              null,
              "동부"
            ],
            [
              "A4",
              null,
              "D02"
            ],
            [
              "B4",
              null,
              "M-02"
            ],
            [
              "C4",
              null,
              24
            ],
            [
              "D4",
              null,
              "동부"
            ],
            [
              "A5",
              null,
              "D03"
            ],
            [
              "B5",
              null,
              "M-01"
            ],
            [
              "C5",
              null,
              6
            ],
            [
              "D5",
              null,
              "동부"
            ],
            [
              "A6",
              null,
              "D04"
            ],
            [
              "B6",
              null,
              "M-01"
            ],
            [
              "C6",
              null,
              10
            ],
            [
              "D6",
              null,
              "서부"
            ],
            [
              "A7",
              null,
              "D05"
            ],
            [
              "B7",
              null,
              "M-02"
            ],
            [
              "C7",
              null,
              12
            ],
            [
              "D7",
              null,
              "서부"
            ]
          ],
          "places": [
            "04_창고 통지_사본.xlsx / 상세"
          ],
          "actual": 5
        }
      ],
      "files": [
        "00_지역별 출하 준비.xlsx",
        "03_준비표_사본.xlsx",
        "04_창고 통지_사본.xlsx"
      ],
      "changed": 24
    },
    "binary": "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"
  }
};
const testSheets=[["East.xlsx", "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"], ["West.xlsx", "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"]];
