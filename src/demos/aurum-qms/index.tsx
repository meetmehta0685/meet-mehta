import { Badge, Button, Collapse, Count, Phone, Popover, Roll, Text, Window, type Script } from '@/stageshow';
import { Demo } from '../Demo';
import { Activity, ArrowLeft, CheckCircle, Clock, Discharge, Laboratory, Overview, Pharmacy, Queue, Refresh, Schedule, Stethoscope, User, XCircle } from './icons';
import './aurum-qms.css';

type State = {
  dialog: boolean;
  saving: boolean;
  completed: boolean;
  scrolled: boolean;
  phone: boolean;
  /* The patient's page has fetched the queue again. */
  refreshed: boolean;
};

const PATIENTS = [
  { token: 5, name: 'Rahul Verma', time: '10:00' },
  { token: 6, name: 'Ananya Rao', time: '10:15', pending: true },
  { token: 7, name: 'Priya Nair', time: '10:30' },
  { token: 8, name: 'Vikram Shah', time: '10:45' },
  { token: 9, name: 'Meera Iyer', time: '11:00', pending: true },
  { token: 10, name: 'Kabir Sethi', time: '11:15' },
  { token: 11, name: 'Nisha Kapoor', time: '11:30', pending: true },
];

const NAV = [Overview, Queue, Schedule, Laboratory, Pharmacy, Discharge];

const initial: State = { dialog: false, saving: false, completed: false, scrolled: false, phone: false, refreshed: false };
const poster: State = { dialog: false, saving: false, completed: true, scrolled: true, phone: true, refreshed: true };

const script: Script<State> = async (a) => {
  await a.wait(300);
  await a.click({ at: 'complete', x: 0.8, y: 0.72 });
  await a.set({ dialog: true });
  await a.wait(750);
  await a.click({ at: 'save', x: 0.8, y: 0.72 });
  await a.set({ saving: true });
  await a.wait(550);
  a.mark('done');
  await a.set({ dialog: false, saving: false, completed: true });
  await a.wait(600);
  await a.move(a.layout === 'compact' ? { x: 236, y: 226 } : { x: 420, y: 392 });
  a.mark('scroll');
  await a.set({ scrolled: true });
  await a.wait(900);
  a.mark('phone');
  const out = a.move(a.layout === 'compact' ? { x: -40, y: 236 } : { x: 250, y: 530 });
  await a.wait(150);
  await a.set({ phone: true });
  await out;
  await a.wait(1500);
  a.mark('refresh');
  await a.set({ refreshed: true });
  await a.wait(2600);
};

export default function AurumQms() {
  return (
    <Demo slug="aurum-qms" initial={initial} poster={poster} script={script} cursor={{ at: { wide: { x: 372, y: 330 }, compact: { x: 190, y: 190 } } }}>
      {(s, _rect, layout) => {
        const compact = layout === 'compact';
        const waiting = PATIENTS.length - (s.completed ? 1 : 0);
        return (
          <>
            <Window url="aurum-qms.vercel.app/doctor/queue" className="aq-window" data-away={(compact && s.phone) || undefined}>
              <div className="aq-app">
                {!compact && (
                  <aside className="aq-side">
                    <span className="aq-mark">{Activity}</span>
                    {NAV.map((glyph, i) => <span key={i} className="aq-nav" data-active={i === 1 || undefined}>{glyph}</span>)}
                  </aside>
                )}
                <div className="aq-page"><div className="aq-scroll" data-on={s.scrolled || undefined}>
                  {!compact && (
                    <div className="aq-head">
                      <span className="aq-back">{ArrowLeft}<Text>Back</Text></span>
                      <span className="aq-heading">
                        <Text className="aq-h1">Patient Queue</Text>
                        <Text className="aq-muted">Manage today&apos;s appointments</Text>
                      </span>
                    </div>
                  )}

                  <section className="aq-card">
                    <div className="aq-title">{User}<Text>Current Patient</Text></div>
                    <div className="aq-current">
                      <div className="aq-seen" data-on={!s.completed || undefined}>
                        <span className="aq-disc">{PATIENTS[0].token}</span>
                        <span className="aq-who">
                          <Text className="aq-name">{PATIENTS[0].name}</Text>
                          <span className="aq-time">{Clock}<Text>{compact ? PATIENTS[0].time : `Scheduled: ${PATIENTS[0].time}`}</Text></span>
                        </span>
                        <span className="aq-pair">
                          <Button className="aq-button" variant="primary" icon={CheckCircle} data-target="complete">Complete</Button>
                          {!compact && <Button className="aq-button aq-danger" variant="danger" icon={XCircle}>No Show</Button>}
                        </span>
                      </div>
                      <div className="aq-none" data-on={s.completed || undefined}>
                        <Text>No patient currently being seen</Text>
                        <Button className="aq-button" variant="primary">Call Next Patient</Button>
                      </div>
                    </div>
                  </section>

                  <section className="aq-card">
                    <div className="aq-title"><Roll>{`Waiting Queue (${waiting})`}</Roll></div>
                    <div className="aq-list">
                      {PATIENTS.map((p) => {
                        const first = p.token === (s.completed ? 6 : 5);
                        const status = p.pending ? 'pending' : 'confirmed';
                        return (
                          <Collapse key={p.token} open={p.token !== 5 || !s.completed}>
                            <div className="aq-row" data-first={first || undefined}>
                              <span className="aq-disc">{p.token}</span>
                              <span className="aq-who">
                                <Text className="aq-name">{p.name}</Text>
                                <span className="aq-time">{Clock}<Text>{p.time}</Text></span>
                              </span>
                              <Badge className="aq-badge" data-status={status}>{status}</Badge>
                              {!compact && <span className="aq-noshow">{XCircle}</span>}
                            </div>
                          </Collapse>
                        );
                      })}
                    </div>
                  </section>
                </div></div>

                <div className="aq-overlay" data-on={s.dialog || undefined} />
                <Popover show={s.dialog} origin="center" className="aq-dialog">
                  <Text className="aq-dialog-title">Complete Appointment</Text>
                  <Text className="aq-muted">Add diagnosis and notes for Rahul Verma</Text>
                  <Text className="aq-label">Diagnosis</Text>
                  <span className="aq-area" data-focus>Enter diagnosis...</span>
                  {!compact && (
                    <>
                      <Text className="aq-label">Notes (Optional)</Text>
                      <span className="aq-area">Additional notes...</span>
                    </>
                  )}
                  <span className="aq-actions">
                    <Button className="aq-button aq-outline">Cancel</Button>
                    <Button className="aq-button" variant="primary" data-target="save">{s.saving ? 'Saving...' : 'Complete'}</Button>
                  </span>
                </Popover>
              </div>
            </Window>

            <div className="aq-phone" data-on={s.phone || undefined}>
              <Phone width={compact ? 262 : 290} time="10:14">
                <PatientPage refreshed={s.refreshed} compact={compact} />
              </Phone>
            </div>
          </>
        );
      }}
    </Demo>
  );
}

function PatientPage({ refreshed, compact }: { refreshed: boolean; compact: boolean }) {
  const ahead = refreshed ? 1 : 2;
  return (
    <div className="aq-patient">
      {!compact && (
        <div className="aq-p-head">
          <Text className="aq-p-h1">Queue Status</Text>
          <span className="aq-p-refresh">{Refresh}<Text>Refresh</Text></span>
        </div>
      )}
      <section className="aq-p-card">
        <div className="aq-p-doctor">
          <span className="aq-p-tile">{Stethoscope}</span>
          <span className="aq-p-names">
            <Text className="aq-p-name">Dr. Arjun Sharma</Text>
            <Text className="aq-p-role">Cardiologist</Text>
          </span>
          {!compact && <span className="aq-p-status">confirmed</span>}
        </div>
        <div className="aq-p-body">
          <Text className="aq-p-label">Your Token Number</Text>
          <span className="aq-p-token">#7</span>
          <div className="aq-p-grid">
            <span className="aq-p-stat" data-tone="green"><Count value={refreshed ? 5 : 4} format={(n) => `#${n}`} /><span>Current Token</span></span>
            <span className="aq-p-stat" data-tone="cyan"><Count value={ahead} /><span>Patients Ahead</span></span>
            <span className="aq-p-stat" data-tone="blue"><Count stagger={0} value={ahead * 15} format={(n) => `~${n}`} /><span>Minutes Wait</span></span>
          </div>
          <div className="aq-p-ready">Almost your turn! Please be ready.</div>
        </div>
      </section>
      {!compact && <p className="aq-p-note">Queue status refreshes automatically every 30 seconds</p>}
    </div>
  );
}
