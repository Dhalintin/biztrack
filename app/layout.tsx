import type {Metadata,Viewport} from 'next';
import './globals.css';
import './counter.css';
import './counter-ui.css';
import './compact-ui.css';
import {PwaProvider} from './pwa';
export const metadata:Metadata={title:'BizTrack — Every sale counts',description:'Sales, cashflow and clarity for your business. Offline-capable business management.',manifest:'/manifest.webmanifest',icons:{icon:'/icon.svg',apple:'/icon-192.png'},appleWebApp:{capable:true,title:'BizTrack',statusBarStyle:'default'}};
export const viewport:Viewport={themeColor:'#12355B',width:'device-width',initialScale:1,viewportFit:'cover',interactiveWidget:'resizes-content'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><PwaProvider>{children}</PwaProvider></body></html>}


