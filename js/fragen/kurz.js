// Kurzschreibweise für neue Fragen.
// f('Frage', 'Lösung|auch richtig|auch richtig', 'Spruch', { Extras })
export const f = (q, a, note, x = {}) => ({ q, a: a.split('|'), note, ...x });
// z('Frage', 42, 'so steht es in der Auflösung', 'Spruch', { tol: erlaubte Abweichung })
export const z = (q, num, show, note, x = {}) => ({ q, num, show, note, ...x });
export const k = (id, name, icon, thema, ...items) => ({ id, name, icon, thema, items });
