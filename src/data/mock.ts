// Inkwell mock data. Customer org: Halyard Freight, a mid-size logistics company, on Inkwell's
// managed service (Ink + the Inkwell SOC). The app is shown the morning after the reel's night:
// it's 07:40, Ink contained two criticals at 03:12 and 03:20, and nothing needs Maya.

export type Severity = 'critical' | 'high' | 'medium' | 'low'
export type AlertStatus = 'open' | 'investigating' | 'contained' | 'resolved'

export type User = { id: string; name: string; initials: string; role: string; email: string; lastActive: string }
export const users: User[] = [
  { id: 'u1', name: 'Maya Okafor', initials: 'MO', role: 'Security lead', email: 'maya@halyard.co', lastActive: 'now' },
  { id: 'u2', name: 'Theo Lindqvist', initials: 'TL', role: 'Detection engineer', email: 'theo@halyard.co', lastActive: '4m' },
  { id: 'u3', name: 'Priya Raman', initials: 'PR', role: 'Inkwell SOC analyst', email: 'priya@soc.inkwell.example', lastActive: '12m' },
  { id: 'u4', name: 'Jonah Brandt', initials: 'JB', role: 'IT admin', email: 'jonah@halyard.co', lastActive: '1h' },
  { id: 'u5', name: 'Sasha Ivanova', initials: 'SI', role: 'Security analyst', email: 'sasha@halyard.co', lastActive: '3h' },
  { id: 'u6', name: 'Diego Marín', initials: 'DM', role: 'Cloud engineer', email: 'diego@halyard.co', lastActive: 'yesterday' },
]
export const userById = (id?: string) => users.find((u) => u.id === id)

export type Project = { id: string; name: string; kind: string; assets: number; coverage: number; open: number; owner: string }
export const projects: Project[] = [
  { id: 'p1', name: 'prod-payments', kind: 'AWS account', assets: 214, coverage: 96, open: 3, owner: 'u6' },
  { id: 'p2', name: 'edge-gateway', kind: 'Kubernetes', assets: 88, coverage: 91, open: 2, owner: 'u2' },
  { id: 'p3', name: 'corp-identity', kind: 'Okta tenant', assets: 1312, coverage: 100, open: 4, owner: 'u4' },
  { id: 'p4', name: 'fleet-laptops', kind: 'Endpoints', assets: 640, coverage: 78, open: 5, owner: 'u4' },
  { id: 'p5', name: 'data-lake', kind: 'GCP project', assets: 57, coverage: 69, open: 1, owner: 'u6' },
  { id: 'p6', name: 'driver-app-api', kind: 'Azure subscription', assets: 131, coverage: 84, open: 0, owner: 'u2' },
]
export const projectById = (id: string) => projects.find((p) => p.id === id)

export type Alert = {
  id: string
  title: string
  severity: Severity
  status: AlertStatus
  project: string
  source: string
  assignee?: string
  age: string
  ageMin: number
  ink: string
  confidence: number
  actions: string[]
  /** What Ink already did on its own (pre-approved playbook), who on the SOC checked it, and how to undo it. */
  inkDid?: { action: string; at: string; checkedBy?: string; undo: string }
  timeline?: [string, string][]
}

export const alerts: Alert[] = [
  {
    id: 'ALR-4821', title: 'Impossible travel for m.chen', severity: 'critical', status: 'contained', project: 'p3', source: 'Okta',
    assignee: 'u3', age: '4h', ageMin: 270, confidence: 97,
    ink: 'Sign-ins from Rotterdam (03:06) and Lagos (03:10), 4 minutes apart. The Lagos session used a token minted before the password reset, and HR shows m.chen isn’t travelling.',
    actions: [],
    inkDid: { action: 'Revoked all sessions and forced MFA re-enroll', at: '03:12', checkedBy: 'u3', undo: 'Undo revoke' },
    timeline: [['03:06', 'Sign-in from Rotterdam'], ['03:10', 'Sign-in from Lagos with a pre-reset token'], ['03:10', 'Ink opened this alert'], ['03:12', 'Ink revoked all sessions and forced MFA re-enroll'], ['03:14', 'Priya (Inkwell SOC) confirmed'], ['07:40', 'In Maya’s morning brief']],
  },
  {
    id: 'ALR-4819', title: 'Bucket halyard-invoices-archive made public', severity: 'critical', status: 'contained', project: 'p1', source: 'AWS',
    assignee: 'u6', age: '4h', ageMin: 260, confidence: 99,
    ink: 'The ci-deployer role made it public at 03:17, not a person. 3.1 GB of PDFs were exposed for 3 minutes; no outside reads in the access logs.',
    actions: ['Rotate CI role keys'],
    inkDid: { action: 'Restored the private ACL', at: '03:20', checkedBy: 'u3', undo: 'Undo re-lock' },
    timeline: [['03:17', 'ci-deployer set the bucket ACL to public'], ['03:18', 'Ink opened this alert'], ['03:20', 'Ink restored the private ACL'], ['03:24', 'Priya (Inkwell SOC) confirmed'], ['03:25', 'No outside reads in the access logs'], ['07:40', 'In Maya’s morning brief']],
  },
  {
    id: 'ALR-4816', title: 'PowerShell spawned by WINWORD.EXE', severity: 'high', status: 'open', project: 'p4', source: 'Endpoint',
    age: '41m', ageMin: 41, confidence: 88,
    ink: 'Macro from “Q4 rate sheet.docm” launched an encoded script on FIN-LT-0442. Matches a known loader.',
    actions: ['Isolate FIN-LT-0442', 'Block file hash fleet-wide'],
  },
  {
    id: 'ALR-4812', title: 'OAuth app granted Mail.ReadWrite', severity: 'high', status: 'open', project: 'p3', source: 'Okta',
    assignee: 'u1', age: '1h', ageMin: 64, confidence: 81,
    ink: '“PDF Merge Pro” was consented by 7 users in 10 minutes. Publisher is unverified.',
    actions: ['Revoke app consent', 'Notify 7 users'],
  },
  {
    id: 'ALR-4807', title: 'Credential stuffing on /login', severity: 'high', status: 'contained', project: 'p6', source: 'WAF',
    assignee: 'u2', age: '2h', ageMin: 128, confidence: 94,
    ink: '1,284 attempts from 92 IPs. Rate limit is holding; 2 accounts matched leaked passwords.',
    actions: ['Reset 2 passwords', 'Extend IP block 24h'],
  },
  {
    id: 'ALR-4803', title: 'DNS tunneling pattern from build-runner-7', severity: 'medium', status: 'investigating', project: 'p2', source: 'Network',
    assignee: 'u5', age: '3h', ageMin: 190, confidence: 63,
    ink: 'Long TXT queries to a new domain. Could be a package mirror misconfig; worth a look.',
    actions: ['Capture 10 min of traffic'],
  },
  {
    id: 'ALR-4799', title: '107 laptops without the endpoint agent', severity: 'medium', status: 'open', project: 'p4', source: 'Intune',
    assignee: 'u4', age: '5h', ageMin: 300, confidence: 100,
    ink: 'fleet-laptops is at 78% coverage against a 95% goal. All 107 are in Intune, so I can push the agent with no reboot. You can undo it per device.',
    actions: ['Deploy agent', 'See the 107'],
    timeline: [['02:40', 'Nightly coverage scan'], ['02:41', 'Ink matched all 107 laptops to Intune'], ['02:42', 'Ink drafted a no-reboot rollout'], ['07:40', 'In Maya’s morning brief']],
  },
  {
    id: 'ALR-4794', title: 'Unencrypted snapshot shared cross-account', severity: 'medium', status: 'open', project: 'p5', source: 'GCP',
    assignee: 'u6', age: '7h', ageMin: 420, confidence: 77,
    ink: 'Snapshot of analytics-db shared with a vendor project. Vendor is on the approved list.',
    actions: ['Encrypt and re-share'],
  },
  {
    id: 'ALR-4790', title: 'TLS certificate expires in 6 days', severity: 'low', status: 'open', project: 'p2', source: 'Scanner',
    age: '9h', ageMin: 540, confidence: 100,
    ink: 'api.halyard.co cert-manager renewal is failing on a DNS-01 challenge.',
    actions: ['Open ticket for Platform'],
  },
  {
    id: 'ALR-4786', title: 'New country in VPN logins: Portugal', severity: 'low', status: 'resolved', project: 'p4', source: 'VPN',
    assignee: 'u3', age: '11h', ageMin: 660, confidence: 58,
    ink: 'Sasha is on leave in Lisbon per the HR calendar. Device is managed.',
    actions: [],
  },
  {
    id: 'ALR-4781', title: 'Admin role added to service principal', severity: 'high', status: 'resolved', project: 'p6', source: 'Azure',
    assignee: 'u2', age: '1d', ageMin: 1440, confidence: 90,
    ink: 'Matched change ticket CHG-2231. Role removed after the migration finished.',
    actions: [],
  },
  {
    id: 'ALR-4777', title: 'Container running as root in edge-gateway', severity: 'low', status: 'open', project: 'p2', source: 'Kubernetes',
    age: '1d', ageMin: 1500, confidence: 100,
    ink: 'nginx-ingress-7f9 runs as UID 0. Low risk today, flagged for the hardening sprint.',
    actions: ['Open PR with securityContext'],
  },
]
export const alertById = (id?: string) => alerts.find((a) => a.id === id)

export type Invoice = { id: string; period: string; amount: number; status: 'paid' | 'due' | 'overdue'; seats: number; date: string }
export const invoices: Invoice[] = [
  { id: 'INV-2026-1104', period: 'November 2026', amount: 18420, status: 'due', seats: 46, date: 'Dec 1' },
  { id: 'INV-2026-1003', period: 'October 2026', amount: 18420, status: 'paid', seats: 46, date: 'Nov 1' },
  { id: 'INV-2026-0902', period: 'September 2026', amount: 17200, status: 'paid', seats: 43, date: 'Oct 1' },
  { id: 'INV-2026-0801', period: 'August 2026', amount: 17200, status: 'paid', seats: 43, date: 'Sep 1' },
  { id: 'INV-2026-0709', period: 'July 2026', amount: 15960, status: 'paid', seats: 40, date: 'Aug 1' },
]

export const metrics = {
  mttd: { label: 'Time to detect', value: '4m 12s', delta: -18, series: [9.1, 8.4, 8.8, 7.2, 6.9, 6.1, 5.8, 5.2, 4.9, 4.6, 4.4, 4.2] },
  mttr: { label: 'Time to contain', value: '38m', delta: -11, series: [61, 58, 55, 57, 52, 49, 47, 44, 45, 41, 40, 38] },
  triaged: { label: 'Triaged by Ink', value: '92%', delta: 6, series: [71, 74, 76, 79, 80, 83, 85, 86, 88, 89, 91, 92] },
  open: { label: 'Open alerts', value: '15', delta: -25, series: [28, 31, 26, 24, 27, 22, 21, 19, 20, 18, 16, 15] },
}

// Alerts per day for the last 14 days, split by who closed them.
export const weekly = [
  { day: 'Nov 13', ink: 38, human: 9 }, { day: 'Nov 14', ink: 41, human: 7 }, { day: 'Nov 15', ink: 22, human: 4 },
  { day: 'Nov 16', ink: 19, human: 3 }, { day: 'Nov 17', ink: 44, human: 11 }, { day: 'Nov 18', ink: 47, human: 8 },
  { day: 'Nov 19', ink: 52, human: 6 }, { day: 'Nov 20', ink: 39, human: 7 }, { day: 'Nov 21', ink: 43, human: 5 },
  { day: 'Nov 22', ink: 18, human: 2 }, { day: 'Nov 23', ink: 21, human: 3 }, { day: 'Nov 24', ink: 49, human: 9 },
  { day: 'Nov 25', ink: 55, human: 6 }, { day: 'Nov 26', ink: 31, human: 4 },
]

export type Activity = { id: string; who: string; text: string; when: string; ref?: string }
export const activity: Activity[] = [
  { id: 'a1', who: 'ink', text: 'Closed 6 duplicate phishing reports', when: '2m' },
  { id: 'a3', who: 'ink', text: 'Linked 3 alerts to one campaign', when: '34m', ref: 'ALR-4816' },
  { id: 'a4', who: 'u2', text: 'Approved Ink’s IP block for 24h', when: '2h', ref: 'ALR-4807' },
  { id: 'a5', who: 'u1', text: 'Saved view “Identity · needs owner”', when: '3h' },
  { id: 'a2', who: 'u3', text: 'Confirmed both overnight containments', when: '4h', ref: 'ALR-4821' },
  { id: 'a6', who: 'ink', text: 'Re-locked halyard-invoices-archive', when: '4h', ref: 'ALR-4819' },
  { id: 'a8', who: 'ink', text: 'Revoked m.chen’s sessions', when: '4h', ref: 'ALR-4821' },
  { id: 'a7', who: 'u3', text: 'Resolved VPN login from Portugal', when: '11h', ref: 'ALR-4786' },
]

export const goals = [
  { id: 'g1', label: 'Endpoint coverage', value: 78, target: 95, note: '107 laptops missing the agent' },
  { id: 'g2', label: 'MFA on admin accounts', value: 100, target: 100, note: 'All 31 done' },
  { id: 'g3', label: 'Critical CVEs patched in 7d', value: 64, target: 90, note: '9 left on fleet-laptops' },
]

export const severityOrder: Record<Severity, number> = { critical: 0, high: 1, medium: 2, low: 3 }
export const statusLabel: Record<AlertStatus, string> = {
  open: 'Open', investigating: 'Investigating', contained: 'Contained', resolved: 'Resolved',
}
export const money = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
