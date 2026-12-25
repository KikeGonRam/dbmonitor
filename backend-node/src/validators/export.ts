import { z } from 'zod'

export const ExportSchema = z.object({
  format: z.enum(['json', 'csv']),
  sections: z
    .array(z.enum(['overview', 'performance', 'slowQueries', 'connections', 'storage', 'alerts']))
    .min(1),
  engine: z.enum(['mysql', 'mongodb']),
  range: z.enum(['1h', '6h', '24h', '7d', '30d']),
})
