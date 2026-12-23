<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { AUTH_BASE } from '../../auth-config'
import { isAuthed, login } from '../auth'

const password = ref('')
const error = ref('')
const loading = ref(false)
const canvasRef = ref<HTMLCanvasElement | null>(null)

type Star = { x: number; y: number; vx: number; vy: number; r: number }
let stars: Star[] = []
let raf = 0
let resizeHandler: (() => void) | null = null

function initStars() {
  const canvas = canvasRef.value
  const host = canvas && canvas.parentElement
  if (!canvas || !host) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  function resize() {
    const width = host.clientWidth
    const height = host.clientHeight
    const dpr = window.devicePixelRatio || 1
    canvas.width = Math.max(1, Math.floor(width * dpr))
    canvas.height = Math.max(1, Math.floor(height * dpr))
    canvas.style.width = width + 'px'
    canvas.style.height = height + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (stars.length === 0) seed(width, height)
  }

  function seed(width: number, height: number) {
    const count = Math.min(110, Math.max(60, Math.round((width * height) / 16000)))
    stars = []
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.32,
        vy: (Math.random() - 0.5) * 0.32,
        r: Math.random() * 1.5 + 0.7,
      })
    }
  }

  function tick() {
    const width = host.clientWidth
    const height = host.clientHeight
    ctx.clearRect(0, 0, width, height)
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i]
      s.x += s.vx
      s.y += s.vy
      if (s.x < 0 || s.x > width) s.vx *= -1
      if (s.y < 0 || s.y > height) s.vy *= -1

      // 白色星光：外圈光晕 + 内核
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r * 2.6, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(210, 225, 255, 0.16)'
      ctx.fill()
      ctx.beginPath()
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(235, 242, 255, 0.88)'
      ctx.fill()

      // 连线：浅白蓝
      for (let j = i + 1; j < stars.length; j++) {
        const o = stars[j]
        const dx = s.x - o.x
        const dy = s.y - o.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < 120) {
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(o.x, o.y)
          ctx.strokeStyle = 'rgba(190, 212, 255, ' + 0.3 * (1 - dist / 120) + ')'
          ctx.lineWidth = 0.8
          ctx.stroke()
        }
      }
    }
    raf = requestAnimationFrame(tick)
  }

  resize()
  resizeHandler = resize
  window.addEventListener('resize', resize)
  raf = requestAnimationFrame(tick)
}

function stopStars() {
  if (raf) cancelAnimationFrame(raf)
  raf = 0
  if (resizeHandler) window.removeEventListener('resize', resizeHandler)
  resizeHandler = null
  stars = []
}

function safeRedirect(): string {
  const q = new URLSearchParams(location.search).get('redirect') || ''
  // 只允许跳回本站文档路径，防止开放跳转
  if (q.startsWith(AUTH_BASE) && q.indexOf(AUTH_BASE + 'login.html') !== 0) return q
  return AUTH_BASE
}

function go() {
  location.replace(safeRedirect())
}

async function onSubmit() {
  if (loading.value) return
  if (!password.value) {
    error.value = '请输入密码'
    return
  }
  error.value = ''
  loading.value = true
  try {
    const ok = await login(password.value)
    if (ok) {
      go()
      return
    }
    error.value = '密码错误，请重试'
    password.value = ''
  } catch (e) {
    error.value = '当前浏览器环境不支持密码校验，请使用 HTTPS 或 localhost 访问'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  initStars()
  if (isAuthed()) go()
})
onBeforeUnmount(stopStars)
</script>

<template>
  <div class="hq-login">
    <canvas ref="canvasRef" class="hq-login-stars" aria-hidden="true"></canvas>
    <form class="hq-login-card" @submit.prevent="onSubmit">
      <p class="hq-login-tip">本文档仅供内部人员使用，请输入密码访问</p>
      <input
        v-model="password"
        class="hq-login-input"
        type="password"
        placeholder="请输入访问密码"
        autocomplete="current-password"
        autofocus
        @input="error = ''"
      />
      <p class="hq-login-error" :class="{ show: !!error }">{{ error || ' ' }}</p>
      <button class="hq-login-btn" type="submit" :disabled="loading">
        {{ loading ? '验证中…' : '进入文档' }}
      </button>
    </form>
  </div>
</template>

<style scoped>
.hq-login {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  box-sizing: border-box;
  overflow: hidden;
  /* 深色星空底（无光晕） */
  background: radial-gradient(ellipse at 50% 35%, #101a38 0%, #070b18 70%);
}

.hq-login-stars {
  position: absolute;
  inset: 0;
  display: block;
  pointer-events: none;
}

/* 磨砂玻璃卡片 */
.hq-login-card {
  position: relative;
  z-index: 1;
  width: 100%;
  max-width: 392px;
  padding: 30px 28px 26px;
  box-sizing: border-box;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.25);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.hq-login-tip {
  margin: 0 0 20px;
  font-size: 14px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.92);
}

.hq-login-input {
  display: block;
  width: 100%;
  height: 40px;
  padding: 0 12px;
  box-sizing: border-box;
  font-size: 14px;
  color: #fff;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.32);
  border-radius: 10px;
  outline: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.hq-login-input::placeholder {
  color: rgba(255, 255, 255, 0.55);
}

.hq-login-input:focus {
  border-color: rgba(255, 255, 255, 0.78);
  background: rgba(255, 255, 255, 0.2);
}

.hq-login-error {
  margin: 8px 0 0;
  min-height: 18px;
  font-size: 12.5px;
  line-height: 18px;
  color: #ffb4ac;
  visibility: hidden;
}

.hq-login-error.show {
  visibility: visible;
}

.hq-login-btn {
  display: block;
  width: 100%;
  height: 40px;
  margin-top: 10px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #ef3531, #c81f2b);
  border: none;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 8px 20px rgba(239, 53, 49, 0.35);
  transition: opacity 0.2s ease;
}

.hq-login-btn:hover {
  opacity: 0.9;
}

.hq-login-btn:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
