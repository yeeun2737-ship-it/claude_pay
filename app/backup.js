'use client';

import { supabase } from './supabase';
import { toDateStr } from './shared';

// 데이터 백업(JSON)에 담는 표 전부. 앱이 실제로 쓰는 표만 넣는다.
// order: 페이지를 나눠 받을 때 순서가 흔들리지 않게 하는 기준 열
const TABLES = [
  { name: 'expenses', order: ['id'] },
  { name: 'trips', order: ['id'] },
  { name: 'trip_items', order: ['id'] },
  { name: 'trip_members', order: ['trip_id', 'user_id'] },
  { name: 'trip_mode', order: ['user_id'] },
  { name: 'tasks', order: ['id'] },
  { name: 'task_checks', order: ['day', 'task_id'] },
  { name: 'events', order: ['id'] },
  { name: 'notes', order: ['id'] },
  { name: 'records', order: ['id'] },
  { name: 'record_types', order: ['id'] },
  { name: 'workouts', order: ['id'] },
  { name: 'habits', order: ['id'] },
  { name: 'habit_checks', order: ['day', 'habit_id'] },
];

const PAGE = 500;

// Supabase는 한 번에 일정 수(기본 1000)까지만 주므로 나눠서 전부 받는다. 읽기만 한다.
async function fetchTable({ name, order }) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    let query = supabase.from(name).select('*').range(from, from + PAGE - 1);
    for (const col of order) query = query.order(col);
    const { data, error } = await query;
    if (error) throw new Error(`${name} 표를 읽지 못했어요: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

// 로그인한 사용자가 볼 수 있는 모든 표를 읽어 UTF-8 JSON 파일로 저장한다.
export async function downloadBackup() {
  const results = await Promise.all(TABLES.map(fetchTable));
  const tables = Object.fromEntries(TABLES.map((t, i) => [t.name, results[i]]));
  const now = new Date();
  const filename = `sosonote-backup-${toDateStr(now)}.json`;
  const payload = {
    app: 'sosonote',
    exported_at: now.toISOString(),
    tables,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 바로 해제하면 다운로드가 끊기는 브라우저가 있어 잠시 뒤에 정리한다
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  const total = results.reduce((sum, rows) => sum + rows.length, 0);
  return { filename, total };
}
