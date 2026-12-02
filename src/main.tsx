import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { IntroVideo } from './IntroVideo.tsx';

const root = createRoot(document.getElementById('root')!);

function renderApp() {
  root.render(<App />);
}

root.render(<IntroVideo onComplete={renderApp} />);
