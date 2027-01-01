import { createRoot } from 'react-dom/client';
import './styles/tailwind.css';
import './styles/screensaver.css';
import App from './App';

const root = document.getElementById('root');
if (!root) throw new Error('#root 挂载点不存在');
// 不用 StrictMode：legacy 引擎在 effect 里做 DOM 事件绑定，双调用会重复注册
createRoot(root).render(<App />);
