import { Mascot, Panel, SkyBackground, type BallerinaState, type MascotState } from '@nubo/ui';
import type { ReactNode } from 'react';
import { strings } from '../strings';

/** Common frame of the child screens: sky, title, mascot and the single content area. */
export function Shell(props: { state: string; mascot: MascotState; ballerina: BallerinaState; header?: ReactNode; children: ReactNode }) {
  return (
    <>
      <SkyBackground ballerina={props.ballerina} />
      <main className="nubo-screen" data-testid="screen" data-state={props.state}>
        <header className="nubo-header">
          <Panel className="flex items-center gap-5 px-6 py-3">
            <h1 className="m-0 text-prompt font-semibold">{strings.appName}</h1>
            {props.header}
          </Panel>
        </header>
        <div className="nubo-mascot-zone" data-testid="mascot-zone">
          <Mascot state={props.mascot} data-testid="mascot" />
        </div>
        <div className="nubo-content">{props.children}</div>
      </main>
    </>
  );
}
