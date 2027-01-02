'use client';

import React, {useEffect, useRef, useState} from 'react';

interface GlobeHub {
  name: string;
  lat: number;
  lon: number;
  primary?: boolean;
}

const HUBS: GlobeHub[] = [
  {name: 'Kolkata', lat: 22.57, lon: 88.36, primary: true},
  {name: 'Mumbai', lat: 19.08, lon: 72.88},
  {name: 'Dubai', lat: 25.2, lon: 55.27},
  {name: 'London', lat: 51.51, lon: -0.13},
  {name: 'New York', lat: 40.71, lon: -74.01},
  {name: 'Singapore', lat: 1.35, lon: 103.82},
  {name: 'Tokyo', lat: 35.68, lon: 139.69},
  {name: 'Sydney', lat: -33.87, lon: 151.21},
  {name: 'Berlin', lat: 52.52, lon: 13.4},
  {name: 'Toronto', lat: 43.65, lon: -79.38},
];

const ARCS: Array<[number, number]> = [
  [0, 1], // Kolkata - Mumbai
  [0, 2], // Kolkata - Dubai
  [0, 5], // Kolkata - Singapore
  [2, 3], // Dubai - London
  [3, 4], // London - New York
  [3, 8], // London - Berlin
  [4, 9], // New York - Toronto
  [5, 6], // Singapore - Tokyo
  [5, 7], // Singapore - Sydney
];

interface IndiaCity {
  name: string;
  lat: number;
  lon: number;
  primary?: boolean;
  label?: boolean;
  dx?: number;
  dy?: number;
  align?: CanvasTextAlign;
}

const INDIA_CITIES: IndiaCity[] = [
  {name: 'Kolkata', lat: 22.57, lon: 88.36, primary: true, label: true, dx: 8, dy: 3, align: 'left'},
  {name: 'New Delhi', lat: 28.61, lon: 77.21, label: true, dx: 7, dy: -4, align: 'left'},
  {name: 'Mumbai', lat: 19.08, lon: 72.88, label: true, dx: -7, dy: 2, align: 'right'},
  {name: 'Bengaluru', lat: 12.97, lon: 77.59, label: true, dx: -7, dy: 2, align: 'right'},
  {name: 'Chennai', lat: 13.08, lon: 80.27, label: true, dx: 7, dy: 2, align: 'left'},
  {name: 'Hyderabad', lat: 17.39, lon: 78.49, label: true, dx: 7, dy: 2, align: 'left'},
  {name: 'Ahmedabad', lat: 23.02, lon: 72.57, label: true, dx: -7, dy: -1, align: 'right'},
  {name: 'Pune', lat: 18.52, lon: 73.86, label: false},
  {name: 'Jaipur', lat: 26.91, lon: 75.79, label: true, dx: -7, dy: 1, align: 'right'},
  {name: 'Guwahati', lat: 26.14, lon: 91.74, label: true, dx: 6, dy: -5, align: 'left'},
  {name: 'Kochi', lat: 9.93, lon: 76.27, label: true, dx: -7, dy: 3, align: 'right'},
  {name: 'Lucknow', lat: 26.85, lon: 80.95, label: false},
  {name: 'Indore', lat: 22.72, lon: 75.86, label: false},
  {name: 'Bhubaneswar', lat: 20.3, lon: 85.82, label: true, dx: 7, dy: 5, align: 'left'},
  {name: 'Chandigarh', lat: 30.73, lon: 76.78, label: false},
  {name: 'Patna', lat: 25.59, lon: 85.14, label: true, dx: 0, dy: -9, align: 'center'},
  {name: 'Nagpur', lat: 21.15, lon: 79.09, label: true, dx: 0, dy: -9, align: 'center'},
  {name: 'Srinagar', lat: 34.08, lon: 74.8, label: true, dx: 7, dy: -2, align: 'left'},
];

const INDIA_ARCS: Array<[number, number]> = [
  // Kolkata radiating to major hubs
  [0, 1], // Kolkata - New Delhi
  [0, 2], // Kolkata - Mumbai
  [0, 3], // Kolkata - Bengaluru
  [0, 4], // Kolkata - Chennai
  [0, 5], // Kolkata - Hyderabad
  [0, 9], // Kolkata - Guwahati
  [0, 15], // Kolkata - Patna
  [0, 13], // Kolkata - Bhubaneswar
  [0, 16], // Kolkata - Nagpur
  // North regional mesh
  [1, 14], // New Delhi - Chandigarh
  [14, 17], // Chandigarh - Srinagar
  [1, 11], // New Delhi - Lucknow
  [1, 8], // New Delhi - Jaipur
  [11, 15], // Lucknow - Patna
  // West & Central regional mesh
  [2, 7], // Mumbai - Pune
  [2, 6], // Mumbai - Ahmedabad
  [6, 8], // Ahmedabad - Jaipur
  [6, 12], // Ahmedabad - Indore
  [12, 16], // Indore - Nagpur
  [2, 16], // Mumbai - Nagpur
  [7, 5], // Pune - Hyderabad
  [12, 1], // Indore - New Delhi
  // South regional mesh
  [5, 3], // Hyderabad - Bengaluru
  [5, 4], // Hyderabad - Chennai
  [3, 4], // Bengaluru - Chennai
  [3, 10], // Bengaluru - Kochi
  [4, 10], // Chennai - Kochi
  // East & Northeast regional mesh
  [15, 9], // Patna - Guwahati
  [13, 5], // Bhubaneswar - Hyderabad
  [13, 4], // Bhubaneswar - Chennai
];

const DEG = Math.PI / 180;

const INDIA_ZOOM_TARGET = 2.75;
const INDIA_YAW_TARGET = -79.5 * DEG;
const INDIA_PITCH_TARGET = 22.2 * DEG;
const WORLD_YAW_INITIAL = -74 * DEG;
const WORLD_PITCH_INITIAL = 22 * DEG;

type LonLat = [number, number];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Simplified, recognizable world landmass polygons in [lon, lat] degrees.
 * Standard geographic coordinates: lon increases east (-180..180), lat increases north (-90..90).
 */
const NORTH_AMERICA: LonLat[] = [
  [-168, 66], [-162, 70], [-148, 70], [-132, 69], [-118, 68], [-104, 67],
  [-94, 63], [-86, 63], [-78, 62], [-80, 56], [-85, 52], [-79, 51],
  [-74, 56], [-64, 59], [-55, 52], [-61, 47], [-67, 45], [-70, 42],
  [-74, 40.5], [-76, 36], [-80, 32], [-81, 25], [-83, 25], [-84, 30],
  [-90, 29], [-97, 26], [-97, 21], [-91, 18], [-87, 21], [-88, 16],
  [-83, 15], [-83, 10], [-78, 8], [-82, 8], [-86, 12], [-92, 14],
  [-99, 17], [-105, 20], [-109, 25], [-113, 31], [-110, 23], [-114, 28],
  [-117, 32], [-121, 35], [-124, 40], [-125, 48], [-131, 55], [-140, 60],
  [-150, 60], [-156, 57], [-162, 55], [-166, 60], [-168, 66],
];

const GREENLAND: LonLat[] = [
  [-44, 60], [-36, 65], [-22, 70], [-18, 77], [-25, 82], [-42, 83],
  [-58, 80], [-68, 76], [-56, 70], [-52, 65], [-44, 60],
];

const CUBA: LonLat[] = [
  [-84, 22], [-79, 23], [-74, 20], [-77, 19.5], [-84, 22],
];

const SOUTH_AMERICA: LonLat[] = [
  [-78, 9], [-74, 11], [-67, 10], [-60, 8], [-52, 4], [-48, -1],
  [-40, -3], [-35, -6], [-35, -10], [-39, -14], [-40, -21], [-44, -23],
  [-49, -26], [-53, -33], [-57, -38], [-64, -41], [-66, -47], [-68, -53],
  [-73, -54], [-75, -48], [-73, -40], [-71, -30], [-70, -18], [-76, -13],
  [-81, -5], [-80, 1], [-77, 5], [-78, 9],
];

const EUROPE_WEST_ASIA: LonLat[] = [
  // Iberia & Western Europe
  [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
  // Scandinavia
  [10, 58], [6, 62], [12, 66], [20, 70], [31, 70], [40, 67],
  [44, 67], [56, 70], [68, 71], [74, 71],
  // Meridian seam through Ural / West Siberia down to Kanyakumari (not stroked)
  [78, 70], [78, 56], [78, 34], [77.6, 8.1],
  // West India coastal vertices (exact match with INDIA) & Arabian Sea
  [76.9, 8.7], [76.2, 10.0], [75.6, 11.4], [74.9, 12.8], [74.4, 14.4],
  [73.8, 15.4], [73.4, 16.9], [72.9, 18.9], [72.7, 20.6],
  [72.7, 21.7], [72.2, 21.8], [72.0, 21.3], [71.1, 20.7], [70.2, 20.9],
  [69.0, 22.2], [69.8, 22.6], [70.4, 22.9], [69.6, 23.0], [68.8, 23.0],
  [68.2, 23.6], [67.0, 24.8], [66.5, 25.2], [61, 25], [56, 27],
  [50, 29], [52, 25], [59, 22], [52, 16], [44, 13], [39, 20],
  [35, 28], [34, 34], [36, 37], [27, 37], [26, 41], [23, 37],
  [19, 40], [14, 45], [18, 40], [15, 38], [10, 44], [5, 43],
  [-1, 37], [-5, 36], [-9, 37],
];

const EAST_ASIA: LonLat[] = [
  // Meridian seam from West Eurasia (not stroked)
  [78, 70], [92, 74], [108, 76], [126, 73], [142, 72], [160, 70],
  [176, 66], [170, 60], [162, 58], [156, 51], [160, 56], [152, 59],
  [142, 58], [140, 50], [136, 44], [130, 40], [129, 35], [126, 36],
  [124, 40], [118, 38], [122, 31], [120, 25], [114, 22], [108, 21],
  [109, 13], [105, 9], [100, 14], [102, 7], [104, 1], [100, 5],
  [98, 12], [96, 17], [92, 21], [91.5, 22.2], [90.5, 22.3],
  // East India coastal vertices (exact match with INDIA) up to Kanyakumari
  [89.1, 22.0], [88.7, 21.6], [87.6, 21.6], [86.9, 20.7], [86.2, 19.9],
  [85.0, 19.0], [83.4, 17.7], [82.3, 16.9], [81.2, 16.0], [80.2, 15.2],
  [80.1, 14.2], [80.3, 13.1], [79.9, 12.0], [79.8, 10.9], [79.8, 10.2],
  [79.2, 9.7], [79.0, 9.2], [78.2, 8.8], [77.6, 8.1],
  [78, 34], [78, 56], [78, 70],
];

// Unified Eurasia outer coastline (no internal meridian seam line!)
const EURASIA_COAST: LonLat[] = [
  [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
  [10, 58], [6, 62], [12, 66], [20, 70], [31, 70], [40, 67],
  [44, 67], [56, 70], [68, 71], [78, 70], [92, 74], [108, 76],
  [126, 73], [142, 72], [160, 70], [176, 66], [170, 60], [162, 58],
  [156, 51], [160, 56], [152, 59], [142, 58], [140, 50], [136, 44],
  [130, 40], [129, 35], [126, 36], [124, 40], [118, 38], [122, 31],
  [120, 25], [114, 22], [108, 21], [109, 13], [105, 9], [100, 14],
  [102, 7], [104, 1], [100, 5], [98, 12], [96, 17], [92, 21],
  [91.5, 22.2], [90.5, 22.3],
  // Exact India East & West coasts (matches INDIA polygon vertex-for-vertex)
  [89.1, 22.0], [88.7, 21.6], [87.6, 21.6], [86.9, 20.7], [86.2, 19.9],
  [85.0, 19.0], [83.4, 17.7], [82.3, 16.9], [81.2, 16.0], [80.2, 15.2],
  [80.1, 14.2], [80.3, 13.1], [79.9, 12.0], [79.8, 10.9], [79.8, 10.2],
  [79.2, 9.7], [79.0, 9.2], [78.2, 8.8], [77.6, 8.1],
  [76.9, 8.7], [76.2, 10.0], [75.6, 11.4], [74.9, 12.8], [74.4, 14.4],
  [73.8, 15.4], [73.4, 16.9], [72.9, 18.9], [72.7, 20.6],
  [72.7, 21.7], [72.2, 21.8], [72.0, 21.3], [71.1, 20.7], [70.2, 20.9],
  [69.0, 22.2], [69.8, 22.6], [70.4, 22.9], [69.6, 23.0], [68.8, 23.0],
  [68.2, 23.6], [67.0, 24.8], [66.5, 25.2], [61, 25], [56, 27], [50, 29], [52, 25], [59, 22],
  [52, 16], [44, 13], [39, 20], [35, 28], [34, 34], [36, 37],
  [27, 37], [26, 41], [23, 37], [19, 40], [14, 45], [18, 40],
  [15, 38], [10, 44], [5, 43], [-1, 37], [-5, 36], [-9, 37],
];

const UK: LonLat[] = [
  [-5.5, 50], [-3, 51], [-4, 54], [-5, 58], [-1.5, 58],
  [-1, 55], [1.8, 52.5], [1.2, 51], [-2, 50.5], [-5.5, 50],
];

const IRELAND: LonLat[] = [
  [-10, 52], [-9.5, 54.5], [-6, 55], [-6, 52.5], [-10, 52],
];

const ICELAND: LonLat[] = [
  [-24, 64], [-22, 66], [-14, 66], [-15, 64], [-24, 64],
];

const AFRICA: LonLat[] = [
  [-17, 15], [-16, 21], [-11, 28], [-6, 35], [3, 37], [10, 37],
  [12, 33], [20, 32], [25, 32], [32, 31], [37, 22], [43, 12],
  [51, 11], [48, 3], [41, -3], [40, -11], [36, -18], [33, -26],
  [28, -33], [20, -35], [17, -30], [14, -22], [12, -13], [12, -5],
  [9, 4], [2, 6], [-5, 5], [-11, 6], [-15, 11], [-17, 15],
];

const MADAGASCAR: LonLat[] = [
  [44, -25], [47, -25], [50, -14], [48, -13], [45, -17], [44, -25],
];

const SRI_LANKA: LonLat[] = [
  [80.0, 9.7], [80.6, 9.2], [81.3, 8.5], [81.8, 7.5],
  [81.2, 6.2], [80.3, 6.0], [79.8, 6.9], [79.8, 8.2], [80.0, 9.7],
];

const JAPAN: LonLat[] = [
  [130, 31], [131, 34], [136, 34], [140, 36], [141, 40],
  [145, 43], [141, 44], [139, 39], [135, 36], [130, 33], [130, 31],
];

const TAIWAN: LonLat[] = [
  [120.2, 22], [121.8, 22.5], [121.7, 25], [120.5, 24.5], [120.2, 22],
];

const PHILIPPINES: LonLat[] = [
  [120, 14], [122, 18], [124, 15], [126, 7], [122, 6], [121, 10], [120, 14],
];

const SUMATRA: LonLat[] = [
  [95, 5], [99, 3], [104, -2], [106, -6], [103, -5], [98, 0], [95, 5],
];

const JAVA: LonLat[] = [
  [106, -6.5], [114, -7.5], [114.5, -8.5], [106, -7.5], [106, -6.5],
];

const BORNEO: LonLat[] = [
  [109, 1], [115, 6], [119, 5], [117, -2], [111, -3], [109, 1],
];

const NEW_GUINEA: LonLat[] = [
  [132, -2], [140, -3], [148, -7], [150, -10], [143, -9], [136, -5], [132, -2],
];

const AUSTRALIA: LonLat[] = [
  [114, -22], [122, -17], [131, -12], [136, -12], [136, -15],
  [141, -16], [143, -11], [146, -17], [150, -22], [153, -27],
  [151, -34], [149, -37], [141, -38], [136, -34], [131, -32],
  [124, -33], [115, -34], [113, -26], [114, -22],
];

const TASMANIA: LonLat[] = [
  [145, -41], [148, -41], [147.5, -43.5], [145, -43], [145, -41],
];

const NEW_ZEALAND_NORTH: LonLat[] = [
  [173, -35], [178, -37.5], [176, -41], [174, -40], [173, -35],
];

const NEW_ZEALAND_SOUTH: LonLat[] = [
  [172, -41], [174, -42], [170, -46], [167, -45.5], [172, -41],
];

// Accurate simplified Survey of India outline in [lon, lat] degrees (clockwise from northern crown)
const INDIA: LonLat[] = [
  // Jammu & Kashmir + Ladakh — detailed Survey of India northern crown
  [72.52, 36.75], [72.90, 36.88], [73.36, 36.94], [73.88, 37.03], [74.42, 37.09],
  [74.90, 37.08], [75.34, 36.94], [75.80, 36.83], [76.14, 36.63], [76.56, 36.36],
  [76.96, 36.10], [77.38, 35.84], [77.78, 35.58], [78.18, 35.70], [78.68, 35.92],
  [79.18, 35.90], [79.58, 35.68], [79.92, 35.25], [80.05, 34.72], [79.90, 34.25],
  [79.62, 33.86], [79.32, 33.65], [79.52, 33.30], [79.42, 32.95], [79.05, 32.68],
  [78.72, 32.30], [78.68, 31.82],
  // Himachal Pradesh & Uttarakhand
  [79.2, 31.2], [80.1, 30.5], [81.0, 29.8], [80.1, 28.8],
  // Nepal border (UP & Bihar)
  [81.3, 28.1], [82.7, 27.6], [84.3, 27.4], [85.8, 26.8], [87.4, 26.4],
  [88.1, 26.7],
  // Sikkim
  [88.0, 27.5], [88.2, 28.1], [88.9, 27.9], [88.9, 27.1],
  // North Bengal & Bhutan border
  [89.4, 26.7], [90.4, 26.8], [91.5, 26.9], [92.1, 27.1],
  // Arunachal Pradesh
  [92.0, 27.8], [93.2, 28.2], [94.4, 29.0], [95.6, 29.3], [96.7, 28.7],
  [97.4, 28.0], [96.8, 27.3], [96.0, 26.8],
  // Nagaland, Manipur, Mizoram
  [95.2, 26.3], [94.8, 25.5], [94.6, 24.6], [94.1, 23.8], [93.3, 23.3],
  [93.2, 22.5], [92.9, 21.9], [92.3, 22.2], [92.2, 23.4],
  // Tripura & Assam / Meghalaya around Bangladesh border
  [92.0, 24.1], [91.6, 23.3], [91.2, 23.0], [91.1, 23.8], [91.6, 24.4],
  [92.3, 24.9], [91.4, 25.2], [90.2, 25.2], [89.8, 25.8], [89.4, 26.2],
  [88.7, 26.3], [88.2, 25.8], [88.8, 25.1], [88.4, 24.3], [88.9, 23.2],
  [89.1, 22.0], [88.7, 21.6],
  // East coast: West Bengal -> Odisha -> Andhra Pradesh -> Tamil Nadu -> Kanyakumari
  [87.6, 21.6], [86.9, 20.7], [86.2, 19.9], [85.0, 19.0], [83.4, 17.7],
  [82.3, 16.9], [81.2, 16.0], [80.2, 15.2], [80.1, 14.2], [80.3, 13.1],
  [79.9, 12.0], [79.8, 10.9], [79.8, 10.2], [79.2, 9.7], [79.0, 9.2],
  [78.2, 8.8], [77.6, 8.1],
  // West coast: Kerala -> Karnataka -> Goa -> Maharashtra
  [76.9, 8.7], [76.2, 10.0], [75.6, 11.4], [74.9, 12.8], [74.4, 14.4],
  [73.8, 15.4], [73.4, 16.9], [72.9, 18.9], [72.7, 20.6],
  // Gujarat: Gulf of Khambhat -> Kathiawar (Saurashtra) -> Gulf of Kutch -> Rann of Kutch
  [72.7, 21.7], [72.2, 21.8], [72.0, 21.3], [71.1, 20.7], [70.2, 20.9],
  [69.0, 22.2], [69.8, 22.6], [70.4, 22.9], [69.6, 23.0], [68.8, 23.0],
  [68.2, 23.6], [68.7, 24.1], [69.6, 24.4], [70.9, 24.4], [71.1, 24.9],
  // Rajasthan, Punjab & western Jammu & Kashmir (Mirpur, Poonch, Muzaffarabad, Kishenganga, Chitral-Wakhan)
  [70.2, 25.8], [69.6, 26.8], [70.2, 27.8], [71.4, 28.0], [72.6, 29.0],
  [73.4, 29.9], [74.0, 30.8], [74.60, 31.60], [74.68, 32.05], [74.45, 32.38],
  [73.92, 32.82], [73.62, 33.18], [73.60, 33.62], [73.50, 34.05], [73.78, 34.35],
  [73.92, 34.62], [73.55, 34.95], [73.12, 35.22], [72.82, 35.58], [72.55, 35.95],
  [72.42, 36.45], [72.52, 36.75],
];

// Used for solid land fill (Eurasia split at 78E so every piece spans <120° for exact horizon clipping)
const LAND_FILL_POLYGONS: LonLat[][] = [
  NORTH_AMERICA,
  GREENLAND,
  CUBA,
  SOUTH_AMERICA,
  EUROPE_WEST_ASIA,
  EAST_ASIA,
  UK,
  IRELAND,
  ICELAND,
  AFRICA,
  MADAGASCAR,
  SRI_LANKA,
  JAPAN,
  TAIWAN,
  PHILIPPINES,
  SUMATRA,
  JAVA,
  BORNEO,
  NEW_GUINEA,
  AUSTRALIA,
  TASMANIA,
  NEW_ZEALAND_NORTH,
  NEW_ZEALAND_SOUTH,
];

// Used for crisp coastline stroke (unified Eurasia has no seam line!)
const COASTLINE_POLYGONS: LonLat[][] = [
  NORTH_AMERICA,
  GREENLAND,
  CUBA,
  SOUTH_AMERICA,
  EURASIA_COAST,
  UK,
  IRELAND,
  ICELAND,
  AFRICA,
  MADAGASCAR,
  SRI_LANKA,
  JAPAN,
  TAIWAN,
  PHILIPPINES,
  SUMATRA,
  JAVA,
  BORNEO,
  NEW_GUINEA,
  AUSTRALIA,
  TASMANIA,
  NEW_ZEALAND_NORTH,
  NEW_ZEALAND_SOUTH,
];

/**
 * Standard right-handed spherical conversion:
 * - lat +90 -> (0, +1, 0) North Pole (UP)
 * - lat  0, lon   0 -> (0, 0, +1) Prime Meridian (toward viewer at yaw=0, pitch=0)
 * - lat  0, lon +90 -> (+1, 0, 0) East (RIGHT)
 * - lat  0, lon -90 -> (-1, 0, 0) West (LEFT)
 */
function latLonToVec3(lat: number, lon: number): Vec3 {
  const latRad = lat * DEG;
  const lonRad = lon * DEG;
  const cosLat = Math.cos(latRad);
  return {
    x: cosLat * Math.sin(lonRad),
    y: Math.sin(latRad),
    z: cosLat * Math.cos(lonRad),
  };
}

function rotatePoint(p: Vec3, yaw: number, pitch: number): Vec3 {
  // Rotate around Y axis (yaw)
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  // Rotate around X axis (pitch)
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return {x: x1, y: y2, z: z2};
}

function screenToLonLat(
  px: number,
  py: number,
  cx: number,
  cy: number,
  r: number,
  yaw: number,
  pitch: number,
): LonLat | null {
  const x2 = (px - cx) / r;
  const y2 = (cy - py) / r;
  const r2 = x2 * x2 + y2 * y2;
  if (r2 > 1) return null;
  const z2 = Math.sqrt(1 - r2);

  // Inverse pitch rotation (around X axis by -pitch)
  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y1 = y2 * cosX + z2 * sinX;
  const z1 = -y2 * sinX + z2 * cosX;

  // Inverse yaw rotation (around Y axis by -yaw)
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const x = x2 * cosY - z1 * sinY;
  const z = x2 * sinY + z1 * cosY;

  const lat = Math.asin(Math.max(-1, Math.min(1, y1))) / DEG;
  const lon = Math.atan2(x, z) / DEG;
  return [lon, lat];
}

function shortestAngleDelta(from: number, to: number): number {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function pointInPolygon(lon: number, lat: number, poly: LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];

    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lon: number, lat: number): boolean {
  for (let i = 0; i < COASTLINE_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, COASTLINE_POLYGONS[i])) return true;
  }
  return false;
}

function buildLandDots(totalSamples: number): Vec3[] {
  const dots: Vec3[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < totalSamples; i++) {
    const y = 1 - (i / (totalSamples - 1)) * 2;
    const lat = Math.asin(Math.max(-1, Math.min(1, y))) / DEG;
    if (lat < -62) continue; // skip Antarctica dots (we render polar cap subtly)
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    const lon = Math.atan2(x, z) / DEG;
    if (isLand(lon, lat)) {
      dots.push({x, y, z});
    }
  }
  return dots;
}

/**
 * Subdivide polygon edges in 3D so great-circle edges wrap cleanly around the sphere.
 */
function densifyPolygonToVec3(poly: LonLat[], maxStepDeg = 5): Vec3[] {
  const out: Vec3[] = [];
  for (let i = 0; i < poly.length - 1; i++) {
    const [lon1, lat1] = poly[i];
    const [lon2, lat2] = poly[i + 1];
    const dist = Math.hypot(lon2 - lon1, lat2 - lat1);
    const steps = Math.max(1, Math.ceil(dist / maxStepDeg));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push(latLonToVec3(lat1 + (lat2 - lat1) * t, lon1 + (lon2 - lon1) * t));
    }
  }
  return out;
}

/**
 * Sutherland-Hodgman clip of a rotated 3D polygon against the front hemisphere plane (z >= 0).
 * Inserts smooth horizon arc points between consecutive clipped exit/entry vertices along
 * the shorter arc of the unit limb circle.
 */
function clipPolygonFront(pts: Vec3[]): Vec3[] {
  const n = pts.length;
  if (n < 3) return [];

  let anyFront = false;
  for (let i = 0; i < n; i++) {
    if (pts[i].z >= 0) {
      anyFront = true;
      break;
    }
  }
  if (!anyFront) return [];

  const clipped: Vec3[] = [];
  const normalizeHorizon = (a: Vec3, b: Vec3): Vec3 => {
    const t = a.z / (a.z - b.z);
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    const len = Math.hypot(x, y) || 1;
    return {x: x / len, y: y / len, z: 0};
  };

  for (let i = 0; i < n; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const currIn = curr.z >= 0;
    const nextIn = next.z >= 0;

    if (currIn && nextIn) {
      clipped.push(next);
    } else if (currIn && !nextIn) {
      clipped.push(normalizeHorizon(curr, next));
    } else if (!currIn && nextIn) {
      const entry = normalizeHorizon(curr, next);
      // If there's a previous exit point on the horizon, bridge along the shorter limb arc
      if (clipped.length > 0 && clipped[clipped.length - 1].z === 0) {
        const prev = clipped[clipped.length - 1];
        const a1 = Math.atan2(prev.y, prev.x);
        let a2 = Math.atan2(entry.y, entry.x);
        let delta = a2 - a1;
        if (delta > Math.PI) delta -= Math.PI * 2;
        if (delta < -Math.PI) delta += Math.PI * 2;
        const arcSteps = Math.max(2, Math.ceil(Math.abs(delta) / 0.1));
        for (let k = 1; k < arcSteps; k++) {
          const ang = a1 + (delta * k) / arcSteps;
          clipped.push({x: Math.cos(ang), y: Math.sin(ang), z: 0});
        }
      }
      clipped.push(entry);
      clipped.push(next);
    }
  }

  // Close horizon bridge between trailing exit point and leading entry point
  if (
    clipped.length >= 2 &&
    clipped[0].z === 0 &&
    clipped[clipped.length - 1].z === 0
  ) {
    const prev = clipped[clipped.length - 1];
    const entry = clipped[0];
    const a1 = Math.atan2(prev.y, prev.x);
    const a2 = Math.atan2(entry.y, entry.x);
    let delta = a2 - a1;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    const arcSteps = Math.max(2, Math.ceil(Math.abs(delta) / 0.1));
    for (let k = 1; k < arcSteps; k++) {
      const ang = a1 + (delta * k) / arcSteps;
      clipped.push({x: Math.cos(ang), y: Math.sin(ang), z: 0});
    }
  }

  return clipped;
}

function interpolateArc(a: Vec3, b: Vec3, steps: number, altitude = 0.16): Vec3[] {
  const pts: Vec3[] = [];
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const omega = Math.acos(dot);
  const sinOmega = Math.sin(omega);

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let x: number;
    let y: number;
    let z: number;

    if (sinOmega < 1e-4) {
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t;
      z = a.z + (b.z - a.z) * t;
    } else {
      const k1 = Math.sin((1 - t) * omega) / sinOmega;
      const k2 = Math.sin(t * omega) / sinOmega;
      x = a.x * k1 + b.x * k2;
      y = a.y * k1 + b.y * k2;
      z = a.z * k1 + b.z * k2;
    }

    const lift = 1 + Math.sin(t * Math.PI) * altitude;
    pts.push({x: x * lift, y: y * lift, z: z * lift});
  }
  return pts;
}

// Precompute static geometry once at module load
const LAND_FILL_VECS = LAND_FILL_POLYGONS.map((p) => densifyPolygonToVec3(p, 5));
const COASTLINE_VECS = COASTLINE_POLYGONS.map((p) => densifyPolygonToVec3(p, 4.5));
const INDIA_VEC = densifyPolygonToVec3(INDIA, 0.45);
const INDIA_LABEL_VEC = latLonToVec3(22.2, 79.0);
const GREENLAND_VEC = densifyPolygonToVec3(GREENLAND, 4);
const LAND_DOTS = buildLandDots(5200);

// Antarctica polar ring for realistic polar cap
const ANTARCTICA_RING: Vec3[] = [];
for (let lon = -180; lon < 180; lon += 6) {
  const wobble = Math.sin(lon * 3 * DEG) * 2.5 + Math.cos(lon * 5 * DEG) * 1.5;
  ANTARCTICA_RING.push(latLonToVec3(-70 + wobble, lon));
}

const HUB_VECS = HUBS.map((h) => ({...h, vec: latLonToVec3(h.lat, h.lon)}));
const ARC_PATHS = ARCS.map(([i, j]) =>
  interpolateArc(HUB_VECS[i].vec, HUB_VECS[j].vec, 40, 0.16),
);

const INDIA_CITY_VECS = INDIA_CITIES.map((c) => ({
  ...c,
  vec: latLonToVec3(c.lat, c.lon),
}));
const INDIA_ARC_PATHS = INDIA_ARCS.map(([i, j]) => {
  const a = INDIA_CITY_VECS[i].vec;
  const b = INDIA_CITY_VECS[j].vec;
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const angle = Math.acos(dot);
  const lift = Math.max(0.012, Math.min(0.042, angle * 0.095));
  return interpolateArc(a, b, 28, lift);
});

export function InteractiveGlobe() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [zoomedIn, setZoomedIn] = useState(false);
  const [hoveringIndia, setHoveringIndia] = useState(false);

  // Start centered smoothly over India, Arabian Sea, Middle East & Europe
  const stateRef = useRef({
    yaw: WORLD_YAW_INITIAL,
    pitch: WORLD_PITCH_INITIAL,
    velYaw: 0,
    velPitch: 0,
    zoom: 1,
    targetZoom: 1,
    targetYaw: WORLD_YAW_INITIAL,
    targetPitch: WORLD_PITCH_INITIAL,
    isAnimatingToTarget: false,
    isDragging: false,
    downX: 0,
    downY: 0,
    lastX: 0,
    lastY: 0,
    pointerMoved: 0,
    pointerX: -999,
    pointerY: -999,
    width: 460,
    height: 460,
    time: 0,
  });

  const zoomToIndia = () => {
    const s = stateRef.current;
    s.targetZoom = INDIA_ZOOM_TARGET;
    s.targetYaw = INDIA_YAW_TARGET;
    s.targetPitch = INDIA_PITCH_TARGET;
    s.velYaw = 0;
    s.velPitch = 0;
    s.isAnimatingToTarget = true;
    setZoomedIn(true);
    setHoveringIndia(false);
  };

  const zoomToWorld = () => {
    const s = stateRef.current;
    s.targetZoom = 1;
    s.targetYaw = WORLD_YAW_INITIAL;
    s.targetPitch = WORLD_PITCH_INITIAL;
    s.velYaw = 0;
    s.velPitch = 0;
    s.isAnimatingToTarget = true;
    setZoomedIn(false);
  };

  const hitTestIndia = (px: number, py: number): boolean => {
    const s = stateRef.current;
    const cx = s.width / 2;
    const cy = s.height / 2;
    const baseR = s.width * 0.4;
    const r = baseR * s.zoom;

    // Must be within visible circular globe lens
    if (Math.hypot(px - cx, py - cy) > baseR) return false;

    const lonLat = screenToLonLat(px, py, cx, cy, r, s.yaw, s.pitch);
    if (lonLat && pointInPolygon(lonLat[0], lonLat[1], INDIA)) {
      return true;
    }

    // Also allow clicking near the INDIA label or Kolkata / Mumbai pins in world view
    if (s.targetZoom <= 1.05) {
      const lbl = rotatePoint(INDIA_LABEL_VEC, s.yaw, s.pitch);
      if (lbl.z > 0.25) {
        if (Math.hypot(px - (cx + lbl.x * r), py - (cy - lbl.y * r)) < 28) {
          return true;
        }
      }
      for (const hubIdx of [0, 1]) {
        const hp = rotatePoint(HUB_VECS[hubIdx].vec, s.yaw, s.pitch);
        if (hp.z > 0.04) {
          if (Math.hypot(px - (cx + hp.x * r), py - (cy - hp.y * r)) < 18) {
            return true;
          }
        }
      }
    }

    return false;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const size = Math.max(260, Math.min(rect.width, 480));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stateRef.current.width = size;
      stateRef.current.height = size;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const recenterIndiaIfNeeded = () => {
      const s = stateRef.current;
      if (s.targetZoom <= 1.25 || s.isDragging) return;
      const offYaw = Math.abs(shortestAngleDelta(s.yaw, INDIA_YAW_TARGET));
      const offPitch = Math.abs(s.pitch - INDIA_PITCH_TARGET);
      if (offYaw > 0.015 || offPitch > 0.015) {
        s.targetYaw = INDIA_YAW_TARGET;
        s.targetPitch = INDIA_PITCH_TARGET;
        s.velYaw = 0;
        s.velPitch = 0;
        s.isAnimatingToTarget = true;
      }
    };

    const handleOutsidePointerDown = (e: PointerEvent) => {
      if (container.contains(e.target as Node)) return;
      recenterIndiaIfNeeded();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && stateRef.current.targetZoom > 1.05) {
        zoomToWorld();
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', recenterIndiaIfNeeded, {passive: true});
    document.addEventListener('pointerdown', handleOutsidePointerDown);

    let rafId = 0;

    const render = () => {
      const s = stateRef.current;
      const w = s.width;
      const h = s.height;
      const cx = w / 2;
      const cy = h / 2;
      const baseR = w * 0.4;

      if (!prefersReduced) {
        s.time += 0.012;
      }

      // Smooth zoom & camera target interpolation (shortest angular delta for yaw)
      const ease = prefersReduced ? 1 : 0.095;
      if (Math.abs(s.targetZoom - s.zoom) > 0.001) {
        s.zoom += (s.targetZoom - s.zoom) * ease;
      } else {
        s.zoom = s.targetZoom;
      }

      if (s.isAnimatingToTarget && !s.isDragging) {
        const dYaw = shortestAngleDelta(s.yaw, s.targetYaw);
        const dPitch = s.targetPitch - s.pitch;
        s.yaw += dYaw * ease;
        s.pitch += dPitch * ease;
        if (
          Math.abs(s.targetZoom - s.zoom) < 0.004 &&
          Math.abs(dYaw) < 0.002 &&
          Math.abs(dPitch) < 0.002
        ) {
          s.zoom = s.targetZoom;
          s.yaw = s.targetYaw;
          s.pitch = s.targetPitch;
          s.isAnimatingToTarget = false;
        }
      } else if (!s.isDragging) {
        if (Math.abs(s.velYaw) > 0.0001 || Math.abs(s.velPitch) > 0.0001) {
          s.yaw += s.velYaw;
          s.pitch = Math.max(-1.05, Math.min(1.05, s.pitch + s.velPitch));
          s.velYaw *= 0.94;
          s.velPitch *= 0.94;
        } else if (!prefersReduced && s.zoom <= 1.05 && s.targetZoom <= 1.05) {
          // Idle auto-rotation only in world view
          s.yaw += 0.0022;
        }
      }

      const r = baseR * s.zoom;
      const worldAlpha = Math.max(0, Math.min(1, 1 - (s.zoom - 1.15) / 0.65));
      const indiaAlpha = Math.max(0, Math.min(1, (s.zoom - 1.25) / 1.05));

      ctx.clearRect(0, 0, w, h);

      // 1. Soft ground shadow beneath sphere on cream background
      const shadowGrad = ctx.createRadialGradient(
        cx,
        cy + baseR * 1.07,
        baseR * 0.08,
        cx,
        cy + baseR * 1.07,
        baseR * 0.72,
      );
      shadowGrad.addColorStop(0, 'rgba(14, 19, 36, 0.22)');
      shadowGrad.addColorStop(1, 'rgba(14, 19, 36, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + baseR * 1.07, baseR * 0.72, baseR * 0.13, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Crisp sky-blue atmospheric outer halo
      const haloGrad = ctx.createRadialGradient(
        cx,
        cy,
        baseR * 0.92,
        cx,
        cy,
        baseR * 1.15,
      );
      haloGrad.addColorStop(0, 'rgba(92, 178, 240, 0.34)');
      haloGrad.addColorStop(0.55, 'rgba(92, 178, 240, 0.12)');
      haloGrad.addColorStop(1, 'rgba(92, 178, 240, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // 3. Realistic Earth cerulean-to-deep-cobalt ocean sphere (circular lens clip at baseR)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(
        cx - baseR * 0.32,
        cy - baseR * 0.3,
        baseR * 0.05,
        cx,
        cy,
        baseR * 1.04,
      );
      oceanGrad.addColorStop(0, '#4DA6E8');
      oceanGrad.addColorStop(0.38, '#1F6FB8');
      oceanGrad.addColorStop(0.76, '#104884');
      oceanGrad.addColorStop(1, '#092A56');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

      // 4. Subtle latitude & longitude graticule (occluded to front hemisphere)
      ctx.lineWidth = 0.75;
      for (const lat of [-60, -30, 0, 30, 60]) {
        ctx.strokeStyle =
          lat === 0 ? 'rgba(255, 255, 255, 0.24)' : 'rgba(255, 255, 255, 0.11)';
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = rotatePoint(latLonToVec3(lat, lon), s.yaw, s.pitch);
          if (p.z > 0) {
            const px = cx + p.x * r;
            const py = cy - p.y * r;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lon = -150; lon <= 180; lon += 30) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.beginPath();
        let started = false;
        for (let lat = -85; lat <= 85; lat += 4) {
          const p = rotatePoint(latLonToVec3(lat, lon), s.yaw, s.pitch);
          if (p.z > 0) {
            const px = cx + p.x * r;
            const py = cy - p.y * r;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 5. Realistic snowy Antarctica polar cap
      const antRot = ANTARCTICA_RING.map((pt) => rotatePoint(pt, s.yaw, s.pitch));
      const antClipped = clipPolygonFront(antRot);
      if (antClipped.length >= 3) {
        ctx.fillStyle = 'rgba(240, 246, 255, 0.88)';
        ctx.beginPath();
        ctx.moveTo(cx + antClipped[0].x * r, cy - antClipped[0].y * r);
        for (let i = 1; i < antClipped.length; i++) {
          ctx.lineTo(cx + antClipped[i].x * r, cy - antClipped[i].y * r);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Natural lush Earth green landmasses with sunlit shading
      const landGrad = ctx.createRadialGradient(
        cx - baseR * 0.28,
        cy - baseR * 0.28,
        baseR * 0.08,
        cx,
        cy,
        baseR * 1.05,
      );
      landGrad.addColorStop(0, '#72B860');
      landGrad.addColorStop(0.5, '#4A8E4B');
      landGrad.addColorStop(1, '#265630');
      ctx.fillStyle = landGrad;

      for (let pIdx = 0; pIdx < LAND_FILL_VECS.length; pIdx++) {
        const poly = LAND_FILL_VECS[pIdx];
        const rotated = poly.map((pt) => rotatePoint(pt, s.yaw, s.pitch));
        const clipped = clipPolygonFront(rotated);
        if (clipped.length < 3) continue;

        ctx.beginPath();
        ctx.moveTo(cx + clipped[0].x * r, cy - clipped[0].y * r);
        for (let i = 1; i < clipped.length; i++) {
          ctx.lineTo(cx + clipped[i].x * r, cy - clipped[i].y * r);
        }
        ctx.closePath();
        ctx.fill();
      }

      // Greenland subtle ice-cap tint
      const greenRot = GREENLAND_VEC.map((pt) => rotatePoint(pt, s.yaw, s.pitch));
      const greenClipped = clipPolygonFront(greenRot);
      if (greenClipped.length >= 3) {
        ctx.fillStyle = 'rgba(232, 242, 252, 0.85)';
        ctx.beginPath();
        ctx.moveTo(cx + greenClipped[0].x * r, cy - greenClipped[0].y * r);
        for (let i = 1; i < greenClipped.length; i++) {
          ctx.lineTo(cx + greenClipped[i].x * r, cy - greenClipped[i].y * r);
        }
        ctx.closePath();
        ctx.fill();
      }

      // 6. Subtle land texture dot-matrix masked strictly to real landmasses
      const dotScale = 1 + (s.zoom - 1) * 0.2;
      for (let i = 0; i < LAND_DOTS.length; i++) {
        const p = rotatePoint(LAND_DOTS[i], s.yaw, s.pitch);
        if (p.z <= 0.02) continue;
        const px = cx + p.x * r;
        const py = cy - p.y * r;
        if (Math.hypot(px - cx, py - cy) > baseR + 4) continue;
        const depth = Math.min(1, p.z);
        const alpha = 0.08 + depth * 0.14;
        const dotR = (0.75 + depth * 0.6) * dotScale;
        ctx.fillStyle = `rgba(254, 244, 228, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Crisp light coastline strokes (unified Eurasia -> zero internal seam)
      ctx.lineWidth = 0.9;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (let pIdx = 0; pIdx < COASTLINE_VECS.length; pIdx++) {
        const poly = COASTLINE_VECS[pIdx];
        const n = poly.length;
        ctx.strokeStyle = 'rgba(254, 244, 228, 0.42)';
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= n; i++) {
          const p = rotatePoint(poly[i % n], s.yaw, s.pitch);
          if (p.z > 0.005) {
            const px = cx + p.x * r;
            const py = cy - p.y * r;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 7b. Highlighted INDIA polygon in vivid saffron-gold with crisp cream border
      const indiaRot = INDIA_VEC.map((pt) => rotatePoint(pt, s.yaw, s.pitch));
      const indiaClipped = clipPolygonFront(indiaRot);
      if (indiaClipped.length >= 3) {
        const indiaGrad = ctx.createLinearGradient(
          cx - baseR * 0.15,
          cy - baseR * 0.35,
          cx + baseR * 0.25,
          cy + baseR * 0.25,
        );
        indiaGrad.addColorStop(0, '#FF9933');
        indiaGrad.addColorStop(0.55, '#F4B938');
        indiaGrad.addColorStop(1, '#E67E22');
        ctx.fillStyle = indiaGrad;
        ctx.beginPath();
        ctx.moveTo(cx + indiaClipped[0].x * r, cy - indiaClipped[0].y * r);
        for (let i = 1; i < indiaClipped.length; i++) {
          ctx.lineTo(cx + indiaClipped[i].x * r, cy - indiaClipped[i].y * r);
        }
        ctx.closePath();
        ctx.fill();

        // Crisp highlighted border around India
        ctx.lineWidth = s.zoom > 1.3 ? 2.1 : 1.65;
        ctx.strokeStyle = '#FEF4E4';
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= indiaRot.length; i++) {
          const p = indiaRot[i % indiaRot.length];
          if (p.z > 0.005) {
            const px = cx + p.x * r;
            const py = cy - p.y * r;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // Subtle "INDIA" label in world view (fades out as pan-India network fades in)
      if (worldAlpha > 0.02) {
        const indiaLbl = rotatePoint(INDIA_LABEL_VEC, s.yaw, s.pitch);
        if (indiaLbl.z > 0.28) {
          const lx = cx + indiaLbl.x * r;
          const ly = cy - indiaLbl.y * r;
          ctx.save();
          ctx.globalAlpha = worldAlpha;
          ctx.font = '700 10.5px "Space Grotesk", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(14, 19, 36, 0.72)';
          ctx.fillText('INDIA', lx + 0.5, ly + 0.8);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText('INDIA', lx, ly);
          ctx.restore();
        }
      }

      // 7c. Pan-India domestic connection arcs (fades in smoothly when zoom > 1.25)
      if (indiaAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = indiaAlpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let a = 0; a < INDIA_ARC_PATHS.length; a++) {
          const path = INDIA_ARC_PATHS[a];

          // Soft cream halo behind arc for legibility over saffron-gold fill
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = 'rgba(254, 244, 228, 0.36)';
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], s.yaw, s.pitch);
            if (p.z > 0.05) {
              const px = cx + p.x * r;
              const py = cy - p.y * r;
              if (!started) {
                ctx.moveTo(px, py);
                started = true;
              } else {
                ctx.lineTo(px, py);
              }
            } else {
              started = false;
            }
          }
          ctx.stroke();

          // Crisp deep-ink / crimson-weighted arc line (Kolkata radiating lines stand out)
          const isFromKolkata = INDIA_ARCS[a][0] === 0;
          ctx.lineWidth = isFromKolkata ? 1.45 : 1.05;
          ctx.strokeStyle = isFromKolkata
            ? 'rgba(217, 35, 46, 0.78)'
            : 'rgba(14, 19, 36, 0.68)';
          ctx.beginPath();
          started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], s.yaw, s.pitch);
            if (p.z > 0.05) {
              const px = cx + p.x * r;
              const py = cy - p.y * r;
              if (!started) {
                ctx.moveTo(px, py);
                started = true;
              } else {
                ctx.lineTo(px, py);
              }
            } else {
              started = false;
            }
          }
          ctx.stroke();

          // Subtle traveling light bead along arc (disabled for reduced motion)
          if (!prefersReduced) {
            const speed = isFromKolkata ? 0.52 : 0.36;
            const t = (s.time * speed + a * 0.13) % 1;
            const idx = Math.floor(t * (path.length - 1));
            const p = rotatePoint(path[idx], s.yaw, s.pitch);
            if (p.z > 0.08) {
              ctx.fillStyle = '#FEF4E4';
              ctx.beginPath();
              ctx.arc(cx + p.x * r, cy - p.y * r, isFromKolkata ? 2.1 : 1.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Pan-India city pins & readable non-overlapping labels
        for (let i = 0; i < INDIA_CITY_VECS.length; i++) {
          const city = INDIA_CITY_VECS[i];
          const p = rotatePoint(city.vec, s.yaw, s.pitch);
          if (p.z <= 0.08) continue;

          const px = cx + p.x * r;
          const py = cy - p.y * r;

          if (city.primary) {
            const pulse = prefersReduced ? 0 : (Math.sin(s.time * 3) + 1) * 0.5;
            ctx.strokeStyle = `rgba(217, 35, 46, ${(0.38 + (1 - pulse) * 0.42).toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(px, py, 8 + pulse * 4.5, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#FEF4E4';
            ctx.beginPath();
            ctx.arc(px, py, 5.6, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#D9232E';
            ctx.beginPath();
            ctx.arc(px, py, 3.9, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#FEF4E4';
            ctx.beginPath();
            ctx.arc(px, py, 3.4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0E1324';
            ctx.beginPath();
            ctx.arc(px, py, 2.0, 0, Math.PI * 2);
            ctx.fill();
          }

          if (city.label) {
            ctx.font = city.primary
              ? '700 10px "Space Grotesk", system-ui, sans-serif'
              : '600 9px "DM Sans", system-ui, sans-serif';
            ctx.textAlign = city.align ?? 'left';
            ctx.textBaseline = 'middle';
            const lx = px + (city.dx ?? 6);
            const ly = py + (city.dy ?? 0);
            ctx.lineWidth = 2.6;
            ctx.strokeStyle = 'rgba(254, 244, 228, 0.88)';
            ctx.strokeText(city.name, lx, ly);
            ctx.fillStyle = city.primary ? '#A1161F' : '#0E1324';
            ctx.fillText(city.name, lx, ly);
          }
        }

        ctx.restore();
      }

      // 8. Soft specular & Fresnel atmospheric rim sheen inside sphere
      const sheenGrad = ctx.createRadialGradient(
        cx - baseR * 0.42,
        cy - baseR * 0.42,
        baseR * 0.02,
        cx - baseR * 0.2,
        cy - baseR * 0.2,
        baseR * 0.95,
      );
      sheenGrad.addColorStop(0, 'rgba(254, 244, 228, 0.14)');
      sheenGrad.addColorStop(0.4, 'rgba(254, 244, 228, 0.02)');
      sheenGrad.addColorStop(1, 'rgba(11, 17, 34, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

      // Subtle dark inner limb shading for crisp 3D volume
      const limbGrad = ctx.createRadialGradient(cx, cy, baseR * 0.72, cx, cy, baseR);
      limbGrad.addColorStop(0, 'rgba(9, 13, 28, 0)');
      limbGrad.addColorStop(1, 'rgba(9, 13, 28, 0.48)');
      ctx.fillStyle = limbGrad;
      ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

      ctx.restore();

      // 9. Crisp outer rim highlight ring
      ctx.strokeStyle = 'rgba(202, 220, 250, 0.34)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.stroke();

      // 10. Marigold great-circle connection arcs (fades out when zooming into India)
      if (worldAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = worldAlpha;
        for (let a = 0; a < ARC_PATHS.length; a++) {
          const path = ARC_PATHS[a];

          // Soft warm outer glow
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], s.yaw, s.pitch);
            if (p.z > 0) {
              const px = cx + p.x * r;
              const py = cy - p.y * r;
              if (!started) {
                ctx.moveTo(px, py);
                started = true;
              } else {
                ctx.lineTo(px, py);
              }
            } else {
              started = false;
            }
          }
          ctx.strokeStyle = 'rgba(244, 185, 56, 0.22)';
          ctx.stroke();

          // Crisp core arc
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], s.yaw, s.pitch);
            if (p.z > 0) {
              const px = cx + p.x * r;
              const py = cy - p.y * r;
              if (!started) {
                ctx.moveTo(px, py);
                started = true;
              } else {
                ctx.lineTo(px, py);
              }
            } else {
              started = false;
            }
          }
          ctx.strokeStyle = 'rgba(244, 185, 56, 0.85)';
          ctx.stroke();

          // Gentle traveling pulse bead along arc (disabled for reduced motion)
          if (!prefersReduced) {
            const t = (s.time * 0.45 + a * 0.17) % 1;
            const idx = Math.floor(t * (path.length - 1));
            const p = rotatePoint(path[idx], s.yaw, s.pitch);
            if (p.z > 0.05) {
              ctx.fillStyle = '#FEF4E4';
              ctx.beginPath();
              ctx.arc(cx + p.x * r, cy - p.y * r, 1.9, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
        ctx.restore();
      }

      // 11. Global hub markers (world view) + hover tooltip (global or Indian city)
      let hoveredTooltip: {name: string; x: number; y: number} | null = null;

      if (worldAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = worldAlpha;
        for (let i = 0; i < HUB_VECS.length; i++) {
          const hub = HUB_VECS[i];
          const p = rotatePoint(hub.vec, s.yaw, s.pitch);
          if (p.z <= 0.04) continue;

          const px = cx + p.x * r;
          const py = cy - p.y * r;
          const depth = Math.min(1, p.z);

          // Outer ring
          if (hub.primary) {
            const pulse = prefersReduced ? 0 : (Math.sin(s.time * 3) + 1) * 0.5;
            ctx.strokeStyle = `rgba(217, 35, 46, ${(0.35 + (1 - pulse) * 0.45).toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(px, py, 8.5 + pulse * 4.5, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(254, 244, 228, ${(0.5 + depth * 0.45).toFixed(3)})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(px, py, 6.2, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#D9232E';
            ctx.beginPath();
            ctx.arc(px, py, 4.4, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.strokeStyle = `rgba(14, 19, 36, ${(0.45 + depth * 0.3).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(px, py, 3.6, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = `rgba(244, 185, 56, ${(0.45 + depth * 0.45).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(px, py, 5.4, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#F4B938';
            ctx.beginPath();
            ctx.arc(px, py, 2.8, 0, Math.PI * 2);
            ctx.fill();
          }

          if (worldAlpha > 0.4) {
            const dist = Math.hypot(s.pointerX - px, s.pointerY - py);
            if (dist < 18) {
              hoveredTooltip = {name: hub.name, x: px, y: py};
            }
          }
        }
        ctx.restore();
      }

      // Check hover for any Indian city while zoomed in
      if (indiaAlpha > 0.35) {
        let bestDist = 16;
        for (let i = 0; i < INDIA_CITY_VECS.length; i++) {
          const city = INDIA_CITY_VECS[i];
          const p = rotatePoint(city.vec, s.yaw, s.pitch);
          if (p.z <= 0.08) continue;
          const px = cx + p.x * r;
          const py = cy - p.y * r;
          if (Math.hypot(px - cx, py - cy) > baseR) continue;
          const dist = Math.hypot(s.pointerX - px, s.pointerY - py);
          if (dist < bestDist) {
            bestDist = dist;
            hoveredTooltip = {name: city.name, x: px, y: py};
          }
        }
      }

      if (hoveredTooltip) {
        ctx.font = '600 12px "DM Sans", system-ui, sans-serif';
        const label = hoveredTooltip.name;
        const tw = ctx.measureText(label).width;
        const padX = 10;
        const bw = tw + padX * 2;
        const bh = 26;
        const bx = Math.max(8, Math.min(w - bw - 8, hoveredTooltip.x - bw / 2));
        const by = Math.max(8, hoveredTooltip.y - 36);

        ctx.shadowColor = 'rgba(14, 19, 36, 0.25)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 3;
        ctx.fillStyle = '#FEF4E4';
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 7);
        ctx.fill();
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        ctx.strokeStyle = 'rgba(14, 19, 36, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#0E1324';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + padX, by + bh / 2);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', recenterIndiaIfNeeded);
      document.removeEventListener('pointerdown', handleOutsidePointerDown);
    };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    s.isDragging = true;
    s.isAnimatingToTarget = false;
    s.downX = e.clientX;
    s.downY = e.clientY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.pointerMoved = 0;
    s.velYaw = 0;
    s.velPitch = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const s = stateRef.current;
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    s.pointerX = px;
    s.pointerY = py;

    if (!s.isDragging) {
      if (s.targetZoom <= 1.05) {
        const over = hitTestIndia(px, py);
        if (over !== hoveringIndia) setHoveringIndia(over);
      } else if (hoveringIndia) {
        setHoveringIndia(false);
      }
      return;
    }

    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.pointerMoved += Math.hypot(dx, dy);

    const sens = 0.0075 / Math.max(1, s.zoom);
    s.yaw += dx * sens;
    s.pitch = Math.max(-1.05, Math.min(1.05, s.pitch + dy * sens));
    s.velYaw = dx * sens;
    s.velPitch = dy * sens;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    const wasClick = s.pointerMoved < 6;
    s.isDragging = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasClick && s.targetZoom <= 1.05) {
      const rect = e.currentTarget.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (hitTestIndia(px, py)) {
        zoomToIndia();
      }
    }
  };

  const handlePointerLeave = () => {
    stateRef.current.pointerX = -999;
    stateRef.current.pointerY = -999;
    if (hoveringIndia) setHoveringIndia(false);
  };

  const cursorClass = dragging
    ? 'cursor-grabbing'
    : !zoomedIn && hoveringIndia
      ? 'cursor-pointer'
      : 'cursor-grab';

  return (
    <div
      ref={containerRef}
      className="relative w-full flex flex-col items-center justify-center select-none"
    >
      {zoomedIn && (
        <button
          type="button"
          onClick={zoomToWorld}
          aria-label="Zoom back out to world view"
          className="absolute top-2 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#FEF4E4] px-3.5 py-1.5 text-[12px] font-medium text-[#0E1324] border border-[#0E1324]/15 shadow-sm transition-colors hover:bg-[#F5E6CC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9232E]/60 cursor-pointer"
        >
          ← Back to world
        </button>
      )}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={
          zoomedIn
            ? 'Interactive zoomed-in map of India showing Sratome pan-India network. Drag to explore or press Escape to zoom out.'
            : 'Interactive 3D globe showing Sratome global reach. Click India to zoom in, or drag to rotate.'
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        className={`touch-none ${cursorClass}`}
      />
      <p className="mt-3 text-[13px] text-[#555C6E]">
        {zoomedIn
          ? 'Pan-India network · Drag to explore · Esc to zoom out'
          : 'Click India to zoom in · Drag to rotate'}
      </p>
    </div>
  );
}
