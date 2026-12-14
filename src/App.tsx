import { NavigationShell } from './components/NavigationShell';
import { SabayProvider, useSabay } from './context/SabayContext';
import { OverviewView } from './views/OverviewView';
import { PlannerView } from './views/PlannerView';
import { StuckBoardView } from './views/StuckBoardView';
import { TrainingWheelsView } from './views/TrainingWheelsView';

function SabayWorkspace() {
  const { activeView } = useSabay();

  return (
    <NavigationShell>
      {activeView === 'overview' && <OverviewView />}
      {activeView === 'stuck-board' && <StuckBoardView />}
      {activeView === 'planner' && <PlannerView />}
      {activeView === 'training-wheels' && <TrainingWheelsView />}
    </NavigationShell>
  );
}

export function App() {
  return (
    <SabayProvider>
      <SabayWorkspace />
    </SabayProvider>
  );
}

export default App;
