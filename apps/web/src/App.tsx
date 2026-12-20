import { UiProvider } from '@nubo/ui';
import './index.css';
import { Entry } from './Entry';

export function App() {
  return (
    <UiProvider>
      <Entry />
    </UiProvider>
  );
}
