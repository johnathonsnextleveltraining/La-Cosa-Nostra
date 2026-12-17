// Mockup only (not in the live app): new Cooking in the Kitchen on a frozen copy of the night of 12/16.
import './preview-stub.ts';
import { createRoot } from 'react-dom/client';
import Kitchen2 from './kitchen2.tsx';
createRoot(document.getElementById('root')!).render(<main><img className="pv-ban" src="art/banner-kitchen.webp" alt="The crew in the kitchen, Johnny Biz on the stove" /><div className="pv"><Kitchen2 /></div></main>);
