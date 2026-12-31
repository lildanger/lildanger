import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import avatarImg from "@/assets/avatar.webp";
import { PHOTOS } from "@/lib/photos";
import { SPRING } from "@/lib/motion";
import { PanelScrews } from "./Screw";

/** 切换完成后停留多久再自动关闭(毫秒) */
const AUTO_CLOSE_MS = 1600;

export type PhotoOrigin = { x: number; y: number; w: number; h: number };

type PhotoDialogProps = {
  onClose: () => void;
  /** 小头像在视口里的位置,马赛克变形从这里出发 */
  origin: PhotoOrigin | null;
  /** 这次要展示第几张写真(按点击次数轮换,不随机) */
  photoIndex: number;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const prefersReduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 马赛克变形的节奏:0.45 处颗粒最大并从头像图切到写真,随后回到清晰 */
const PEAK_AT = 0.45;
const PEAK_PIXEL = 46;
const BASE_PIXEL = 3;

/**
 * 点点头像弹出的大图:
 * 小方形头像 → 位置/尺寸变形到大图框,途中颗粒 小 → 大 → 小(Canvas 像素化),
 * 颗粒最大的瞬间从头像图切换到本次轮到的写真;切换完成后停留片刻自动退出。
 */
export function PhotoDialog({ onClose, origin, photoIndex }: PhotoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [revealed, setRevealed] = useState(() => prefersReduced());
  const photo = PHOTOS[((photoIndex % PHOTOS.length) + PHOTOS.length) % PHOTOS.length];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // 马赛克变形:用 Motion 的 animate() 驱动 0→1 的进度,每帧在 Canvas 上重绘
  useEffect(() => {
    if (!visible || revealed) return;
    const canvas = canvasRef.current;
    const imgEl = imgRef.current;
    if (!canvas || !imgEl) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      const id = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(id);
    }

    let cancelled = false;
    let stopAnimation: (() => void) | null = null;

    const run = async () => {
      const target = new Image();
      target.src = photo;
      const avatar = new Image();
      avatar.src = avatarImg;
      try {
        // 已缓存(页面空闲时预热过)就直接开始,只有没加载完才等 decode
        if (!target.complete) await target.decode();
        if (!avatar.complete) await avatar.decode();
      } catch {
        /* 解码失败也照样画 */
      }
      if (cancelled) return;

      const toRect = imgEl.getBoundingClientRect();
      const to = { x: toRect.x, y: toRect.y, w: toRect.width, h: toRect.height };
      const from = origin ?? { x: to.x + to.w / 2 - 48, y: to.y + to.h / 2 - 48, w: 96, h: 96 };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const small = document.createElement("canvas");
      const sctx = small.getContext("2d");

      const drawCover = (
        c: CanvasRenderingContext2D,
        img: HTMLImageElement,
        x: number,
        y: number,
        dw: number,
        dh: number,
        smooth: boolean,
      ) => {
        const iw = img.naturalWidth || img.width || 1;
        const ih = img.naturalHeight || img.height || 1;
        const s = Math.max(dw / iw, dh / ih);
        const w = iw * s;
        const h = ih * s;
        c.imageSmoothingEnabled = smooth;
        c.drawImage(img, x + (dw - w) / 2, y + (dh - h) / 2, w, h);
      };

      const frame = (t: number) => {
        const p = easeInOut(t);
        const r = {
          x: lerp(from.x, to.x, p),
          y: lerp(from.y, to.y, p),
          w: lerp(from.w, to.w, p),
          h: lerp(from.h, to.h, p),
        };

        // 颗粒大小:小 → 大 → 小
        const pixel =
          t < PEAK_AT
            ? lerp(BASE_PIXEL, PEAK_PIXEL, easeInOut(t / PEAK_AT))
            : lerp(PEAK_PIXEL, 1, easeOut((t - PEAK_AT) / (1 - PEAK_AT)));

        // 颗粒最大的瞬间换图,肉眼看不出切换
        const img = t >= PEAK_AT ? target : avatar;

        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(r.x, r.y, r.w, r.h, lerp(8, 5, p));
        ctx.clip();

        if (pixel <= 1.15 || !sctx) {
          // 收尾:高分辨率直绘,和最终 <img> 无缝衔接
          drawCover(ctx, img, r.x, r.y, r.w, r.h, true);
        } else {
          const sw = Math.max(1, Math.round(r.w / pixel));
          const sh = Math.max(1, Math.round(r.h / pixel));
          small.width = sw;
          small.height = sh;
          sctx.clearRect(0, 0, sw, sh);
          drawCover(sctx, img, 0, 0, sw, sh, true);
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(small, 0, 0, sw, sh, r.x, r.y, r.w, r.h);
        }
        ctx.restore();
      };

      const controls = animate(0, 1, {
        duration: 1.05,
        ease: "linear",
        onUpdate: (v) => frame(v),
        onComplete: () => {
          if (!cancelled) setRevealed(true);
        },
      });
      stopAnimation = () => controls.stop();
    };

    void run();
    return () => {
      cancelled = true;
      stopAnimation?.();
    };
  }, [visible, revealed, photo, origin]);

  const requestClose = () => setVisible(false);

  // 切换完成后停留片刻,自己退出
  useEffect(() => {
    if (!revealed) return;
    const id = window.setTimeout(() => setVisible(false), AUTO_CLOSE_MS);
    return () => window.clearTimeout(id);
  }, [revealed]);

  return (
    <dialog
      ref={dialogRef}
      className="rack-dialog photo-dialog"
      aria-label="谢补柔 DanJuan 的大图"
      onClose={onClose}
      onCancel={(e) => {
        // 拦下 Esc 的默认直接关闭,先播完退场动画
        e.preventDefault();
        requestClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) requestClose();
      }}
    >
      <AnimatePresence onExitComplete={() => dialogRef.current?.close()}>
        {visible && (
          <motion.div
            key="photo"
            initial={{ opacity: 0 }}
            animate={{ opacity: revealed ? 1 : 0 }}
            exit={{ opacity: 0, y: 10, scale: 0.96, transition: { duration: 0.16, ease: "easeIn" } }}
            transition={revealed ? SPRING : { duration: 0.18, ease: "easeOut" }}
            className="rack-panel relative p-3 text-center"
          >
            <PanelScrews />
            <div className="flex justify-center overflow-hidden rounded-md border border-white/[0.06] bg-black/40">
              <motion.img
                ref={imgRef}
                src={photo}
                alt="谢补柔 DanJuan"
                width={720}
                height={1120}
                decoding="async"
                className="block h-auto max-h-[74vh] w-auto max-w-full"
                style={{ opacity: revealed ? 1 : 0 }}
              />
            </div>
            <button
              type="button"
              className="btn-metal mt-3 h-10 w-full font-mono text-xs uppercase tracking-[0.25em]"
              onClick={requestClose}
            >
              CLOSE · 关闭
            </button>
          </motion.div>
        )}
      </AnimatePresence>
      {!revealed && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 h-screen w-screen"
        />
      )}
    </dialog>
  );
}
