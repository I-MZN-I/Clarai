function analyze(csv, cutoff) {
  const lines = csv.replace(/^\uFEFF/, "").trim().split(/\r?\n/);
  const split = line => line.split(",").map(s => s.trim());
  const [id, ...subjects] = split(lines.shift());
  if (!id || !subjects.length || !lines.length || subjects.some(s => !s) ||
      new Set([id,...subjects]).size !== subjects.length+1 || csv.includes('"'))
    throw Error("Use a simple unquoted CSV with an ID column and unique subject headers.");
  const ids = new Set();
  const rows = lines.map((line,i) => {
    const [student,...marks] = split(line);
    if (!student || ids.has(student) || marks.length !== subjects.length ||
        marks.some(m => !/^\d+(\.\d+)?$/.test(m) || Number(m)>100))
      throw Error("Check ID and marks (0–100) on row "+(i+2));
    ids.add(student);
    return marks.map(Number);
  });
  const pct = n => 100*n/rows.length;
  const stats = new Map(subjects.map((s,i) => {
    const sum = rows.reduce((v,row) => v+row[i],0);
    return [s,{sum,mean:sum/rows.length,pass:pct(rows.filter(r=>r[i]>=cutoff).length)}];
  }));
  return {stats,n:rows.length,all:pct(rows.filter(r=>r.every(m=>m>=cutoff)).length)};
}
if (typeof module !== "undefined") module.exports = analyze;
