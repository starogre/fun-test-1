import { DashboardGrid, EmptyState, ErrorState, LoadingCard } from '../../components/Widgets'
import { Frame } from '../../components/Frame'
import { LabPage, Note } from './LabLayout'

export function DashboardPage() {
  return (
    <LabPage
      title="Dashboard"
      lede="1 → 2 → 4 columns by container width. Tap Arrange to drag cards, or use the arrows."
      variants={[
        {
          id: 'ink', label: 'Ink',
          render: () => (
            <>
              <Frame height={980}><DashboardGrid /></Frame>
              <Note use="Default home. Ink’s briefing leads; numbers back it up." cost="Big radii and padding fit ~8 widgets above the fold on 1440, fewer on laptops." />
            </>
          ),
        },
        {
          id: 'sonar', label: 'Sonar',
          render: () => (
            <>
              <Frame height={900} direction="sonar" initial={1440}><DashboardGrid initial={['mttd', 'mttr', 'triaged', 'open', 'chart', 'activity', 'goals', 'brief']} /></Frame>
              <Note use="Wall displays and analysts who live in the numbers. KPIs lead, briefing drops to the end." cost="Feels generic; the octopus is the only personality left." />
            </>
          ),
        },
        {
          id: 'states', label: 'Empty · error · loading',
          render: () => (
            <>
              <div className="grid gap-4 md:grid-cols-3">
                <EmptyState />
                <ErrorState />
                <LoadingCard />
              </div>
              <Note use="Every widget ships all three. Empty states offer the one action that fills them." cost="More design and copy per widget; worth it, these are what new customers see first." />
            </>
          ),
        },
      ]}
    />
  )
}
