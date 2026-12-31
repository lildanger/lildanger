import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import photo1 from "@/assets/photos/photo-1.webp";
import photo2 from "@/assets/photos/photo-2.webp";
import photo3 from "@/assets/photos/photo-3.webp";
import { SPRING } from "@/lib/motion";
import { PanelScrews } from "./Screw";

const PHOTOS = [photo1, photo2, photo3];

type PhotoDialogProps = {
  onClose: () => void;
};

/** 点头像弹出的大图:每次打开随机抽一张,进场用 spring 弹入 + 图片揭幕,退场淡出后关 dialog */
export function PhotoDialog({ onClose }: PhotoDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [visible, setVisible] = useState(false);
  const [photo] = useState(() => PHOTOS[Math.floor(Math.random() * PHOTOS.length)]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    // 等 dialog 打开后的下一帧再挂载内容,Motion 的进场动画才不会被 display:none 吃掉
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const requestClose = () => setVisible(false);

  return (
    <dialog
      ref={ref}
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
      <AnimatePresence onExitComplete={() => ref.current?.close()}>
        {visible && (
          <motion.div
            key="photo"
            initial={{ opacity: 0, y: 28, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96, transition: { duration: 0.16, ease: "easeIn" } }}
            transition={SPRING}
            className="rack-panel relative p-3 text-center"
          >
            <PanelScrews />
            <motion.div
              className="flex justify-center overflow-hidden rounded-md border border-white/[0.06] bg-black/40"
              initial={{ clipPath: "inset(7% 7% 7% 7% round 6px)" }}
              animate={{ clipPath: "inset(0% 0% 0% 0% round 6px)" }}
              transition={{ ...SPRING, delay: 0.04 }}
            >
              <img
                src={photo}
                alt="谢补柔 DanJuan"
                width={720}
                height={1120}
                decoding="async"
                className="block h-auto max-h-[74vh] w-auto max-w-full"
              />
            </motion.div>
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
    </dialog>
  );
}
