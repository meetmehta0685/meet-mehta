import { Badge, Bar, Segmented, Stage, Swap, Window, type Act } from '@/stageshow';
import { size, useScript, type Phase, type SceneProps } from './scene';

/* The AI stops before question 4, so a curated question takes its place. */
type S = { step: 'ai' | 'loading' | 'offline' | 'curated' };
const run = async (a: Act<S>, phase: (p: Phase) => void) => {
  await a.wait(300);
  a.put({ step: 'loading' });
  await a.wait(900);
  a.put({ step: 'offline' }); phase('broken');
  await a.wait(1500);
  a.put({ step: 'curated' }); phase('recovered');
};

export function PrepRoom(p: SceneProps) {
  return (
    <Stage<S> {...size} {...useScript(run, p, { step: 'curated' })} initial={{ step: 'ai' }} accent="#1f3fd6" tokens={{ '--ss-radius-sm': '0px', '--ss-radius-md': '0px', '--ss-radius-pill': '0px' }} className="sc prep">
      {({ step }) => (
        <Window url="prepwithpeers.vercel.app" className="sc-win">
          <div className="sc-page prep-page">
            <div className="prep-top">
              <div className="sc-title"><Swap id={step === 'ai' ? 3 : 4}>Question {step === 'ai' ? 3 : 4} of 5</Swap></div>
              <Badge tone={step === 'offline' ? 'danger' : step === 'curated' ? 'neutral' : 'accent'}><Swap id={step === 'loading' ? 'ai' : step}>{step === 'offline' ? 'AI offline' : step === 'curated' ? 'Curated question' : 'AI interviewer'}</Swap></Badge>
            </div>
            <div className="prep-q">
              <p data-on={step === 'ai' || undefined}>You used caching in your last project. When would it make things worse?</p>
              <div data-on={step === 'loading' || step === 'offline' || undefined} data-dead={step === 'offline' || undefined}><Bar w={290} h={11} tone={4} /><Bar w={210} h={11} tone={4} /></div>
              <p data-on={step === 'curated' || undefined}>Tell me about a bug that took you days to find.</p>
            </div>
            <Segmented items={['Text', 'Voice', 'Code']} value={0} />
            <div className="prep-answer"><Bar w={240} h={7} tone={2} /><Bar w={300} h={7} tone={2} /><Bar w={180} h={7} tone={2} /></div>
          </div>
        </Window>
      )}
    </Stage>
  );
}
