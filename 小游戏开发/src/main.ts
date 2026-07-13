import './style.css'
import { Game } from './game/Game'

const canvas = document.querySelector<HTMLCanvasElement>('#game')
if (!canvas || !window.WebGL2RenderingContext) document.body.innerHTML = '<main class="unsupported">此浏览器不支持 WebGL 2。请使用最新版 Chrome、Edge 或 Firefox。</main>'
else void new Game(canvas).init().catch((error: unknown) => { console.error(error); document.body.innerHTML = '<main class="unsupported">游戏启动失败，请刷新页面重试。</main>' })
