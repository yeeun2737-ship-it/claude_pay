'use client';

import { useState } from 'react';
import { LABEL_COLORS } from './shared';

// 오늘·주간·월간이 같은 선택을 쓰도록 탭을 옮겨 다녀도 남겨 둔다
let remembered = '';

export function useColorFilter() {
  const [color, setColor] = useState(remembered);
  const pick = (id) => {
    remembered = id;
    setColor(id);
  };
  return [color, pick];
}

// 색이 비어 있는 항목은 화면에서 첫 색(빨강)으로 보이므로 필터에서도 같게 본다
export const matchColor = (filter, item) => !filter || (LABEL_COLORS.some((c) => c.id === item.color) ? item.color : LABEL_COLORS[0].id) === filter;

// 색 라벨별로 일정·할 일을 골라 본다(전체 + 색 6개)
export default function ColorFilter({ value, onChange }) {
  return (
    <div className="day-chips color-filter" aria-label="색 라벨 필터">
      <button type="button" className={value === '' ? 'chip-btn on' : 'chip-btn'} onClick={() => onChange('')}>
        전체
      </button>
      {LABEL_COLORS.map((c) => (
        <button
          type="button"
          key={c.id}
          className={value === c.id ? 'chip-btn on' : 'chip-btn'}
          onClick={() => onChange(value === c.id ? '' : c.id)}
        >
          <i className="dot" style={{ background: c.hex }} /> {c.note}
        </button>
      ))}
    </div>
  );
}
