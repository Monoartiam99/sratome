'use client';

import React, {useEffect, useRef, useState} from 'react';

interface GlobeHub {
  name: string;
  lat: number;
  lon: number;
  primary?: boolean;
  major?: boolean;
}

const HUBS: GlobeHub[] = [
  {name: 'Kolkata', lat: 22.57, lon: 88.36, primary: true, major: true},
  {name: 'Mumbai', lat: 19.08, lon: 72.88},
  {name: 'Dubai', lat: 25.2, lon: 55.27, major: true},
  {name: 'London', lat: 51.51, lon: -0.13, major: true},
  {name: 'New York', lat: 40.71, lon: -74.01, major: true},
  {name: 'Singapore', lat: 1.35, lon: 103.82, major: true},
  {name: 'Tokyo', lat: 35.68, lon: 139.69, major: true},
  {name: 'Sydney', lat: -33.87, lon: 151.21, major: true},
  {name: 'Berlin', lat: 52.52, lon: 13.4},
  {name: 'Toronto', lat: 43.65, lon: -79.38},
  {name: 'Cairo', lat: 30.04, lon: 31.24, major: true},
  {name: 'Johannesburg', lat: -26.2, lon: 28.05, major: true},
  {name: 'Lagos', lat: 6.52, lon: 3.38},
  {name: 'Nairobi', lat: -1.29, lon: 36.82},
  {name: 'São Paulo', lat: -23.55, lon: -46.63, major: true},
  {name: 'Bogotá', lat: 4.71, lon: -74.07},
  {name: 'Buenos Aires', lat: -34.6, lon: -58.38},
  {name: 'Los Angeles', lat: 34.05, lon: -118.24, major: true},
  {name: 'Shanghai', lat: 31.23, lon: 121.47, major: true},
  {name: 'Moscow', lat: 55.76, lon: 37.62},
  {name: 'Paris', lat: 48.86, lon: 2.35},
  {name: 'Delhi', lat: 28.61, lon: 77.21},
  {name: 'N\'Djamena', lat: 12.13, lon: 15.05, major: true},
  {name: 'Lima', lat: -12.05, lon: -77.04},
];

const ARCS: Array<[number, number]> = [
  // Primary Sratome corridors from India
  [0, 1], // Kolkata - Mumbai
  [0, 2], // Kolkata - Dubai
  [0, 5], // Kolkata - Singapore
  [0, 18], // Kolkata - Shanghai
  [0, 6], // Kolkata - Tokyo
  [0, 21], // Kolkata - Delhi
  [21, 3], // Delhi - London
  [21, 19], // Delhi - Moscow
  // Europe / Middle East / Africa sweeping links
  [2, 3], // Dubai - London
  [2, 10], // Dubai - Cairo
  [2, 13], // Dubai - Nairobi
  [3, 4], // London - New York
  [3, 8], // London - Berlin
  [3, 20], // London - Paris
  [3, 19], // London - Moscow
  [20, 12], // Paris - Lagos
  [10, 22], // Cairo - N'Djamena
  [10, 13], // Cairo - Nairobi
  [22, 11], // N'Djamena - Johannesburg
  [12, 11], // Lagos - Johannesburg
  [13, 11], // Nairobi - Johannesburg
  [11, 14], // Johannesburg - São Paulo
  // Transatlantic & Americas
  [4, 9], // New York - Toronto
  [4, 17], // New York - Los Angeles
  [4, 14], // New York - São Paulo
  [4, 15], // New York - Bogotá
  [17, 6], // Los Angeles - Tokyo
  [17, 15], // Los Angeles - Bogotá
  [15, 14], // Bogotá - São Paulo
  [15, 23], // Bogotá - Lima
  [23, 16], // Lima - Buenos Aires
  [14, 16], // São Paulo - Buenos Aires
  [14, 3], // São Paulo - London
  [12, 14], // Lagos - São Paulo
  // Asia-Pacific
  [5, 6], // Singapore - Tokyo
  [5, 7], // Singapore - Sydney
  [5, 18], // Singapore - Shanghai
  [18, 6], // Shanghai - Tokyo
  [18, 19], // Shanghai - Moscow
  [6, 7], // Tokyo - Sydney
  [1, 13], // Mumbai - Nairobi
  [11, 7], // Johannesburg - Sydney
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
  {name: 'Kolkata', lat: 22.57, lon: 88.36, primary: true, label: true, dx: 9, dy: 3, align: 'left'},
  {name: 'New Delhi', lat: 28.61, lon: 77.21, label: true, dx: 8, dy: -4, align: 'left'},
  {name: 'Mumbai', lat: 19.08, lon: 72.88, label: true, dx: -8, dy: 2, align: 'right'},
  {name: 'Bengaluru', lat: 12.97, lon: 77.59, label: true, dx: -8, dy: 2, align: 'right'},
  {name: 'Chennai', lat: 13.08, lon: 80.27, label: true, dx: 8, dy: 2, align: 'left'},
  {name: 'Hyderabad', lat: 17.39, lon: 78.49, label: true, dx: 8, dy: 2, align: 'left'},
  {name: 'Ahmedabad', lat: 23.02, lon: 72.57, label: true, dx: -8, dy: -1, align: 'right'},
  {name: 'Pune', lat: 18.52, lon: 73.86, label: false},
  {name: 'Jaipur', lat: 26.91, lon: 75.79, label: true, dx: -8, dy: 1, align: 'right'},
  {name: 'Guwahati', lat: 26.14, lon: 91.74, label: true, dx: 7, dy: -5, align: 'left'},
  {name: 'Kochi', lat: 9.93, lon: 76.27, label: true, dx: -8, dy: 3, align: 'right'},
  {name: 'Lucknow', lat: 26.85, lon: 80.95, label: false},
  {name: 'Indore', lat: 22.72, lon: 75.86, label: false},
  {name: 'Bhubaneswar', lat: 20.3, lon: 85.82, label: true, dx: 8, dy: 5, align: 'left'},
  {name: 'Chandigarh', lat: 30.73, lon: 76.78, label: false},
  {name: 'Patna', lat: 25.59, lon: 85.14, label: true, dx: 0, dy: -10, align: 'center'},
  {name: 'Nagpur', lat: 21.15, lon: 79.09, label: true, dx: 0, dy: -10, align: 'center'},
  {name: 'Srinagar', lat: 34.08, lon: 74.8, label: true, dx: 8, dy: -2, align: 'left'},
];

const INDIA_ARCS: Array<[number, number]> = [
  // Kolkata radiating to major hubs
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 9],
  [0, 15],
  [0, 13],
  [0, 16],
  // North regional mesh
  [1, 14],
  [14, 17],
  [1, 11],
  [1, 8],
  [11, 15],
  // West & Central regional mesh
  [2, 7],
  [2, 6],
  [6, 8],
  [6, 12],
  [12, 16],
  [2, 16],
  [7, 5],
  [12, 1],
  // South regional mesh
  [5, 3],
  [5, 4],
  [3, 4],
  [3, 10],
  [4, 10],
  // East & Northeast regional mesh
  [15, 9],
  [13, 5],
  [13, 4],
];

const DEG = Math.PI / 180;

const INDIA_ZOOM_TARGET = 2.75;
const INDIA_YAW_TARGET = -79.5 * DEG;
const INDIA_PITCH_TARGET = 22.2 * DEG;
// Frame Africa, Europe, Middle East, India, Atlantic & South America like the reference composition
const WORLD_YAW_INITIAL = -38 * DEG;
const WORLD_PITCH_INITIAL = 17 * DEG;
const AUTO_ROTATE_SPEED = 0.13; // rad/s (~48s per smooth full rotation, west-to-east)

type LonLat = [number, number];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface CityLight {
  vec: Vec3;
  size: number;
  intensity: number;
  twinklePhase: number;
  isIndia?: boolean;
}

/**
 * Deterministic PRNG for stable city-light constellations.
 */
function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussianRand(rng: () => number): number {
  const u1 = Math.max(1e-6, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Simplified, recognizable world landmass polygons in [lon, lat] degrees.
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
  [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54],
  [10, 58], [6, 62], [12, 66], [20, 70], [31, 70], [40, 67],
  [44, 67], [56, 70], [68, 71], [74, 71],
  [78, 70], [78, 56], [78, 34], [77.6, 8.1],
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
  [78, 70], [92, 74], [108, 76], [126, 73], [142, 72], [160, 70],
  [176, 66], [170, 60], [162, 58], [156, 51], [160, 56], [152, 59],
  [142, 58], [140, 50], [136, 44], [130, 40], [129, 35], [126, 36],
  [124, 40], [118, 38], [122, 31], [120, 25], [114, 22], [108, 21],
  [109, 13], [105, 9], [100, 14], [102, 7], [104, 1], [100, 5],
  [98, 12], [96, 17], [92, 21], [91.5, 22.2], [90.5, 22.3],
  [89.1, 22.0], [88.7, 21.6], [87.6, 21.6], [86.9, 20.7], [86.2, 19.9],
  [85.0, 19.0], [83.4, 17.7], [82.3, 16.9], [81.2, 16.0], [80.2, 15.2],
  [80.1, 14.2], [80.3, 13.1], [79.9, 12.0], [79.8, 10.9], [79.8, 10.2],
  [79.2, 9.7], [79.0, 9.2], [78.2, 8.8], [77.6, 8.1],
  [78, 34], [78, 56], [78, 70],
];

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
  [72.52, 36.75], [72.90, 36.88], [73.36, 36.94], [73.88, 37.03], [74.42, 37.09],
  [74.90, 37.08], [75.34, 36.94], [75.80, 36.83], [76.14, 36.63], [76.56, 36.36],
  [76.96, 36.10], [77.38, 35.84], [77.78, 35.58], [78.18, 35.70], [78.68, 35.92],
  [79.18, 35.90], [79.58, 35.68], [79.92, 35.25], [80.05, 34.72], [79.90, 34.25],
  [79.62, 33.86], [79.32, 33.65], [79.52, 33.30], [79.42, 32.95], [79.05, 32.68],
  [78.72, 32.30], [78.68, 31.82],
  [79.2, 31.2], [80.1, 30.5], [81.0, 29.8], [80.1, 28.8],
  [81.3, 28.1], [82.7, 27.6], [84.3, 27.4], [85.8, 26.8], [87.4, 26.4],
  [88.1, 26.7],
  [88.0, 27.5], [88.2, 28.1], [88.9, 27.9], [88.9, 27.1],
  [89.4, 26.7], [90.4, 26.8], [91.5, 26.9], [92.1, 27.1],
  [92.0, 27.8], [93.2, 28.2], [94.4, 29.0], [95.6, 29.3], [96.7, 28.7],
  [97.4, 28.0], [96.8, 27.3], [96.0, 26.8],
  [95.2, 26.3], [94.8, 25.5], [94.6, 24.6], [94.1, 23.8], [93.3, 23.3],
  [93.2, 22.5], [92.9, 21.9], [92.3, 22.2], [92.2, 23.4],
  [92.0, 24.1], [91.6, 23.3], [91.2, 23.0], [91.1, 23.8], [91.6, 24.4],
  [92.3, 24.9], [91.4, 25.2], [90.2, 25.2], [89.8, 25.8], [89.4, 26.2],
  [88.7, 26.3], [88.2, 25.8], [88.8, 25.1], [88.4, 24.3], [88.9, 23.2],
  [89.1, 22.0], [88.7, 21.6],
  [87.6, 21.6], [86.9, 20.7], [86.2, 19.9], [85.0, 19.0], [83.4, 17.7],
  [82.3, 16.9], [81.2, 16.0], [80.2, 15.2], [80.1, 14.2], [80.3, 13.1],
  [79.9, 12.0], [79.8, 10.9], [79.8, 10.2], [79.2, 9.7], [79.0, 9.2],
  [78.2, 8.8], [77.6, 8.1],
  [76.9, 8.7], [76.2, 10.0], [75.6, 11.4], [74.9, 12.8], [74.4, 14.4],
  [73.8, 15.4], [73.4, 16.9], [72.9, 18.9], [72.7, 20.6],
  [72.7, 21.7], [72.2, 21.8], [72.0, 21.3], [71.1, 20.7], [70.2, 20.9],
  [69.0, 22.2], [69.8, 22.6], [70.4, 22.9], [69.6, 23.0], [68.8, 23.0],
  [68.2, 23.6], [68.7, 24.1], [69.6, 24.4], [70.9, 24.4], [71.1, 24.9],
  [70.2, 25.8], [69.6, 26.8], [70.2, 27.8], [71.4, 28.0], [72.6, 29.0],
  [73.4, 29.9], [74.0, 30.8], [74.60, 31.60], [74.68, 32.05], [74.45, 32.38],
  [73.92, 32.82], [73.62, 33.18], [73.60, 33.62], [73.50, 34.05], [73.78, 34.35],
  [73.92, 34.62], [73.55, 34.95], [73.12, 35.22], [72.82, 35.58], [72.55, 35.95],
  [72.42, 36.45], [72.52, 36.75],
];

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

function rotatePoint(p: Vec3, cosY: number, sinY: number, cosX: number, sinX: number): Vec3 {
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;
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

  const cosX = Math.cos(pitch);
  const sinX = Math.sin(pitch);
  const y1 = y2 * cosX + z2 * sinX;
  const z1 = -y2 * sinX + z2 * cosX;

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
 * Sutherland-Hodgman clip against a z-plane (`z >= 0` for front hemisphere, `z <= 0` for back).
 */
function clipPolygonHemisphere(pts: Vec3[], front: boolean): Vec3[] {
  const n = pts.length;
  if (n < 3) return [];

  let anyIn = false;
  for (let i = 0; i < n; i++) {
    if (front ? pts[i].z >= 0 : pts[i].z <= 0) {
      anyIn = true;
      break;
    }
  }
  if (!anyIn) return [];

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
    const currIn = front ? curr.z >= 0 : curr.z <= 0;
    const nextIn = front ? next.z >= 0 : next.z <= 0;

    if (currIn && nextIn) {
      clipped.push(next);
    } else if (currIn && !nextIn) {
      clipped.push(normalizeHorizon(curr, next));
    } else if (!currIn && nextIn) {
      const entry = normalizeHorizon(curr, next);
      if (clipped.length > 0 && clipped[clipped.length - 1].z === 0) {
        const prev = clipped[clipped.length - 1];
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
      clipped.push(entry);
      clipped.push(next);
    }
  }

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

/**
 * Generates realistic sparkling city-light constellations weighted around major global hubs,
 * matching the glowing blue night-earth look from the reference artwork.
 */
function buildCityLights(): CityLight[] {
  const rng = createRng(20270419);
  const lights: CityLight[] = [];

  // Ambient coastal/interior land shimmer
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const ambientSamples = 2600;
  for (let i = 0; i < ambientSamples; i++) {
    const y = 1 - (i / (ambientSamples - 1)) * 2;
    const lat = Math.asin(Math.max(-1, Math.min(1, y))) / DEG;
    if (lat < -58) continue;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const x = Math.cos(theta) * radius;
    const z = Math.sin(theta) * radius;
    const lon = Math.atan2(x, z) / DEG;
    if (isLand(lon, lat)) {
      lights.push({
        vec: {x, y, z},
        size: 0.65 + rng() * 0.5,
        intensity: 0.24 + rng() * 0.3,
        twinklePhase: rng() * Math.PI * 2,
        isIndia: pointInPolygon(lon, lat, INDIA),
      });
    }
  }

  // Dense urban light clusters: [lon, lat, count, spreadLon, spreadLat, boost]
  const clusters: Array<[number, number, number, number, number, number]> = [
    // Europe (dense glowing belt like reference)
    [2.3, 48.8, 120, 7.5, 5.2, 1.0], // Paris / France / Benelux
    [-0.1, 52.0, 75, 3.0, 2.8, 1.05], // UK
    [11.0, 50.5, 110, 6.0, 4.0, 1.0], // Germany / Central Europe
    [12.5, 43.2, 65, 3.8, 3.5, 0.9], // Italy
    [-3.7, 40.4, 55, 4.2, 3.0, 0.88], // Spain / Portugal
    [21.0, 51.5, 60, 6.5, 4.2, 0.82], // Poland / East Europe
    [37.6, 55.7, 65, 7.0, 4.5, 0.85], // Moscow
    [15.0, 59.0, 32, 4.5, 4.0, 0.78], // Scandinavia
    // India (rich sparkling subcontinent)
    [77.2, 28.6, 120, 5.0, 3.5, 1.12], // Delhi / Indo-Gangetic
    [88.3, 22.6, 95, 3.8, 3.2, 1.15], // Kolkata / East India
    [72.9, 19.1, 90, 3.5, 3.8, 1.05], // Mumbai / Gujarat / Pune
    [77.6, 13.0, 95, 3.6, 4.0, 1.06], // Bengaluru / Chennai / South
    [78.5, 17.4, 65, 3.5, 3.0, 0.95], // Hyderabad / Deccan
    // Middle East & Africa
    [31.2, 30.0, 55, 3.2, 3.8, 0.98], // Nile Delta / Cairo
    [55.3, 25.2, 45, 4.2, 3.0, 0.95], // Gulf / Dubai
    [29.0, 40.5, 50, 4.8, 2.5, 0.9], // Turkey
    [3.4, 7.5, 58, 7.0, 3.2, 0.88], // West Africa / Lagos
    [28.0, -26.2, 58, 4.5, 3.8, 0.98], // South Africa / Johannesburg
    [36.8, -1.3, 38, 3.8, 4.2, 0.82], // East Africa / Nairobi
    [-5.0, 33.5, 35, 4.5, 2.5, 0.82], // Maghreb
    // North America
    [-74.0, 40.7, 135, 6.2, 4.2, 1.12], // US East Coast
    [-87.6, 41.8, 95, 7.5, 4.2, 0.96], // US Midwest
    [-81.5, 29.0, 58, 4.5, 4.0, 0.92], // US Southeast / Florida
    [-97.0, 31.5, 65, 5.2, 3.8, 0.92], // Texas
    [-118.2, 34.0, 95, 4.8, 5.2, 1.05], // US West Coast
    [-99.1, 19.4, 48, 4.5, 3.0, 0.9], // Mexico
    // South America
    [-46.6, -23.5, 95, 5.2, 4.8, 1.05], // São Paulo / Rio
    [-58.4, -34.6, 55, 4.2, 4.0, 0.92], // Buenos Aires
    [-38.5, -12.9, 45, 4.0, 5.0, 0.85], // NE Brazil Coast
    [-74.1, 4.7, 45, 3.8, 4.5, 0.86], // Andes / Colombia
    [-77.0, -12.0, 32, 2.6, 4.8, 0.82], // Peru coast
    // East Asia & SE Asia & Australia
    [116.4, 39.9, 105, 5.5, 4.0, 1.05], // Beijing / North China
    [121.4, 31.2, 120, 4.8, 4.2, 1.1], // Shanghai / Yangtze
    [113.3, 22.8, 85, 4.2, 3.0, 1.06], // Pearl River / HK
    [139.7, 35.7, 75, 2.8, 3.2, 1.1], // Tokyo / Japan
    [127.0, 37.5, 42, 2.0, 2.2, 0.96], // Korea
    [103.8, 1.4, 36, 3.2, 2.5, 0.95], // Singapore / Malaysia
    [108.0, -6.9, 42, 4.0, 1.5, 0.88], // Java
    [100.5, 13.7, 38, 3.5, 3.2, 0.86], // Thailand / Vietnam
    [151.2, -33.8, 52, 3.2, 3.8, 0.96], // Sydney / Melbourne
    [115.9, -31.9, 20, 2.2, 2.2, 0.84], // Perth
  ];

  for (const [cLon, cLat, count, sLon, sLat, boost] of clusters) {
    for (let i = 0; i < count; i++) {
      const lon = cLon + gaussianRand(rng) * sLon * 0.65;
      const lat = Math.max(-55, Math.min(72, cLat + gaussianRand(rng) * sLat * 0.65));
      if (!isLand(lon, lat)) continue;
      const vec = latLonToVec3(lat, lon);
      const isHot = rng() > 0.82;
      lights.push({
        vec,
        size: isHot ? 1.1 + rng() * 0.85 : 0.55 + rng() * 0.55,
        intensity: Math.min(1, (isHot ? 0.82 : 0.42 + rng() * 0.42) * boost),
        twinklePhase: rng() * Math.PI * 2,
        isIndia: pointInPolygon(lon, lat, INDIA),
      });
    }
  }

  return lights;
}

/**
 * Builds subtle polygonal triangulation mesh edges connecting nearby hubs and anchor nodes
 * across the globe so the holographic network lattice matches the reference artwork.
 */
function buildMeshEdges(hubVecs: Vec3[]): Array<[Vec3, Vec3]> {
  const rng = createRng(998123);
  const anchors: Vec3[] = [...hubVecs];

  // Add subtle evenly distributed vertices across sphere for geodesic web
  const extraCount = 52;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < extraCount; i++) {
    const y = 1 - ((i + 0.5) / extraCount) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i + (rng() - 0.5) * 0.25;
    anchors.push({
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
    });
  }

  const edges: Array<[Vec3, Vec3]> = [];
  const seen = new Set<string>();
  const n = anchors.length;

  for (let i = 0; i < n; i++) {
    const dists: Array<{j: number; d: number}> = [];
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const dot = Math.max(
        -1,
        Math.min(1, anchors[i].x * anchors[j].x + anchors[i].y * anchors[j].y + anchors[i].z * anchors[j].z),
      );
      const ang = Math.acos(dot);
      if (ang < 0.72) {
        dists.push({j, d: ang});
      }
    }
    dists.sort((a, b) => a.d - b.d);
    const keep = Math.min(3, dists.length);
    for (let k = 0; k < keep; k++) {
      const j = dists[k].j;
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push([anchors[i], anchors[j]]);
    }
  }

  return edges;
}

// Precompute static geometry once at module load
const LAND_FILL_VECS = LAND_FILL_POLYGONS.map((p) => densifyPolygonToVec3(p, 5));
const COASTLINE_VECS = COASTLINE_POLYGONS.map((p) => densifyPolygonToVec3(p, 4.5));
const INDIA_VEC = densifyPolygonToVec3(INDIA, 0.45);
const INDIA_LABEL_VEC = latLonToVec3(22.2, 79.0);
const GREENLAND_VEC = densifyPolygonToVec3(GREENLAND, 4);
const CITY_LIGHTS = buildCityLights();

const ANTARCTICA_RING: Vec3[] = [];
for (let lon = -180; lon < 180; lon += 6) {
  const wobble = Math.sin(lon * 3 * DEG) * 2.5 + Math.cos(lon * 5 * DEG) * 1.5;
  ANTARCTICA_RING.push(latLonToVec3(-70 + wobble, lon));
}

const HUB_VECS = HUBS.map((h) => ({...h, vec: latLonToVec3(h.lat, h.lon)}));
const MESH_EDGES = buildMeshEdges(HUB_VECS.map((h) => h.vec));

const ARC_PATHS = ARCS.map(([i, j]) => {
  const a = HUB_VECS[i].vec;
  const b = HUB_VECS[j].vec;
  const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y + a.z * b.z));
  const ang = Math.acos(dot);
  const altitude = Math.max(0.06, Math.min(0.28, ang * 0.145));
  return interpolateArc(a, b, 46, altitude);
});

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

  const stateRef = useRef({
    yaw: WORLD_YAW_INITIAL,
    pitch: WORLD_PITCH_INITIAL,
    velYaw: 0,
    velPitch: 0,
    autoBlend: 1, // smoothly ramps auto-rotation back in after drag release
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
    lastMoveTime: 0,
    pointerMoved: 0,
    pointerX: -999,
    pointerY: -999,
    width: 470,
    height: 470,
    time: 0,
    indiaHoverGlow: 0,
    isHoveringIndia: false,
  });

  const zoomToIndia = () => {
    const s = stateRef.current;
    s.targetZoom = INDIA_ZOOM_TARGET;
    s.targetYaw = INDIA_YAW_TARGET;
    s.targetPitch = INDIA_PITCH_TARGET;
    s.velYaw = 0;
    s.velPitch = 0;
    s.autoBlend = 0;
    s.isAnimatingToTarget = true;
    s.isHoveringIndia = false;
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
    const baseR = s.width * 0.39;
    const r = baseR * s.zoom;

    if (Math.hypot(px - cx, py - cy) > baseR) return false;

    const lonLat = screenToLonLat(px, py, cx, cy, r, s.yaw, s.pitch);
    if (lonLat && pointInPolygon(lonLat[0], lonLat[1], INDIA)) {
      return true;
    }

    if (s.targetZoom <= 1.05) {
      const cosY = Math.cos(s.yaw);
      const sinY = Math.sin(s.yaw);
      const cosX = Math.cos(s.pitch);
      const sinX = Math.sin(s.pitch);
      const lbl = rotatePoint(INDIA_LABEL_VEC, cosY, sinY, cosX, sinX);
      if (lbl.z > 0.25) {
        if (Math.hypot(px - (cx + lbl.x * r), py - (cy - lbl.y * r)) < 28) {
          return true;
        }
      }
      for (const hubIdx of [0, 1]) {
        const hp = rotatePoint(HUB_VECS[hubIdx].vec, cosY, sinY, cosX, sinX);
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

    let lastSize = 0;
    let lastDpr = 0;
    let resizeRafId = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const size = Math.max(280, Math.min(Math.round(rect.width), 488));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (size === lastSize && dpr === lastDpr) return;
      lastSize = size;
      lastDpr = dpr;
      stateRef.current.width = size;
      stateRef.current.height = size;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const scheduleResize = () => {
      if (resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        resize();
      });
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
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleResize) : null;
    ro?.observe(container);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', recenterIndiaIfNeeded, {passive: true});
    document.addEventListener('pointerdown', handleOutsidePointerDown);

    let rafId = 0;
    let lastNow = performance.now();

    const drawPolygonPath = (clipped: Vec3[], cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(cx + clipped[0].x * r, cy - clipped[0].y * r);
      for (let i = 1; i < clipped.length; i++) {
        ctx.lineTo(cx + clipped[i].x * r, cy - clipped[i].y * r);
      }
      ctx.closePath();
    };

    const drawFlareNode = (px: number, py: number, size: number, alpha: number, warmTint = false) => {
      ctx.save();
      ctx.globalAlpha *= alpha;

      // Soft outer halo
      const haloR = size * 4.4;
      const halo = ctx.createRadialGradient(px, py, 0, px, py, haloR);
      if (warmTint) {
        // Primary Kolkata hub: crimson + marigold glow
        halo.addColorStop(0, 'rgba(255, 249, 240, 0.98)');
        halo.addColorStop(0.24, 'rgba(249, 90, 44, 0.78)');
        halo.addColorStop(0.54, 'rgba(217, 35, 46, 0.34)');
        halo.addColorStop(1, 'rgba(217, 35, 46, 0)');
      } else {
        // Global hubs: warm cream + marigold gold glow
        halo.addColorStop(0, 'rgba(255, 249, 240, 0.96)');
        halo.addColorStop(0.26, 'rgba(244, 185, 56, 0.72)');
        halo.addColorStop(0.58, 'rgba(249, 130, 48, 0.22)');
        halo.addColorStop(1, 'rgba(14, 19, 36, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, py, haloR, 0, Math.PI * 2);
      ctx.fill();

      // Subtle anamorphic horizontal lens-flare streak
      const flareW = size * 6.8;
      const flareGrad = ctx.createLinearGradient(px - flareW, py, px + flareW, py);
      if (warmTint) {
        flareGrad.addColorStop(0, 'rgba(217, 35, 46, 0)');
        flareGrad.addColorStop(0.5, 'rgba(255, 224, 192, 0.68)');
        flareGrad.addColorStop(1, 'rgba(217, 35, 46, 0)');
      } else {
        flareGrad.addColorStop(0, 'rgba(244, 185, 56, 0)');
        flareGrad.addColorStop(0.5, 'rgba(254, 244, 228, 0.62)');
        flareGrad.addColorStop(1, 'rgba(244, 185, 56, 0)');
      }
      ctx.fillStyle = flareGrad;
      ctx.fillRect(px - flareW, py - 0.75, flareW * 2, 1.5);

      // Pinpoint warm-cream core
      ctx.fillStyle = warmTint ? '#F5EFE2' : '#FAF6EC';
      ctx.beginPath();
      ctx.arc(px, py, Math.max(1.3, size * 0.72), 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const s = stateRef.current;
      const w = s.width;
      const h = s.height;
      const cx = w / 2;
      const cy = h / 2;
      const baseR = w * 0.39;

      if (!prefersReduced) {
        s.time += dt;
      }

      // Frame-rate independent smooth zoom & camera target interpolation
      const ease = prefersReduced ? 1 : 1 - Math.exp(-dt * 6.4);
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
        // Silky frame-rate independent inertia damping
        const damp = Math.exp(-dt * 3.8);
        if (Math.abs(s.velYaw) > 0.001 || Math.abs(s.velPitch) > 0.001) {
          s.yaw += s.velYaw * dt;
          s.pitch = Math.max(-1.08, Math.min(1.08, s.pitch + s.velPitch * dt));
          s.velYaw *= damp;
          s.velPitch *= damp;
        } else {
          s.velYaw = 0;
          s.velPitch = 0;
        }

        // Smoothly ramp continuous auto-rotation back in during world view
        if (!prefersReduced && s.zoom <= 1.05 && s.targetZoom <= 1.05) {
          const speedMag = Math.hypot(s.velYaw, s.velPitch);
          const targetBlend = speedMag < 0.14 ? 1 : 0;
          s.autoBlend += (targetBlend - s.autoBlend) * (1 - Math.exp(-dt * 2.2));
          s.yaw += AUTO_ROTATE_SPEED * s.autoBlend * dt;
        } else {
          s.autoBlend = 0;
        }
      } else {
        s.autoBlend = 0;
      }

      // Smooth hover highlight transition for India
      const targetHoverGlow = !s.isDragging && s.targetZoom <= 1.05 && s.isHoveringIndia ? 1 : 0;
      s.indiaHoverGlow += (targetHoverGlow - s.indiaHoverGlow) * (1 - Math.exp(-dt * 9));

      const cosY = Math.cos(s.yaw);
      const sinY = Math.sin(s.yaw);
      const cosX = Math.cos(s.pitch);
      const sinX = Math.sin(s.pitch);

      const r = baseR * s.zoom;
      const worldAlpha = Math.max(0, Math.min(1, 1 - (s.zoom - 1.15) / 0.65));
      const indiaAlpha = Math.max(0, Math.min(1, (s.zoom - 1.25) / 1.05));

      ctx.clearRect(0, 0, w, h);

      // 1. Subtle soft ground shadow beneath the floating globe
      const shadowGrad = ctx.createRadialGradient(
        cx,
        cy + baseR * 1.07,
        baseR * 0.08,
        cx,
        cy + baseR * 1.07,
        baseR * 0.68,
      );
      shadowGrad.addColorStop(0, 'rgba(14, 19, 36, 0.24)');
      shadowGrad.addColorStop(1, 'rgba(14, 19, 36, 0)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + baseR * 1.07, baseR * 0.68, baseR * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2. Soft transparent warm-gold atmospheric outer halo hugging the sphere
      const outerHalo = ctx.createRadialGradient(cx, cy, baseR * 0.9, cx, cy, baseR * 1.18);
      outerHalo.addColorStop(0, 'rgba(244, 185, 56, 0.26)');
      outerHalo.addColorStop(0.45, 'rgba(249, 90, 44, 0.09)');
      outerHalo.addColorStop(1, 'rgba(249, 90, 44, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 5. Back-hemisphere sweeping great-circle arcs (behind the glass limb)
      if (worldAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = worldAlpha * 0.24;
        ctx.lineWidth = 0.85;
        ctx.strokeStyle = '#F2C94C';
        for (let a = 0; a < ARC_PATHS.length; a++) {
          const path = ARC_PATHS[a];
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], cosY, sinY, cosX, sinX);
            if (p.z <= 0) {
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
        ctx.restore();
      }

      // 6. Translucent glassy Ink Navy Earth sphere (clipped at baseR)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(
        cx - baseR * 0.24,
        cy - baseR * 0.22,
        baseR * 0.05,
        cx,
        cy,
        baseR * 1.02,
      );
      oceanGrad.addColorStop(0, 'rgba(34, 43, 72, 0.94)');
      oceanGrad.addColorStop(0.55, 'rgba(20, 26, 48, 0.96)');
      oceanGrad.addColorStop(0.86, 'rgba(14, 19, 36, 0.98)');
      oceanGrad.addColorStop(1, 'rgba(9, 13, 25, 0.99)');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

      // 6a. Very faint back-hemisphere graticule for 3D glass depth
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = 'rgba(254, 244, 228, 0.06)';
      for (const lat of [-60, -30, 0, 30, 60]) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = rotatePoint(latLonToVec3(lat, lon), cosY, sinY, cosX, sinX);
          if (p.z < 0) {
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
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = rotatePoint(latLonToVec3(lat, lon), cosY, sinY, cosX, sinX);
          if (p.z < 0) {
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

      // Rotate land polygons once per frame so we reuse them for back + front hemispheres!
      const rotatedLand = LAND_FILL_VECS.map((poly) =>
        poly.map((pt) => rotatePoint(pt, cosY, sinY, cosX, sinX)),
      );
      const rotatedCoasts = COASTLINE_VECS.map((poly) =>
        poly.map((pt) => rotatePoint(pt, cosY, sinY, cosX, sinX)),
      );
      const antRot = ANTARCTICA_RING.map((pt) => rotatePoint(pt, cosY, sinY, cosX, sinX));
      const greenRot = GREENLAND_VEC.map((pt) => rotatePoint(pt, cosY, sinY, cosX, sinX));
      const indiaRot = INDIA_VEC.map((pt) => rotatePoint(pt, cosY, sinY, cosX, sinX));

      // 6b. Ghosted back-hemisphere landmasses visible through the translucent ink-navy sphere
      ctx.fillStyle = 'rgba(244, 185, 56, 0.11)';
      for (let pIdx = 0; pIdx < rotatedLand.length; pIdx++) {
        const clippedBack = clipPolygonHemisphere(rotatedLand[pIdx], false);
        if (clippedBack.length < 3) continue;
        drawPolygonPath(clippedBack, cx, cy, r);
        ctx.fill();
      }

      ctx.strokeStyle = 'rgba(254, 244, 228, 0.11)';
      ctx.lineWidth = 0.65;
      for (let pIdx = 0; pIdx < rotatedCoasts.length; pIdx++) {
        const pts = rotatedCoasts[pIdx];
        const n = pts.length;
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= n; i++) {
          const p = pts[i % n];
          if (p.z < 0) {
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

      // 6c. Crisp subtle front-hemisphere latitude & longitude graticule
      ctx.lineWidth = 0.7;
      for (const lat of [-60, -30, 0, 30, 60]) {
        ctx.strokeStyle =
          lat === 0 ? 'rgba(244, 185, 56, 0.22)' : 'rgba(254, 244, 228, 0.09)';
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 4) {
          const p = rotatePoint(latLonToVec3(lat, lon), cosY, sinY, cosX, sinX);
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
        ctx.strokeStyle = 'rgba(254, 244, 228, 0.08)';
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 4) {
          const p = rotatePoint(latLonToVec3(lat, lon), cosY, sinY, cosX, sinX);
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

      // 6d. Luminous warm-cream Antarctica polar cap
      const antClipped = clipPolygonHemisphere(antRot, true);
      if (antClipped.length >= 3) {
        const antGrad = ctx.createRadialGradient(
          cx,
          cy + baseR * 0.92,
          baseR * 0.05,
          cx,
          cy + baseR * 0.85,
          baseR * 0.55,
        );
        antGrad.addColorStop(0, 'rgba(254, 244, 228, 0.88)');
        antGrad.addColorStop(0.55, 'rgba(234, 219, 195, 0.68)');
        antGrad.addColorStop(1, 'rgba(196, 174, 140, 0.44)');
        ctx.fillStyle = antGrad;
        drawPolygonPath(antClipped, cx, cy, r);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 249, 240, 0.78)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // 6e. Front-hemisphere warm-cream & marigold-gold translucent continents
      const landGrad = ctx.createRadialGradient(
        cx - baseR * 0.12,
        cy - baseR * 0.18,
        baseR * 0.08,
        cx,
        cy,
        baseR * 1.04,
      );
      landGrad.addColorStop(0, 'rgba(234, 206, 160, 0.56)');
      landGrad.addColorStop(0.52, 'rgba(236, 192, 118, 0.58)');
      landGrad.addColorStop(0.84, 'rgba(244, 185, 56, 0.62)');
      landGrad.addColorStop(1, 'rgba(254, 244, 228, 0.72)');
      ctx.fillStyle = landGrad;

      for (let pIdx = 0; pIdx < rotatedLand.length; pIdx++) {
        const clipped = clipPolygonHemisphere(rotatedLand[pIdx], true);
        if (clipped.length < 3) continue;
        drawPolygonPath(clipped, cx, cy, r);
        ctx.fill();
      }

      // Soft warm-cream Greenland polar highlight
      const greenClipped = clipPolygonHemisphere(greenRot, true);
      if (greenClipped.length >= 3) {
        ctx.fillStyle = 'rgba(254, 244, 228, 0.80)';
        drawPolygonPath(greenClipped, cx, cy, r);
        ctx.fill();
      }

      // 6f. Subtle warm holographic geodesic mesh / triangulation web across the sphere
      if (worldAlpha > 0.05) {
        ctx.save();
        ctx.globalAlpha = worldAlpha;
        ctx.lineWidth = 0.6;
        ctx.strokeStyle = 'rgba(254, 244, 228, 0.13)';
        ctx.beginPath();
        for (let i = 0; i < MESH_EDGES.length; i++) {
          const [a, b] = MESH_EDGES[i];
          const pa = rotatePoint(a, cosY, sinY, cosX, sinX);
          const pb = rotatePoint(b, cosY, sinY, cosX, sinX);
          if (pa.z > -0.08 && pb.z > -0.08) {
            ctx.moveTo(cx + pa.x * r, cy - pa.y * r);
            ctx.lineTo(cx + pb.x * r, cy - pb.y * r);
          }
        }
        ctx.stroke();
        ctx.restore();
      }

      // 6g. Glowing warm-cream & gold coastline outlines
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (let pIdx = 0; pIdx < rotatedCoasts.length; pIdx++) {
        const pts = rotatedCoasts[pIdx];
        const n = pts.length;

        // Soft outer marigold coastline glow
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = 'rgba(244, 185, 56, 0.24)';
        ctx.beginPath();
        let started = false;
        for (let i = 0; i <= n; i++) {
          const p = pts[i % n];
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

        // Crisp luminous warm-cream shoreline
        ctx.lineWidth = 0.95;
        ctx.strokeStyle = 'rgba(254, 244, 228, 0.72)';
        ctx.stroke();
      }

      // 6h. Highlighted INDIA polygon in signature Sratome crimson-orange-gold
      const indiaClipped = clipPolygonHemisphere(indiaRot, true);
      if (indiaClipped.length >= 3) {
        const hoverBoost = s.indiaHoverGlow;
        const indiaGrad = ctx.createLinearGradient(
          cx - baseR * 0.14,
          cy - baseR * 0.34,
          cx + baseR * 0.24,
          cy + baseR * 0.26,
        );
        if (s.zoom > 1.25) {
          indiaGrad.addColorStop(0, 'rgba(184, 27, 36, 0.88)');
          indiaGrad.addColorStop(0.55, 'rgba(217, 35, 46, 0.90)');
          indiaGrad.addColorStop(1, 'rgba(249, 90, 44, 0.88)');
        } else {
          const aBoost = hoverBoost * 0.18;
          indiaGrad.addColorStop(0, `rgba(217, 35, 46, ${(0.76 + aBoost).toFixed(3)})`);
          indiaGrad.addColorStop(0.55, `rgba(249, 90, 44, ${(0.78 + aBoost).toFixed(3)})`);
          indiaGrad.addColorStop(1, `rgba(244, 185, 56, ${(0.82 + aBoost).toFixed(3)})`);
        }
        ctx.fillStyle = indiaGrad;
        drawPolygonPath(indiaClipped, cx, cy, r);
        ctx.fill();

        // Glowing border around India (extra bright when hovering or zoomed)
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
        ctx.lineWidth = s.zoom > 1.3 ? 4.2 : 3.2 + hoverBoost * 1.4;
        ctx.strokeStyle = `rgba(249, 90, 44, ${(0.34 + hoverBoost * 0.3).toFixed(3)})`;
        ctx.stroke();

        ctx.lineWidth = s.zoom > 1.3 ? 1.9 : 1.4 + hoverBoost * 0.45;
        ctx.strokeStyle = `rgba(254, 244, 228, ${(0.92 + hoverBoost * 0.08).toFixed(3)})`;
        ctx.stroke();
      }

      // 6i. Shimmering warm cream & gold city-light constellations
      const dotScale = 1 + (s.zoom - 1) * 0.16;
      const baseClipR = baseR + 4;
      for (let i = 0; i < CITY_LIGHTS.length; i++) {
        const light = CITY_LIGHTS[i];
        const p = rotatePoint(light.vec, cosY, sinY, cosX, sinX);
        if (p.z <= 0.025) continue;
        const px = cx + p.x * r;
        const py = cy - p.y * r;
        if (Math.hypot(px - cx, py - cy) > baseClipR) continue;

        const depth = Math.min(1, p.z);
        const shimmer = prefersReduced
          ? 1
          : 0.76 + 0.24 * Math.sin(s.time * 1.9 + light.twinklePhase);
        const alpha = Math.min(1, light.intensity * (0.4 + depth * 0.68) * shimmer);
        const radius = light.size * (0.65 + depth * 0.4) * dotScale;

        if (light.intensity > 0.78) {
          ctx.fillStyle = `rgba(255, 249, 240, ${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(244, 185, 56, ${(alpha * 0.88).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Subtle "INDIA" label in world view
      if (worldAlpha > 0.02) {
        const indiaLbl = rotatePoint(INDIA_LABEL_VEC, cosY, sinY, cosX, sinX);
        if (indiaLbl.z > 0.28) {
          const lx = cx + indiaLbl.x * r;
          const ly = cy - indiaLbl.y * r;
          ctx.save();
          ctx.globalAlpha = worldAlpha * (0.9 + s.indiaHoverGlow * 0.1);
          ctx.font = '700 9.5px "Space Grotesk", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(14, 19, 36, 0.78)';
          ctx.strokeText('INDIA', lx, ly);
          ctx.fillStyle = '#FAF6EC';
          ctx.fillText('INDIA', lx, ly);
          ctx.restore();
        }
      }

      // 6j. Pan-India luminous domestic network (fades in smoothly when zoom > 1.25)
      if (indiaAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = indiaAlpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let a = 0; a < INDIA_ARC_PATHS.length; a++) {
          const path = INDIA_ARC_PATHS[a];
          const isFromKolkata = INDIA_ARCS[a][0] === 0;

          ctx.beginPath();
          let started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], cosY, sinY, cosX, sinX);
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
          ctx.lineWidth = isFromKolkata ? 3.2 : 2.2;
          ctx.strokeStyle = isFromKolkata
            ? 'rgba(254, 244, 228, 0.34)'
            : 'rgba(14, 19, 36, 0.24)';
          ctx.stroke();

          ctx.lineWidth = isFromKolkata ? 1.35 : 0.95;
          ctx.strokeStyle = isFromKolkata
            ? 'rgba(254, 244, 228, 0.95)'
            : 'rgba(244, 185, 56, 0.85)';
          ctx.stroke();

          // Smooth traveling light comet along arc
          if (!prefersReduced) {
            const speed = isFromKolkata ? 0.34 : 0.24;
            const headT = (s.time * speed + a * 0.137) % 1;
            const maxIdx = path.length - 1;
            const tailSteps = 6;
            for (let k = 0; k < tailSteps; k++) {
              const t = headT - k * 0.018;
              if (t < 0) continue;
              const idx = Math.floor(t * maxIdx);
              const p = rotatePoint(path[idx], cosY, sinY, cosX, sinX);
              if (p.z > 0.08) {
                const fade = 1 - k / tailSteps;
                ctx.fillStyle = `rgba(255, 249, 240, ${(fade * (isFromKolkata ? 0.96 : 0.78)).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(
                  cx + p.x * r,
                  cy - p.y * r,
                  (isFromKolkata ? 2.0 : 1.4) * (0.45 + fade * 0.55),
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
              }
            }
          }
        }

        // Pan-India city beacons & crisp warm-cream labels
        for (let i = 0; i < INDIA_CITY_VECS.length; i++) {
          const city = INDIA_CITY_VECS[i];
          const p = rotatePoint(city.vec, cosY, sinY, cosX, sinX);
          if (p.z <= 0.08) continue;

          const px = cx + p.x * r;
          const py = cy - p.y * r;

          if (city.primary) {
            const pulse = prefersReduced ? 0 : (Math.sin(s.time * 2.8) + 1) * 0.5;
            ctx.strokeStyle = `rgba(254, 244, 228, ${(0.34 + (1 - pulse) * 0.55).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(px, py, 8 + pulse * 7, 0, Math.PI * 2);
            ctx.stroke();

            drawFlareNode(px, py, 3.6, 1, true);
          } else {
            drawFlareNode(px, py, 1.85, 0.92);
          }

          if (city.label) {
            ctx.font = city.primary
              ? '700 10.5px "Space Grotesk", system-ui, sans-serif'
              : '600 9px "DM Sans", system-ui, sans-serif';
            ctx.textAlign = city.align ?? 'left';
            ctx.textBaseline = 'middle';
            const lx = px + (city.dx ?? 6);
            const ly = py + (city.dy ?? 0);
            ctx.lineWidth = 3;
            ctx.strokeStyle = 'rgba(14, 19, 36, 0.86)';
            ctx.strokeText(city.name, lx, ly);
            ctx.fillStyle = city.primary ? '#F5EFE2' : '#FAF6EC';
            ctx.fillText(city.name, lx, ly);
          }
        }

        ctx.restore();
      }

      // 6k. Soft inner atmospheric Fresnel rim glow & glassy limb refraction
      const innerRim = ctx.createRadialGradient(cx, cy, baseR * 0.68, cx, cy, baseR);
      innerRim.addColorStop(0, 'rgba(14, 19, 36, 0)');
      innerRim.addColorStop(0.68, 'rgba(244, 185, 56, 0.08)');
      innerRim.addColorStop(0.92, 'rgba(244, 185, 56, 0.24)');
      innerRim.addColorStop(1, 'rgba(254, 244, 228, 0.56)');
      ctx.fillStyle = innerRim;
      ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

      // Subtle glossy upper-left specular crescent
      const sheenGrad = ctx.createRadialGradient(
        cx - baseR * 0.38,
        cy - baseR * 0.42,
        baseR * 0.02,
        cx - baseR * 0.24,
        cy - baseR * 0.26,
        baseR * 0.72,
      );
      sheenGrad.addColorStop(0, 'rgba(254, 244, 228, 0.14)');
      sheenGrad.addColorStop(0.5, 'rgba(244, 185, 56, 0.03)');
      sheenGrad.addColorStop(1, 'rgba(14, 19, 36, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(cx - baseR, cy - baseR, baseR * 2, baseR * 2);

      ctx.restore(); // end sphere clip

      // 7. Crisp glowing warm-gold & cream atmospheric limb outline
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = 'rgba(244, 185, 56, 0.34)';
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.stroke();

      ctx.lineWidth = 1.15;
      ctx.strokeStyle = 'rgba(254, 244, 228, 0.76)';
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, Math.PI * 2);
      ctx.stroke();

      // 8. Front-hemisphere sweeping great-circle network arcs arching past the horizon
      if (worldAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = worldAlpha;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let a = 0; a < ARC_PATHS.length; a++) {
          const path = ARC_PATHS[a];
          const isPrimary = ARCS[a][0] === 0;

          // Build visible front path once
          ctx.beginPath();
          let started = false;
          for (let i = 0; i < path.length; i++) {
            const p = rotatePoint(path[i], cosY, sinY, cosX, sinX);
            if (p.z > -0.02) {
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

          // Subtle ink-navy backing so arching links stay crisp over the warm cream hero
          ctx.lineWidth = isPrimary ? 2.8 : 2.0;
          ctx.strokeStyle = isPrimary
            ? 'rgba(217, 35, 46, 0.28)'
            : 'rgba(14, 19, 36, 0.24)';
          ctx.stroke();

          // Soft wide warm bloom
          ctx.lineWidth = isPrimary ? 3.2 : 2.3;
          ctx.strokeStyle = isPrimary
            ? 'rgba(249, 90, 44, 0.28)'
            : 'rgba(244, 185, 56, 0.22)';
          ctx.stroke();

          // Crisp luminous cream & gold core
          ctx.lineWidth = isPrimary ? 1.2 : 0.9;
          ctx.strokeStyle = isPrimary
            ? 'rgba(255, 249, 240, 0.92)'
            : 'rgba(244, 185, 56, 0.85)';
          ctx.stroke();

          // Smooth traveling luminous comet pulse along arc
          if (!prefersReduced) {
            const speed = isPrimary ? 0.23 : 0.15 + (a % 4) * 0.02;
            const headT = (s.time * speed + a * 0.213) % 1;
            const maxIdx = path.length - 1;
            const tailSteps = 8;
            for (let k = 0; k < tailSteps; k++) {
              const t = headT - k * 0.015;
              if (t < 0) continue;
              const idx = Math.floor(t * maxIdx);
              const p = rotatePoint(path[idx], cosY, sinY, cosX, sinX);
              if (p.z > 0.02) {
                const fade = 1 - k / tailSteps;
                ctx.fillStyle = isPrimary
                  ? `rgba(255, 249, 240, ${(fade * fade * 0.96).toFixed(3)})`
                  : `rgba(254, 244, 228, ${(fade * fade * 0.84).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(
                  cx + p.x * r,
                  cy - p.y * r,
                  (isPrimary ? 2.2 : 1.55) * (0.4 + fade * 0.6),
                  0,
                  Math.PI * 2,
                );
                ctx.fill();
              }
            }
          }
        }

        ctx.restore();
      }

      // 9. Lens-flare global hub beacons + hover tooltip lookup
      let hoveredTooltip: {name: string; x: number; y: number} | null = null;

      if (worldAlpha > 0.02) {
        ctx.save();
        ctx.globalAlpha = worldAlpha;

        for (let i = 0; i < HUB_VECS.length; i++) {
          const hub = HUB_VECS[i];
          const p = rotatePoint(hub.vec, cosY, sinY, cosX, sinX);
          if (p.z <= 0.04) continue;

          const px = cx + p.x * r;
          const py = cy - p.y * r;
          const depth = Math.min(1, p.z);

          if (hub.primary) {
            const pulse = prefersReduced ? 0 : (Math.sin(s.time * 2.6) + 1) * 0.5;
            ctx.strokeStyle = `rgba(217, 35, 46, ${(0.34 + (1 - pulse) * 0.52).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(px, py, 7 + pulse * 8.5, 0, Math.PI * 2);
            ctx.stroke();

            drawFlareNode(px, py, 3.8, 0.82 + depth * 0.18, true);
          } else if (hub.major) {
            const shimmer = prefersReduced
              ? 1
              : 0.86 + 0.14 * Math.sin(s.time * 1.6 + i * 1.3);
            drawFlareNode(px, py, 2.7 * shimmer, 0.58 + depth * 0.42);
          } else {
            drawFlareNode(px, py, 1.5, 0.36 + depth * 0.5);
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

      // Hover lookup for Indian cities while zoomed in
      if (indiaAlpha > 0.35) {
        let bestDist = 16;
        for (let i = 0; i < INDIA_CITY_VECS.length; i++) {
          const city = INDIA_CITY_VECS[i];
          const p = rotatePoint(city.vec, cosY, sinY, cosX, sinX);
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

      // Render crisp dark-frosted Ink Navy tooltip matching website brand theme
      if (hoveredTooltip) {
        ctx.font = '600 12px "DM Sans", system-ui, sans-serif';
        const label = hoveredTooltip.name;
        const tw = ctx.measureText(label).width;
        const padX = 11;
        const bw = tw + padX * 2;
        const bh = 27;
        const bx = Math.max(8, Math.min(w - bw - 8, hoveredTooltip.x - bw / 2));
        const by = Math.max(8, hoveredTooltip.y - 38);

        ctx.fillStyle = 'rgba(14, 19, 36, 0.94)';
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 8);
        ctx.fill();

        ctx.strokeStyle = 'rgba(244, 185, 56, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = '#FAF6EC';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, bx + padX, by + bh / 2);
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      ro?.disconnect();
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
    s.lastMoveTime = performance.now();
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
        if (over !== s.isHoveringIndia) {
          s.isHoveringIndia = over;
          setHoveringIndia(over);
        }
      } else if (s.isHoveringIndia) {
        s.isHoveringIndia = false;
        setHoveringIndia(false);
      }
      return;
    }

    const now = performance.now();
    const dtMove = Math.max(0.008, (now - s.lastMoveTime) / 1000);
    s.lastMoveTime = now;

    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.pointerMoved += Math.hypot(dx, dy);

    const sens = 0.0068 / Math.max(1, s.zoom);
    const dYaw = dx * sens;
    const dPitch = dy * sens;
    s.yaw += dYaw;
    s.pitch = Math.max(-1.08, Math.min(1.08, s.pitch + dPitch));

    // Smooth angular velocity in rad/s for buttery release inertia
    const instVelYaw = Math.max(-4.5, Math.min(4.5, dYaw / dtMove));
    const instVelPitch = Math.max(-3.0, Math.min(3.0, dPitch / dtMove));
    s.velYaw = s.velYaw * 0.45 + instVelYaw * 0.55;
    s.velPitch = s.velPitch * 0.45 + instVelPitch * 0.55;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const s = stateRef.current;
    const wasClick = s.pointerMoved < 6;
    s.isDragging = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasClick) {
      s.velYaw = 0;
      s.velPitch = 0;
      if (s.targetZoom <= 1.05) {
        const rect = e.currentTarget.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        if (hitTestIndia(px, py)) {
          zoomToIndia();
        }
      }
    }
  };

  const handlePointerLeave = () => {
    const s = stateRef.current;
    s.pointerX = -999;
    s.pointerY = -999;
    if (s.isHoveringIndia) {
      s.isHoveringIndia = false;
      setHoveringIndia(false);
    }
  };

  const cursorClass = dragging
    ? 'cursor-grabbing'
    : !zoomedIn && hoveringIndia
      ? 'cursor-pointer'
      : 'cursor-grab';

  return (
    <div
      ref={containerRef}
      className="relative w-full max-w-[490px] flex flex-col items-center justify-center select-none"
    >
      {zoomedIn && (
        <button
          type="button"
          onClick={zoomToWorld}
          aria-label="Zoom back out to world view"
          className="absolute top-3 left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#141413]/90 backdrop-blur-sm px-3.5 py-1.5 text-[12px] font-medium text-[#FAF6EC] border border-[#F2C94C]/40 shadow-lg transition-colors hover:bg-[#1A2138] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#EE5836]/70 cursor-pointer"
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
        className={`block touch-none ${cursorClass}`}
      />
      <p className="mt-4 text-[13px] text-[#5D5B54]">
        {zoomedIn
          ? 'Pan-India network · Drag to explore · Esc to zoom out'
          : 'Click India to zoom in · Drag to rotate'}
      </p>
    </div>
  );
}
