import DetailFacts from '@/components/detail/DetailFacts'
import { formatDocSize, formatMb, formatNumber } from '@/utils/helpers'
import type { MongoCollection } from '@shared/types'

/** Cifras de una colección y estimación de sus datos sin comprimir. */
export default function CollectionDetail({ collection: col }: { collection: MongoCollection }) {
  return (
    <div className="bg-[#060a12] border-b border-[#1e2940] px-6 py-4 space-y-3">
      <DetailFacts
        valueClass="text-[#10b981]"
        facts={[
          { label: 'Documents',    value: formatNumber(col.documentCount) },
          { label: 'Avg Doc Size', value: formatDocSize(col.avgDocSizeBytes) },
          { label: 'Total Size',   value: formatMb(col.totalSizeMb) },
          { label: 'Indexes',      value: String(col.indexes) },
        ]}
      />
      <div className="px-3 py-2 rounded bg-[#0a0e17] border border-[#1e2940]">
        <span className="text-[8px] tracking-wider text-[#2d4060]">
          Estimated raw data:{' '}
          <span className="text-[#3b5280]">
            {formatDocSize(col.avgDocSizeBytes * col.documentCount)}
          </span>
          {col.capped && (
            <span className="ml-3 text-[#f59e0b]">
              · Capped — circular buffer, size-bounded
            </span>
          )}
        </span>
      </div>
    </div>
  )
}
