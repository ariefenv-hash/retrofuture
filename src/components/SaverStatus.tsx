import { useEffect, useState } from 'react';
import type { Snapshot } from '../App';

const WEEK = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];

function clock(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
function stamp(d: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${WEEK[d.getDay()]}`;
}

export function SaverStatus({ snap, idle, ready }: { snap: Snapshot; idle: boolean; ready: boolean }) {
  const [now, setNow] = useState(() => new Date());
  const [hint, setHint] = useState(true);
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setHint(false), 9000);
    return () => window.clearTimeout(id);
  }, [ready]);

  return (
    <>
      <div className="rf-status" aria-label="屏保状态">
        <div className="rf-clock">{clock(now)}</div>
        <div className="rf-stamp">{stamp(now)} · ОРБИТА-77 · ЛИСТ {snap.scene === 'slovo' ? '02' : '01'}</div>
        <div className="rf-phase">{snap.phaseName}<span> / {snap.phaseZh}</span></div>
        <div className="rf-progress">{String(snap.progress).padStart(2, '0')}% ВОЗВЕДЕНО</div>
        {idle && <div className="rf-idle-badge">СКРИНСЕЙВЕР · 自动巡航中 · 动一下唤醒</div>}
      </div>
      {hint && ready && !idle && (
        <div className="rf-hint">
          拖拽改机位 · 滚轮缩放 · 空格互换投影 · 静置 12 秒自动进入屏保编排
        </div>
      )}
    </>
  );
}
