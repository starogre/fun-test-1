import { useState, type CSSProperties } from 'react'
import { Frame } from '../../components/Frame'
import { Octopus } from '../../components/Octopus'
import { Segmented, SeverityTag } from '../../components/ui'
import { directions, leading, measure, scaleVars, scales, stepClamp, stepSize, steps, type Scale } from '../../design/tokens'
import { LabPage, Note } from './LabLayout'

type Pairing = 'bricolage' | 'system' | 'serif'
type Density = 'comfortable' | 'compact'

const pairing: Record<Pairing, { display: string; body: string; label: string }> = {
  bricolage: { display: directions.ink.fontDisplay, body: directions.ink.fontBody, label: 'Bricolage' },
  system: { display: directions.sonar.fontDisplay, body: directions.sonar.fontBody, label: 'System' },
  serif: { display: directions.tide.fontDisplay, body: directions.tide.fontBody, label: 'Serif + system' },
}

function Specimen({ density }: { density: Density }) {
  const compact = density === 'compact'
  return (
    <article className="h-full overflow-hidden px-[5cqi] py-[6cqi]">
      <div className="flex items-center gap-3 text-step-n1 text-fg-3">
        <SeverityTag severity="critical" />
        <span>ALR-4819 · prod-payments</span>
      </div>
      <h1 className="measure mt-3 text-step-4">Bucket halyard-invoices-archive made public</h1>
      <p className={`measure text-step-1 text-fg-2 ${compact ? 'mt-2' : 'mt-4'}`}>
        A CI role changed the ACL at 13:31. 3.1 GB of invoices were readable by anyone for 22 minutes.
      </p>
      <div className={`flex items-start gap-3 ${compact ? 'mt-5' : 'mt-8'}`}>
        <Octopus size={32} animate={false} />
        <div className="measure">
          <h2 className="text-step-2">What Ink found</h2>
          <p className={compact ? 'mt-1' : 'mt-2'}>
            The change came from <code className="font-mono text-[0.9em]">ci-deployer</code>, not a person. Access logs show no reads from outside Halyard’s
            accounts. The same role can also edit two other buckets, so rotating its keys is the safer fix.
          </p>
        </div>
      </div>
      <div className={`grid grid-cols-3 gap-[3cqi] ${compact ? 'mt-5' : 'mt-8'}`}>
        {[
          ['22m', 'exposed'],
          ['3.1 GB', 'readable'],
          ['0', 'outside reads'],
        ].map(([n, l]) => (
          <div key={l}>
            <div className="font-display text-step-3 font-[650] tracking-tight">{n}</div>
            <div className="text-step-n1 text-fg-3">{l}</div>
          </div>
        ))}
      </div>
    </article>
  )
}

function TypeLab({ scaleKey }: { scaleKey: keyof typeof scales }) {
  const scale: Scale = scales[scaleKey]
  const [pair, setPair] = useState<Pairing>('bricolage')
  const [density, setDensity] = useState<Density>('comfortable')
  const [wide, setWide] = useState<'narrow' | 'wide'>('narrow')
  const style = {
    ...scaleVars(scale),
    '--font-display': pairing[pair].display,
    '--font-body': pairing[pair].body,
    '--leading-body': leading[density].body,
    '--leading-heading': leading[density].heading,
    '--measure': measure[wide],
    fontFamily: 'var(--font-body)',
    lineHeight: 'var(--leading-body)',
    fontSize: 'var(--step-0)',
  } as CSSProperties

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <Segmented size="sm" as="radio" label="Font pairing" value={pair} onChange={setPair} options={(Object.keys(pairing) as Pairing[]).map((p) => ({ value: p, label: pairing[p].label }))} />
        <Segmented size="sm" as="radio" label="Density" value={density} onChange={setDensity} options={[{ value: 'comfortable', label: 'Comfortable' }, { value: 'compact', label: 'Compact' }]} />
        <Segmented size="sm" as="radio" label="Line length" value={wide} onChange={setWide} options={[{ value: 'narrow', label: '58ch' }, { value: 'wide', label: '76ch' }]} />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.8fr_1fr_1.4fr]">
        {([360, 768, 1280] as const).map((w) => (
          <div key={w}>
            <div className="mb-2 text-step-n1 text-fg-3"><span className="tnum font-[600] text-fg">{w}px</span> · body {stepSize(scale, 0, w).toFixed(1)}px · h1 {stepSize(scale, 4, w).toFixed(0)}px</div>
            <div style={style}>
              <Frame initial={w} controls={false} height={w === 360 ? 700 : 560}>
                <Specimen density={density} />
              </Frame>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 overflow-x-auto rounded-xl ring-1 ring-line">
        <table className="w-full min-w-[560px] text-left text-step-n1">
          <caption className="sr-only">Computed sizes per step</caption>
          <thead className="text-fg-3">
            <tr className="border-b border-line">
              <th scope="col" className="px-4 py-3 font-[560]">Step</th>
              <th scope="col" className="px-4 py-3 text-right font-[560]">360</th>
              <th scope="col" className="px-4 py-3 text-right font-[560]">768</th>
              <th scope="col" className="px-4 py-3 text-right font-[560]">1280</th>
              <th scope="col" className="px-4 py-3 font-[560]">Token</th>
            </tr>
          </thead>
          <tbody>
            {[...steps].reverse().map((s) => (
              <tr key={s} className="border-b border-line last:border-0">
                <th scope="row" className="tnum px-4 py-2.5 font-[600]">{s}</th>
                {[360, 768, 1280].map((w) => (
                  <td key={w} className="tnum px-4 py-2.5 text-right">{stepSize(scale, s, w).toFixed(1)}</td>
                ))}
                <td className="px-4 py-2.5 font-mono text-[12px] text-fg-2">{stepClamp(scale, s)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TypographyPage() {
  return (
    <LabPage
      title="Typography"
      lede="One clamp() per step, sized by the container. Each frame below is a real container at that width."
      variants={[
        {
          id: 'steady', label: 'Steady',
          render: () => (
            <>
              <TypeLab scaleKey="steady" />
              <Note use="Operational screens: alert queues, tables, settings. Hierarchy holds without shouting." cost="Headlines feel modest on large monitors." />
            </>
          ),
        },
        {
          id: 'expressive', label: 'Expressive',
          render: () => (
            <>
              <TypeLab scaleKey="expressive" />
              <Note use="Incident write-ups, digests, marketing-adjacent pages where the headline carries the story." cost="Big jumps eat vertical space; h1 wraps sooner on tablets." />
            </>
          ),
        },
      ]}
    />
  )
}
