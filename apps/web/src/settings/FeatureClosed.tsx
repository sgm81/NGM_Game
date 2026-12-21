import { MagicButton, Panel, SkyBackground } from '@nubo/ui';
import { leaveFamily } from '../family/route';
import { closedFeature } from './strings';

/**
 * What the child sees at the address of a function the family closed (RF11): a gentle message and one
 * way back, never the screen itself. Nothing is read, bought or recorded here.
 */
export default function FeatureClosed({ feature }: { feature: 'wardrobe' | 'diplomas' | 'world' }) {
  return (
    <div className="fixed inset-0 z-40 overflow-auto" data-testid="feature-closed-area">
      <SkyBackground />
      <main className="nubo-screen" data-testid="feature-closed" data-feature={feature}>
        <Panel className="grid justify-items-start gap-4">
          <h1 className="m-0 text-prompt font-semibold">{closedFeature.title}</h1>
          <p role="status" className="m-0 text-body text-ink-soft">
            {closedFeature.text[feature]}
          </p>
          <MagicButton data-testid="feature-closed-back" onClick={leaveFamily}>
            {closedFeature.back}
          </MagicButton>
        </Panel>
      </main>
    </div>
  );
}
