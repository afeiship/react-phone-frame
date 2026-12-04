import { useCallback, useEffect, useState } from 'react';
import PwaUpdatePrompt from '@jswork/react-pwa-promotion';
import '@jswork/react-pwa-promotion/dist/style.css';

// 构建期由 rspress.config.ts 的 source.define 注入，值是 Rspress 的 base
// （本地 `/`，GitHub Pages 项目页是 `/react-phone-frame/`）
declare const __DOC_BASE__: string;

const BASE = typeof __DOC_BASE__ === 'string' ? __DOC_BASE__ : '/';
const POLL_INTERVAL = 30 * 60 * 1000;

/**
 * 常驻组件（Rspress globalUIComponents）：注册 Service Worker，
 * 把「新版本已就绪」交给 @jswork/react-pwa-promotion。
 *
 * 状态自己管，没用组件的 pollInterval：它只在 tick 时检查，
 * 刷新后已经停在 waiting 的版本要等半小时才会提示。
 *
 * - SW 不自动 skipWaiting → 新 worker 停在 waiting
 * - 挂载即查一次 + 每 30min 查一次 + 切回可见时查一次
 * - 用户点按钮 → 发 SKIP_WAITING → controllerchange → 自动刷新到新版本
 * - 开发态不注册，避免残留 worker 干扰热更新
 */
export default function PwaUpdate() {
  const [needRefresh, setNeedRefresh] = useState(false);

  const check = useCallback(async (update = false) => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (!registration) return;

    const hasWaiting = Boolean(registration.waiting && navigator.serviceWorker.controller);
    if (hasWaiting) {
      setNeedRefresh(true);
      return;
    }
    if (!update) return;

    // 主动拉一次 sw.js，内容变了才会出现 installing → waiting
    await registration.update().catch(() => {});
    if (registration.waiting && navigator.serviceWorker.controller) setNeedRefresh(true);
  }, []);

  useEffect(() => {
    if (import.meta.env.DEV) return;
    if (!('serviceWorker' in navigator)) return;

    let disposed = false;
    const onControllerChange = () => window.location.reload();

    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    navigator.serviceWorker
      .register(`${BASE}sw.js`, { scope: BASE })
      .then(async (registration) => {
        if (disposed) return;
        await check();
        registration.addEventListener('updatefound', () => {
          const installing = registration.installing;
          installing?.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) setNeedRefresh(true);
          });
        });
      })
      .catch((error) => console.warn('[pwa] service worker registration failed', error));

    const timer = window.setInterval(() => void check(true), POLL_INTERVAL);
    const onVisible = () => {
      if (document.visibilityState === 'visible') void check(true);
    };
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, [check]);

  const onUpdate = async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration?.waiting) registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    else window.location.reload();
  };

  return (
    <PwaUpdatePrompt
      open={needRefresh}
      theme="weiyun"
      position="bottom-right"
      onUpdate={() => void onUpdate()}
      onDismiss={() => setNeedRefresh(false)}
    />
  );
}