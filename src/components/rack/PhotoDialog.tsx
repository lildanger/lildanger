import { useEffect, useRef } from "react";
import portraitImg from "@/assets/portrait.webp";
import { PanelScrews } from "./Screw";

type PhotoDialogProps = {
  onClose: () => void;
};

/** 点头像弹出的大图:原生 <dialog>,Esc / 点遮罩 / 按钮都能关 */
export function PhotoDialog({ onClose }: PhotoDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="rack-dialog photo-dialog"
      aria-label="谢补柔 DanJuan 的大图"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rack-panel relative p-3 text-center">
        <PanelScrews />
        <div className="overflow-hidden rounded-md border border-white/[0.06] bg-black/40">
          <img
            src={portraitImg}
            alt="谢补柔 DanJuan"
            width={450}
            height={553}
            decoding="async"
            className="block h-auto w-full"
          />
        </div>
        <button
          type="button"
          className="btn-metal mt-3 h-10 w-full font-mono text-xs uppercase tracking-[0.25em]"
          onClick={onClose}
        >
          CLOSE · 关闭
        </button>
      </div>
    </dialog>
  );
}
