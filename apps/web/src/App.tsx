import { UiProvider } from '@nubo/ui';
import './index.css';
import { ActivityScreen } from './activity/ActivityScreen';

export function App() {
  return (
    <UiProvider>
      <ActivityScreen />
    </UiProvider>
  );
}
