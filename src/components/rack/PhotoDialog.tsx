import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import avatarImg from "@/assets/avatar.webp";
import { PHOTOS } from "@/lib/photos";
import { SPRING } from "@/lib/motion";
import { PanelScrews } from "./Screw";

export type PhotoOrigin = { x: number; y: number; w: number; h: number };

type PhotoDialogProps = {
  onClose: () => void;
  /** 小头像在视口里的位置,马赛克变形从这里出发 */
  origin: PhotoOrigin | null;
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
const INTRO_DURATION = 1.05;
const SWITCH_DURATION = 0.65;

type Rect = { x: number; y: number; w: number; h: number };

type MosaicOptions = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  fromImg: HTMLImageElement;
  toImg: HTMLImageElement;
  fromRect: Rect;
  toRect: Rect;
  duration: number;
  startPixel: number;
  fromRadius: number;
  toRadius: number;
  onComplete: () => void;
};

async function loadImage(src: string) {
  const img = new Image();
  img.src = src;
  try {
    // 已缓存(页面空闲时预热过)就直接开始,只有没加载完才等 decode
    if (!img.complete) await img.decode();
  } catch {
    /* 解码失败也照样画 */
  }
  return img;
}

/**
 * 用 Motion 的 animate() 驱动 0→1 的进度,每帧在 Canvas 上重绘:
 * 位置/尺寸 fromRect → toRect,颗粒 小 → 大 → 小,颗粒最大的瞬间从 fromImg 换成 toImg。
 * 返回停止函数。
 */
function runMosaic({
  canvas,
  ctx,
  fromImg,
  toImg,
  fromRect,
  toRect,
  duration,
  startPixel,
  fromRadius,
  toRadius,
  onComplete,
}: MosaicOptions) {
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
      x: lerp(fromRect.x, toRect.x, p),
      y: lerp(fromRect.y, toRect.y, p),
      w: lerp(fromRect.w, toRect.w, p),
      h: lerp(fromRect.h, toRect.h, p),
    };

    // 颗粒大小:小 → 大 → 小
    const pixel =
      t < PEAK_AT
        ? lerp(startPixel, PEAK_PIXEL, easeInOut(t / PEAK_AT))
        : lerp(PEAK_PIXEL, 1, easeOut((t - PEAK_AT) / (1 - PEAK_AT)));

    // 颗粒最大的瞬间换图,肉眼看不出切换
    const img = t >= PEAK_AT ? toImg : fromImg;

    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, lerp(fromRadius, toRadius, p));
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
    duration,
    ease: "linear",
    onUpdate: (v) => frame(v),
    onComplete,
  });
  return () => controls.stop();
}

/**
 * 点点头像弹出的大图:
 * 小方形头像 → 位置/尺寸变形到大图框,途中颗粒 小 → 大 → 小(Canvas 像素化),
 * 颗粒最大的瞬间从头像图切换到第 1 张写真;之后点击大图依次查看下一张,
 * 切换写真时同样播一遍颗粒 小 → 大 → 小 的马赛克;三张都显示完后,点击任意位置即可关闭。
 */
export function PhotoDialog({ onClose, origin }: PhotoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [revealed, setRevealed] = useState(() => prefersReduced());
  // 每次打开都从第 1 张开始,点大图依次切换到下一张
  const [step, setStep] = useState(0);
  // 正在切换到的目标下标;null 表示当前没在切换
  const [pendingStep, setPendingStep] = useState<number | null>(null);
  const photo = PHOTOS[step];
  // 三张都显示完了:再点任意位置就是关闭
  const allShown = step === PHOTOS.length - 1;
  const switching = pendingStep !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // 入场马赛克变形:小头像 → 大图框,颗粒最大的瞬间换成第 1 张写真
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
      const [target, avatar] = await Promise.all([loadImage(photo), loadImage(avatarImg)]);
      if (cancelled) return;

      const toRect = imgEl.getBoundingClientRect();
      const to = { x: toRect.x, y: toRect.y, w: toRect.width, h: toRect.height };
      const from = origin ?? { x: to.x + to.w / 2 - 48, y: to.y + to.h / 2 - 48, w: 96, h: 96 };

      stopAnimation = runMosaic({
        canvas,
        ctx,
        fromImg: avatar,
        toImg: target,
        fromRect: from,
        toRect: to,
        duration: INTRO_DURATION,
        startPixel: BASE_PIXEL,
        fromRadius: 8,
        toRadius: 5,
        onComplete: () => {
          if (!cancelled) setRevealed(true);
        },
      });
    };

    void run();
    return () => {
      cancelled = true;
      stopAnimation?.();
    };
  }, [visible, revealed, photo, origin]);

  // 切换写真的马赛克变形:旧图颗粒化 → 颗粒最大时换成新图 → 恢复清晰
  useEffect(() => {
    if (!visible || pendingStep === null) return;
    const canvas = canvasRef.current;
    const imgEl = imgRef.current;
    if (!canvas || !imgEl) return;
    const ctx = canvas.getContext("2d");
    const finish = () => {
      setStep(pendingStep);
      setPendingStep(null);
    };
    if (!ctx) {
      const id = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(id);
    }

    let cancelled = false;
    let stopAnimation: (() => void) | null = null;

    const run = async () => {
      const [fromImg, toImg] = await Promise.all([
        loadImage(PHOTOS[pendingStep - 1]),
        loadImage(PHOTOS[pendingStep]),
      ]);
      if (cancelled) return;

      const rect = imgEl.getBoundingClientRect();
      const r = { x: rect.x, y: rect.y, w: rect.width, h: rect.height };
      stopAnimation = runMosaic({
        canvas,
        ctx,
        fromImg,
        toImg,
        fromRect: r,
        toRect: r,
        duration: SWITCH_DURATION,
        startPixel: 1,
        fromRadius: 5,
        toRadius: 5,
        onComplete: () => {
          if (!cancelled) finish();
        },
      });
    };

    void run();
    return () => {
      cancelled = true;
      stopAnimation?.();
    };
  }, [visible, pendingStep]);

  const requestClose = () => setVisible(false);

  // 点击大图:还有下一张就切换,已经是最后一张就关闭
  const handleImageClick = () => {
    // 入场变形或切换动画进行中不响应点击,避免打断动画
    if (!revealed || switching) return;
    if (allShown) {
      requestClose();
      return;
    }
    const next = step + 1;
    // 减少动态效果模式:直接换图,不播马赛克
    if (prefersReduced()) {
      setStep(next);
      return;
    }
    setPendingStep(next);
  };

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
        // 三张都显示完后,点击弹窗内外任意位置都关闭;没看完时点遮罩也照常关闭
        if (allShown || e.target === e.currentTarget) requestClose();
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
            <button
              type="button"
              onClick={handleImageClick}
              aria-label={allShown ? "关闭大图" : "查看下一张写真"}
              className="flex w-full cursor-pointer justify-center overflow-hidden rounded-md border border-white/[0.06] bg-black/40"
            >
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
            </button>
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
      {(!revealed || switching) && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 h-screen w-screen"
        />
      )}
    </dialog>
  );
}
