import { useState } from 'react'
import { Frame } from '../../components/Frame'
import { Icon } from '../../components/Icon'
import { Octopus } from '../../components/Octopus'
import { usePalette } from '../../components/Palette'
import { Shell } from '../../components/Shell'
import { AlertRow } from '../../components/AlertRow'
import { Kbd, Segmented } from '../../components/ui'
import { alerts } from '../../data/mock'
import { LabPage, Note } from './LabLayout'

const titles: Record<string, string> = { overview: 'Overview', alerts: 'Alerts', assets: 'Assets', billing: 'Billing', queue: 'Queue', mine: 'Assigned to me', identity: 'Identity · needs owner' }

function Page({ active, child }: { active: string; child?: string }) {
  return (
    <div className="px-4 py-5 @tablet:px-8 @tablet:py-8">
      <h1 className="text-step-3">{titles[child ?? active]}</h1>
      <div className="mt-5 rounded-xl bg-surface p-1 ring-1 ring-line">
        {alerts.slice(child === 'mine' ? 3 : 0, child === 'mine' ? 5 : 6).map((a) => <AlertRow key={a.id} a={a} />)}
      </div>
    </div>
  )
}

function NavDemo({ mobileNav = 'tabs', indicator = 'blob' }: { mobileNav?: 'tabs' | 'drawer'; indicator?: 'blob' | 'ink' | 'bar' }) {
  const [active, setActive] = useState('alerts')
  const [child, setChild] = useState<string | undefined>('queue')
  return (
    <Shell mobileNav={mobileNav} indicator={indicator} active={active} activeChild={child} onNavigate={(id, c) => { setActive(id); setChild(c) }}>
      <Page active={active} child={child} />
    </Shell>
  )
}

function Treatments() {
  const [ind, setInd] = useState<'blob' | 'ink' | 'bar'>('blob')
  return (
    <>
      <Segmented size="sm" as="radio" label="Active state" value={ind} onChange={setInd} options={[{ value: 'blob', label: 'Soft blob' }, { value: 'ink', label: 'Ink fill' }, { value: 'bar', label: 'Bar' }]} className="mb-4" />
      <Frame height={700} initial={1024} key={ind}>
        <NavDemo indicator={ind} />
      </Frame>
    </>
  )
}

function PaletteDemo() {
  const palette = usePalette()
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <button
        onClick={palette.open}
        className="group flex min-h-64 flex-col items-center justify-center gap-5 rounded-xl bg-surface p-8 ring-1 ring-line transition-shadow hover:shadow-2"
      >
        <Octopus size={72} />
        <span className="flex h-12 w-full max-w-sm items-center gap-3 rounded-blob bg-bg px-4 text-fg-3 ring-1 ring-line group-hover:ring-line-strong">
          <Icon name="search" size={18} />
          <span className="flex-1 text-left">Search or ask Ink</span>
          <Kbd>⌘K</Kbd>
        </span>
      </button>
      <ul className="grid content-start gap-3 text-step-0">
        {[
          ['Jump', 'Pages and alerts by name or ID'],
          ['Do', 'Theme, density, motion'],
          ['Ask', 'Type a question, Ink answers inline'],
        ].map(([k, v]) => (
          <li key={k} className="flex gap-4 border-b border-line pb-3">
            <span className="w-14 shrink-0 font-[620]">{k}</span>
            <span className="text-fg-2">{v}</span>
          </li>
        ))}
        <li className="text-step-n1 text-fg-3">Try “public bucket” or “how are we this week”.</li>
      </ul>
    </div>
  )
}

export function NavigationPage() {
  return (
    <LabPage
      title="Navigation"
      variants={[
        {
          id: 'per', label: 'By breakpoint',
          render: () => (
            <>
              <Frame height={700}><NavDemo /></Frame>
              <Note use="Bottom tabs < 600, labeled rail to 1024, sidebar with nested sections above." cost="Nested sections only exist on the sidebar; tabs and rail jump to the first child." />
            </>
          ),
        },
        {
          id: 'mobile', label: 'Tabs vs drawer',
          render: () => (
            <>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <h2 className="mb-3 text-step-1">Bottom tabs</h2>
                  <Frame height={700} initial={360} controls={false}><NavDemo mobileNav="tabs" /></Frame>
                </div>
                <div>
                  <h2 className="mb-3 text-step-1">Drawer</h2>
                  <Frame height={700} initial={360} controls={false}><NavDemo mobileNav="drawer" /></Frame>
                </div>
              </div>
              <Note use="Tabs: ≤ 5 areas used daily — one tap, thumb reach, always visible. Drawer: many areas or deep nesting." cost="Tabs spend 64px forever. Drawers hide nav, so people use it less and lose their place." />
            </>
          ),
        },
        {
          id: 'active', label: 'Active state',
          render: () => (
            <>
              <Treatments />
              <Note use="Soft blob is the Ink default. Ink fill for dense sidebars where scanning matters. Bar for Sonar." cost="Ink fill is loud; with nested items it competes with the page title." />
            </>
          ),
        },
        {
          id: 'palette', label: '⌘K',
          render: () => (
            <>
              <PaletteDemo />
              <Note use="Power users and AI questions. Every page reachable without the mouse." cost="Invisible to new users; always keep a visible search entry point." />
            </>
          ),
        },
      ]}
    />
  )
}
