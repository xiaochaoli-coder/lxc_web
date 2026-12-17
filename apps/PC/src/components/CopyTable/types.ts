export interface ColumnItem {
  title: string
  key: string
  formatter?: (value: any) => string
}
