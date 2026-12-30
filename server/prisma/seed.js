// Idempotent demo seed script for GDG Chapter Ops Portal (issue #71).
// All names and @gdg-demo.test emails are fictional (no real user data).
import 'dotenv/config'
import { hashPassword } from '../src/utils/auth.js'
import { prisma } from '../src/utils/prisma.js'

const DEMO_PASSWORD = 'DemoPass123!'
const HOUR_MS = 60 * 60 * 1000
const paise = (rupees) => Math.round(rupees * 100)
const utc = (days, hr = 0) => {
  const d = new Date()
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + days, hr))
}

const upsertUnique = (m, where, data) =>
  m.upsert({ where, update: data, create: { ...where, ...data } })
const upsertJoin = (m, ids, extra = {}) =>
  m.upsert({
    where: { [Object.keys(ids).join('_')]: ids },
    update: extra,
    create: { ...ids, ...extra },
  })
async function upsertBy(model, where, data) {
  const row = await model.findFirst({ where })
  return row ? model.update({ where: { id: row.id }, data }) : model.create({ data })
}

const DOMAINS = [
  ['Web Dev', 'Frontend, backend, APIs, and chapter web platforms'],
  ['Cloud', 'GCP, DevOps, CI/CD, containers, and deployment'],
  ['AI/ML', 'ML study jams, Gemini API demos, and applied AI'],
  ['App Dev', 'Android, Kotlin, and Flutter mobile apps'],
  ['UI/UX Design', 'Wireframes, design systems, and event branding'],
]

// 9 hand-written key accounts + 11 looped members = 20 fictional users
const KEY_USERS = [
  ['Aarav Sen', 'admin', ['super_admin'], ''],
  ['Meera Nair', 'co-admin', ['super_admin'], ''],
  ['Rohan Kulkarni', 'treasurer', ['treasurer'], ''],
  ['Ananya Verma', 'lead.web', [], 'Web Dev:lead,Cloud:member'],
  ['Kabir Rao', 'lead.cloud', [], 'Cloud:lead,AI/ML:member'],
  ['Diya Chatterjee', 'lead.aiml', [], 'AI/ML:lead'],
  ['Vikram Joshi', 'lead.app', [], 'App Dev:lead,Web Dev:member'],
  ['Ishita Menon', 'lead.design', [], 'UI/UX Design:lead'],
  ['Arjun Das', 'member.web1', [], 'Web Dev,UI/UX Design'],
]
const EXTRA_MEMBERS = (
  'Priya Iyer,Nikhil Sharma,Sneha Patel,Siddharth Bose,Kavya Reddy,' +
  'Devansh Gupta,Riya Kapoor,Tanmay Deshmukh,Neha Bhatia,Aditya Malhotra,Pooja Krishnan'
).split(',')

// [key, title, location, dayOffset, hrs, domain, budgetRs, creator]
const EVENTS = [
  ['kickoff', 'GDG Kickoff & Orientation', 'Auditorium B', -24, 2.5, null, 15000, 'admin'],
  ['cloud-jam', 'Cloud Study Jam: Cloud Run', 'Lab 304', -15, 3, 'Cloud', 8000, 'lead.cloud'],
  ['react-ws', 'React 19 & APIs Workshop', 'Seminar Hall 1', 4, 2.5, 'Web Dev', 6000, 'lead.web'],
  ['devfest', 'Campus DevFest 2026', 'Convention Centre', 10, 6, null, 45000, 'admin'],
  ['flutter-ui', 'Flutter & Figma Design Jam', 'Design Studio', 18, 2, 'App Dev', 7500, 'lead.app'],
]

// 10 tasks/domain × 5 domains = 50 tasks (all statuses, priorities, overdue, due-soon, done)
const TASK_SLOTS = [
  ['deliver DevFest 2026 track checklist', 'in_review', 'high', 1, null, 'devfest'],
  ['prepare workshop slides & starter repo', 'done', 'high', -16, -18, 'react-ws'],
  ['ship core feature PR and unit tests', 'done', 'high', -12, -13, null],
  ['review open PRs and API documentation', 'done', 'medium', -8, -6, null],
  ['audit dark mode & mobile responsiveness', 'in_review', 'high', 1, null, null],
  ['benchmark performance & fix slow queries', 'in_review', 'medium', 4, null, null],
  ['resolve WCAG contrast & focus-ring bugs', 'in_progress', 'high', -2, null, null],
  ['update domain roadmap & milestone board', 'in_progress', 'low', 6, null, null],
  ['verify staging deploy & health alerts', 'todo', 'high', -1, null, null],
  ['onboard new members with setup guide', 'todo', 'medium', 9, null, null],
]

// [requester, amtRs, reason, evKey, status, note, dayOffset]
const REIMBURSEMENTS = [
  ['member.web1', 1450, 'React workshop banners & badges', 'react-ws', 'pending', null, -1],
  ['member3', 1800, 'HDMI adapters for Study Jam', 'cloud-jam', 'approved', 'Verified', -12],
  ['member5', 2800, 'Kickoff standees & stickers', 'kickoff', 'paid', 'Paid via UPI', -21],
  ['member6', 4500, 'Personal mechanical keyboard', null, 'rejected', 'Outside policy', -6],
]

// 6 key entries + 12 periodic entries + 2 reimbursement expenses = 20 transactions (~30 days)
const KEY_TXS = [
  ['income', 35000, 'Sponsorship', -29, 'DevFest gold sponsor — CloudScale', 'devfest'],
  ['income', 25000, 'University Grant', -26, 'Annual club technology grant', null, 'admin'],
  ['expense', 14000, 'Venue', -24, 'Kickoff auditorium AV & refreshments', 'kickoff'],
  ['expense', 4400, 'Refreshments', -15, 'Lunch boxes for Cloud Study Jam', 'cloud-jam'],
  ['expense', 7250, 'Swag & Stickers', -3, 'React workshop kits & guides', 'react-ws'],
  ['expense', 15000, 'Venue', -10, 'DevFest Convention Centre AV deposit', 'devfest', 'admin'],
]

async function main() {
  const passwordHash = await hashPassword(DEMO_PASSWORD)
  const [domains, users, leads, events, heroTasks] = [{}, {}, {}, {}, {}]
  const members = Object.fromEntries(DOMAINS.map(([n]) => [n, []]))
  const uid = (h) => users[h].id
  const domName = (i) => DOMAINS[i % 5][0]
  const memberDoms = (i) => (i % 2 ? domName(i) : `${domName(i)},${domName(i + 1)}`)

  for (const [name, description] of DOMAINS) {
    domains[name] = await upsertUnique(prisma.domain, { name }, { description, archived: false })
  }

  const extraUsers = EXTRA_MEMBERS.map((n, i) => [n, `member${i + 2}`, [], memberDoms(i)])
  const allUsers = [...KEY_USERS, ...extraUsers]
  for (const [name, handle, chapterRoles, list] of allUsers) {
    const email = `${handle}@gdg-demo.test`
    const u = await upsertUnique(prisma.user, { email }, { name, passwordHash, chapterRoles })
    users[handle] = u
    for (const entry of list ? list.split(',') : []) {
      const [dom, role = 'member'] = entry.split(':')
      await upsertJoin(prisma.membership, { userId: u.id, domainId: domains[dom].id }, { role })
      members[dom].push(handle)
      if (role === 'lead') leads[dom] = handle
    }
  }

  const nonAdmins = allUsers.filter(([, , r]) => r.length === 0).map(([, h]) => h)
  for (const [key, title, location, day, hrs, dom, budgetRs, creator] of EVENTS) {
    const startsAt = utc(day, 10)
    const evData = {
      title,
      description: `${title} hosted by the GDG on-campus chapter.`,
      location,
      startsAt,
      endsAt: new Date(startsAt.getTime() + hrs * HOUR_MS),
      domainId: dom ? domains[dom].id : null,
      budget: paise(budgetRs),
      createdById: uid(creator),
    }
    const ev = await upsertBy(prisma.event, { title }, evData)
    events[key] = ev
    const pool = dom
      ? [...new Set([...members[dom], ...nonAdmins.slice(0, 4)])]
      : nonAdmins.slice(0, 12)
    for (const [i, h] of pool.entries()) {
      const type = h.startsWith('lead.') || i % 4 === 0 ? 'volunteer' : 'attending'
      await upsertJoin(prisma.eventRsvp, { eventId: ev.id, userId: uid(h) }, { type })
    }
    if (day < 0) {
      const marker = dom ? leads[dom] : 'admin'
      const walkIn = nonAdmins.find((h) => !pool.includes(h))
      for (const [i, h] of (walkIn ? [...pool, walkIn] : pool).entries()) {
        const markedById = uid(h === marker ? 'admin' : marker)
        const att = { present: i % 5 !== 4, markedById, markedAt: utc(day, 14) }
        await upsertJoin(prisma.attendance, { eventId: ev.id, userId: uid(h) }, att)
      }
    }
  }

  for (const [dIdx, [dom]] of DOMAINS.entries()) {
    const domainId = domains[dom].id
    const pool = members[dom].filter((h) => h !== leads[dom])
    for (const [i, [sfx, status, priority, dl, done, evKey]] of TASK_SLOTS.entries()) {
      const title = `${dom}: ${sfx}`
      const eventId = evKey === 'devfest' || (dom === 'Web Dev' && evKey) ? events[evKey].id : null
      const isHeroDone = i === 0 && dIdx > 2
      const data = {
        title,
        description: `${dom} deliverable — ${sfx}.`,
        domainId,
        eventId,
        createdById: uid(leads[dom]),
        status: isHeroDone ? 'done' : status,
        priority,
        deadline: utc(dl),
        completedAt: done !== null || isHeroDone ? utc(done ?? -1, 15) : null,
      }
      const task = await upsertBy(prisma.task, { domainId, title }, data)
      if (i === 0) heroTasks[dom] = task
      const k = (i + dIdx) % pool.length
      const picks = i % 3 ? [pool[k]] : [pool[k], pool[(k + 1) % pool.length]]
      for (const h of new Set(picks))
        await upsertJoin(prisma.taskAssignee, { taskId: task.id, userId: uid(h) })
    }
  }

  for (const [dom, author, body] of [
    ['Web Dev', 'member.web1', 'Preview branch is ready — moving to In Review.'],
    ['Web Dev', 'lead.web', 'Checking form validation before approving to Done.'],
  ]) {
    const data = { taskId: heroTasks[dom].id, authorId: uid(author), body }
    if (!(await prisma.taskComment.findFirst({ where: data })))
      await prisma.taskComment.create({ data })
  }
  for (const [dom, by, url, label] of [
    ['Web Dev', 'lead.web', 'https://github.com/gdg-demo/devfest/pull/42', 'PR #42'],
    ['UI/UX Design', 'lead.design', 'https://www.figma.com/design/gdg-demo-art', 'Print Kit'],
  ]) {
    const data = { taskId: heroTasks[dom].id, addedById: uid(by), url, label }
    await upsertBy(prisma.taskAttachment, { taskId: data.taskId, url }, data)
  }

  const makeTx = (type, amount, category, day, description, eventId, by) => ({
    type,
    amount,
    category,
    date: utc(day),
    description,
    eventId,
    createdById: uid(by),
  })

  for (const [req, amt, reason, evKey, status, reviewNote, day] of REIMBURSEMENTS) {
    const rev = status === 'pending' ? null : 'treasurer'
    const eventId = evKey ? events[evKey].id : null
    const data = {
      requesterId: uid(req),
      amount: paise(amt),
      reason,
      eventId,
      status,
      receiptUrl: `https://receipts.gdg-demo.test/${req}.pdf`,
      reviewedById: rev ? uid(rev) : null,
      reviewNote,
      reviewedAt: rev ? utc(day, 12) : null,
    }
    const r = await upsertBy(prisma.reimbursement, { requesterId: data.requesterId, reason }, data)
    if (status === 'approved' || status === 'paid') {
      const tx = makeTx('expense', data.amount, 'Reimbursement', day, reason, eventId, rev)
      await upsertUnique(prisma.transaction, { reimbursementId: r.id }, tx)
    }
  }

  const txs = [...KEY_TXS]
  for (let w = 1; w <= 6; w++) {
    const cat = w % 2 ? 'Software' : 'Printing'
    txs.push(['income', 2000 + w * 400, 'Merchandise', -w * 5 + 1, `Batch ${w} merch sales`, null])
    txs.push(['expense', 900 + w * 200, cat, -w * 5, `Batch ${w} chapter ops`, null])
  }
  for (const [type, amt, cat, day, desc, ev, by = 'treasurer'] of txs) {
    const where = { description: desc, type, category: cat, reimbursementId: null }
    const evId = ev ? events[ev].id : null
    await upsertBy(prisma.transaction, where, makeTx(type, paise(amt), cat, day, desc, evId, by))
  }

  const tables = 'domain,user,membership,event,eventRsvp,attendance,task,transaction,reimbursement'
  const pairs = await Promise.all(tables.split(',').map(async (t) => [t, await prisma[t].count()]))
  console.log('Demo seed complete:', Object.fromEntries(pairs))
}

main()
  .catch((error) => {
    console.error('Demo seed failed:', error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
