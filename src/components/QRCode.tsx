'use client';

import { useMemo } from 'react';

interface Props {
  value: string;
  size?: number;
}

const CELLS = 21;

function hashStr(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function buildGrid(value: string): boolean[][] {
  const h = hashStr(value);
  const grid: boolean[][] = Array.from({ length: CELLS }, (_, i) =>
    Array.from({ length: CELLS }, (_, j) => {
      const seed = ((i * 31 + j * 17 + h) * 2654435769) >>> 0;
      return (seed & 1) === 1;
    })
  );

  // Finder pattern helper (top-left square with hollow center)
  function finder(r: number, c: number) {
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 7; j++) {
        grid[r + i][c + j] =
          i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4);
      }
    }
    // Quiet zone separators
    for (let k = 0; k < 8; k++) {
      if (r + 7 < CELLS) grid[r + 7][c + k] = false;
      if (c + 7 < CELLS) grid[r + k][c + 7] = false;
    }
  }

  finder(0, 0);           // top-left
  finder(0, CELLS - 7);   // top-right
  finder(CELLS - 7, 0);   // bottom-left

  // Timing patterns
  for (let i = 8; i < CELLS - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  return grid;
}

export default function QRCode({ value, size = 160 }: Props) {
  const grid = useMemo(() => buildGrid(value), [value]);
  const inner = size - 16;

  return (
    <div
      style={{ width: size, height: size, padding: 8, background: 'white', borderRadius: 10, display: 'inline-block' }}
    >
      <svg
        width={inner}
        height={inner}
        viewBox={`0 0 ${CELLS} ${CELLS}`}
        shapeRendering="crispEdges"
      >
        {grid.flatMap((row, i) =>
          row.map((cell, j) =>
            cell ? (
              <rect key={`${i}-${j}`} x={j} y={i} width={1} height={1} fill="#0f172a" />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}
