import {Component,ReactNode} from 'react';import {createRoot} from 'react-dom/client';import App from './App';import './ui.css'
const show=(m:string)=>{let d=document.getElementById('err');if(!d){d=document.createElement('div');d.id='err';d.style.cssText='position:fixed;inset:0;z-index:999;background:#0b1330;color:#ffb4a8;padding:20px;font:13px monospace;white-space:pre-wrap;overflow:auto';document.body.appendChild(d)}d.textContent='Pudding\u2019s World hit an error:\n\n'+m}
addEventListener('error',e=>show(String(e.message)));addEventListener('unhandledrejection',e=>show(String((e as PromiseRejectionEvent).reason)))
class EB extends Component<{children:ReactNode},{bad:boolean}>{state={bad:false};static getDerivedStateFromError(){return{bad:true}};componentDidCatch(e:any){show(String(e&&e.stack||e))};render(){return this.state.bad?null:this.props.children}}
document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault())
createRoot(document.getElementById('root')!).render(<EB><App/></EB>)
