// Percentages relative to the complete 2752 × 1536 source, including its legend.
// The two future institutions use schematic offsets near the federal territory.
window.SYS774_MAP_COORDS = {
  academies: {
    'HM-ACA-0001': [44.6, 75.6],
    'HM-ACA-0002': [32.8, 66.8],
    'HM-ACA-0003': [42.6, 55.2],
    'HM-ACA-0004': [54.8, 60.5],
    'HM-ACA-0005': [58.9, 44.0],
    'HM-ACA-0006': [68.5, 73.5],
    'HM-ACA-0007': [46.1, 47.5],
    'HM-ACA-0008': [53.5, 46.0],
    'HM-ACA-0009': [44.8, 23.5],
    'HM-ACA-0010': [46.1, 42.2],
    'HM-ACA-0011': [68.2, 32.0]
  },
  regions: {
    born: [49.4, 35.4],
    oxy: [26.6, 88.7],
    argo: [58.8, 93.2],
    'HM-TOP-0044': [48.2, 48.6]
  },
  organizations: {
    'HM-ORG-0001': [53.8, 48.1],
    'HM-ORG-0002': [61.3, 61.2],
    'HM-ORG-0003': [60.0, 68.0],
    'HM-ORG-0004': [36.0, 66.0],
    'HM-ORG-0005': [33.1, 30.0],
    'HM-ORG-0006': [46.8, 83.1],
    'HM-ORG-0007': [50.5, 51.5],
    'HM-ORG-0008': [40.2, 76.4]
  },
  historical: {
    'ww1-early': { 'HM-ACA-0001': [44.10, 78.30], 'HM-ACA-0005': [57.80, 46.80], 'HM-ACA-0011': [67.60, 33.00] },
    'ww1-late': { 'HM-ACA-0001': [44.10, 78.30], 'HM-ACA-0005': [57.80, 46.80], 'HM-ACA-0011': [67.60, 33.00] }
  },
  // Schematic connections reconstructed from the dated dossier and event.
  lines: [
    { id: 'HM-EVT-0033', from: 'HM-ACA-0005', to: 'HM-ACA-0003', label: '逃往阿克森边界', year: 1038, secret: true },
    { id: 'HM-TOP-0046', from: 'HM-ACA-0004', to: 'HM-ACA-0005', label: '经济援助转入地下', year: 1038, secret: true, bend: 210 },
    { id: 'HM-EVT-0031', from: 'HM-ACA-0004', to: 'HM-ACA-0001', label: '砺乌共同防卫条约', year: 1036, bend: -65 }
  ]
};
