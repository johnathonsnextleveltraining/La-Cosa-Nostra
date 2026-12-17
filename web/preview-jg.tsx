// Mockup only (not in the live app): new King of the Jungle on a frozen copy of the night of 12/16.
import './preview-stub.ts';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import Jungle2 from './jungle2.tsx';
function App() { const [sport, setSport] = useState('All'); return <main><img className="pv-ban" src="art/banner-kotj.webp" alt="The crew under the acacia tree at the watering hole" /><div className="pv"><Jungle2 sport={sport} setSport={setSport} /></div></main> }
createRoot(document.getElementById('root')!).render(<App />);
