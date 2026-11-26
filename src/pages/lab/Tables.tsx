import { AlertsTable } from '../../components/AlertsTable'
import { Frame } from '../../components/Frame'
import { LabPage, Note } from './LabLayout'

export function TablesPage() {
  return (
    <LabPage
      title="Lists & tables"
      lede="Search, chips, facets, saved views, sorting, columns, bulk actions. Shrink the frame to watch it reflow."
      variants={[
        {
          id: 'cards', label: 'Cards',
          render: () => (
            <>
              <Frame height={780}><AlertsTable reflow="cards" /></Frame>
              <Note use="Phones in the Ink direction. Each alert is one thumb target; owner and age stay visible." cost="Fewer rows per screen (≈ 5 on a 360px phone)." />
            </>
          ),
        },
        {
          id: 'stacked', label: 'Stacked rows',
          render: () => (
            <>
              <Frame height={780} initial={360}><AlertsTable reflow="stacked" /></Frame>
              <Note use="When every column matters on mobile (audits, billing). Labels make values unambiguous." cost="Longest scroll of all options; scanning one field across rows is slow." />
            </>
          ),
        },
        {
          id: 'dense', label: 'Dense · Sonar',
          render: () => (
            <>
              <Frame height={780} initial={1440} direction="sonar"><AlertsTable reflow="stacked" /></Frame>
              <Note use="Analysts working a shift on a big monitor. Same component, Sonar tokens: smaller radius, tighter spacing unit, system font." cost="Tighter targets; keep 44px touch rows when the container is narrow." />
            </>
          ),
        },
      ]}
    />
  )
}
