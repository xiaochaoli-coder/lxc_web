export function formatTopicHeatScore(score: number) {
  return `${$b(score).toFormatKMB({ decimalPlaces: 1 })}+`
}
