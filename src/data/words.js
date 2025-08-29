export const COMMON_WORDS = [
  'time','person','year','way','day','thing','man','world','life','hand','part','child','eye','woman','place','work','week','case','point','government','company','number','group','problem','fact','learn','type','speed','focus','calm','mind','flow','practice','skill','fast','accurate','goal','result','score','ghost','zen','power','streak','bonus','daily','challenge','leaderboard','train','improve','build','habit','simple','clean','style','keyboard','home','row','hands','posture','breath','steady','consistent','repeat','progress','mastery'
]

export function generateWordsText(count) {
  let out = []
  for (let i = 0; i < count; i++) {
    out.push(COMMON_WORDS[Math.floor(Math.random() * COMMON_WORDS.length)])
  }
  return out.join(' ')
}

