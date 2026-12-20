export const CACHE_SCENARIOS = [
  {
    "id": "C1-direct",
    "title": "C1 · Direct-mapped dasar",
    "config": {
      "sizeBytes": 64,
      "blockBytes": 16,
      "ways": 1,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x4",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x44",
        "op": "R"
      },
      {
        "addr": "0x80",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      }
    ]
  },
  {
    "id": "C2-2way",
    "title": "C2 · 2-way set-associative",
    "config": {
      "sizeBytes": 64,
      "blockBytes": 16,
      "ways": 2,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x4",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x44",
        "op": "R"
      },
      {
        "addr": "0x80",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      }
    ]
  },
  {
    "id": "C3-fully",
    "title": "C3 · Fully associative",
    "config": {
      "sizeBytes": 64,
      "blockBytes": 16,
      "ways": 4,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x4",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x44",
        "op": "R"
      },
      {
        "addr": "0x80",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      }
    ]
  },
  {
    "id": "C4-sequential",
    "title": "C4 · Sapuan array berurutan",
    "config": {
      "sizeBytes": 64,
      "blockBytes": 16,
      "ways": 1,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x1000",
        "op": "R"
      },
      {
        "addr": "0x1004",
        "op": "R"
      },
      {
        "addr": "0x1008",
        "op": "R"
      },
      {
        "addr": "0x100C",
        "op": "R"
      },
      {
        "addr": "0x1010",
        "op": "R"
      },
      {
        "addr": "0x1014",
        "op": "R"
      },
      {
        "addr": "0x1018",
        "op": "R"
      },
      {
        "addr": "0x101C",
        "op": "R"
      },
      {
        "addr": "0x1020",
        "op": "R"
      },
      {
        "addr": "0x1024",
        "op": "R"
      },
      {
        "addr": "0x1028",
        "op": "R"
      },
      {
        "addr": "0x102C",
        "op": "R"
      },
      {
        "addr": "0x1030",
        "op": "R"
      },
      {
        "addr": "0x1034",
        "op": "R"
      },
      {
        "addr": "0x1038",
        "op": "R"
      },
      {
        "addr": "0x103C",
        "op": "R"
      },
      {
        "addr": "0x1040",
        "op": "R"
      },
      {
        "addr": "0x1044",
        "op": "R"
      },
      {
        "addr": "0x1048",
        "op": "R"
      },
      {
        "addr": "0x104C",
        "op": "R"
      },
      {
        "addr": "0x1050",
        "op": "R"
      },
      {
        "addr": "0x1054",
        "op": "R"
      },
      {
        "addr": "0x1058",
        "op": "R"
      },
      {
        "addr": "0x105C",
        "op": "R"
      },
      {
        "addr": "0x1060",
        "op": "R"
      },
      {
        "addr": "0x1064",
        "op": "R"
      },
      {
        "addr": "0x1068",
        "op": "R"
      },
      {
        "addr": "0x106C",
        "op": "R"
      },
      {
        "addr": "0x1070",
        "op": "R"
      },
      {
        "addr": "0x1074",
        "op": "R"
      },
      {
        "addr": "0x1078",
        "op": "R"
      },
      {
        "addr": "0x107C",
        "op": "R"
      }
    ]
  },
  {
    "id": "C5-thrash-dm",
    "title": "C5 · Thrashing DM (0x0 vs 0x40)",
    "config": {
      "sizeBytes": 64,
      "blockBytes": 16,
      "ways": 1,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      }
    ]
  },
  {
    "id": "C6-thrash-2way",
    "title": "C6 · Thrashing teratasi 2-way",
    "config": {
      "sizeBytes": 64,
      "blockBytes": 16,
      "ways": 2,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x40",
        "op": "R"
      }
    ]
  },
  {
    "id": "C7-lru",
    "title": "C7 · Penggantian LRU",
    "config": {
      "sizeBytes": 48,
      "blockBytes": 16,
      "ways": 3,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      },
      {
        "addr": "0x20",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x30",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      }
    ]
  },
  {
    "id": "C8-fifo",
    "title": "C8 · Penggantian FIFO",
    "config": {
      "sizeBytes": 48,
      "blockBytes": 16,
      "ways": 3,
      "policy": "FIFO",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      },
      {
        "addr": "0x20",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x30",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "R"
      }
    ]
  },
  {
    "id": "C9-write-back",
    "title": "C9 · Write-back (WB-WA)",
    "config": {
      "sizeBytes": 32,
      "blockBytes": 16,
      "ways": 1,
      "policy": "LRU",
      "write": "WB-WA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "W"
      },
      {
        "addr": "0x4",
        "op": "W"
      },
      {
        "addr": "0x20",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "W"
      },
      {
        "addr": "0x30",
        "op": "R"
      }
    ]
  },
  {
    "id": "C10-write-through",
    "title": "C10 · Write-through (WT-NWA)",
    "config": {
      "sizeBytes": 32,
      "blockBytes": 16,
      "ways": 1,
      "policy": "LRU",
      "write": "WT-NWA"
    },
    "accesses": [
      {
        "addr": "0x0",
        "op": "W"
      },
      {
        "addr": "0x4",
        "op": "W"
      },
      {
        "addr": "0x20",
        "op": "R"
      },
      {
        "addr": "0x0",
        "op": "R"
      },
      {
        "addr": "0x10",
        "op": "W"
      },
      {
        "addr": "0x30",
        "op": "R"
      }
    ]
  }
];
