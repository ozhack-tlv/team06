import { Hd } from "../ui";

const NEXT: [string, string][] = [
  ["יציאה מתוכננת", "אישור הורה ומחנכת, רשימה לשומר"],
  ["סיכומי שיעורים", "למי שהיה חולה"],
  ["דף מחליף", "השיעור והתאמות"],
  ["תורנויות כיתה", "בקשת החלפה ואישור"],
  ["התנדבות", "קטלוג, ביקורות ומעקב שעות"],
];

export function More() {
  return (
    <div className="card">
      <Hd icon="more">הצעדים הבאים</Hd>
      <div className="grid">
        {NEXT.map(([a, b]) => (
          <div key={a} className="row" style={{ flexDirection: "column", alignItems: "flex-start", gap: 2 }}><b>{a}</b><span className="mu">{b}</span></div>
        ))}
      </div>
    </div>
  );
}
