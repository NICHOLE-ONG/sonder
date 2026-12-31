import React from 'react';

export function PixelBackground() {
  const positions = [
    [3, 8], [86, 4], [17, 13], [96, 20], [7, 29], [73, 11],
    [12, 41], [94, 45], [4, 57], [88, 64], [19, 73], [79, 80],
    [2, 88], [96, 91], [29, 95], [64, 98], [43, 5], [55, 23]
  ];
  return <div className="pixel-background" aria-hidden="true">
    {Array.from({length: 18}, (_, i) => <svg key={i}
      className={'background-pixel ' + (i % 3 === 0 ? 'background-heart' : '')}
      viewBox="0 0 12 12" shapeRendering="crispEdges"
      style={{
        left: positions[i][0] + '%',
        top: positions[i][1] + '%',
        '--delay': -(i * .7) + 's',
        '--size': (7 + i % 4 * 3) + 'px'
      }}>
      <path fill="currentColor" d={i % 3 === 0
        ? 'M1 2h3v1h1v1h2V3h1V2h3v5H9v2H7v2H5V9H3V7H1z'
        : 'M5 0h2v4h1v1h4v2H8v1H7v4H5V8H4V7H0V5h4V4h1z'}/>
    </svg>)}
  </div>;
}

export default function PixelDetails() {
  return <svg className="pixel-details" viewBox="0 0 144 64" aria-hidden="true" focusable="false" shapeRendering="crispEdges">
    <path className="pixel-sparkles" fill="currentColor" d="M24 8h4v4h4v4h-4v4h-4v-4h-4v-4h4z M94 34h3v5h5v3h-5v5h-3v-5h-5v-3h5z M126 7h3v4h4v3h-4v4h-3v-4h-4v-3h4z"/>
    <path className="pixel-heart" fill="currentColor" opacity=".7" d="M51 33h4v4h4v-4h4v4h4v7h-4v4h-4v4h-4v-4h-4v-4h-4v-7h4z"/>
    <path className="pixel-dots" fill="currentColor" opacity=".7" d="M9 46h3v3H9z M77 13h3v3h-3z M113 52h3v3h-3z"/>
  </svg>;
}
