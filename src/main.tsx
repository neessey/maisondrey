import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import TimeLock from './components/TimeLock.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
   
     {/* <TimeLock> */}
     <App />
      {/* </TimeLock> */}
  </StrictMode>,
);
