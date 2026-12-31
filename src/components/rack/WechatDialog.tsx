import { useEffect, useRef } from "react";
import wechatImg from "@/assets/wechat.png";
import { PanelScrews } from "./Screw";

type WechatDialogProps = {
  onClose: () => void;
};

/** 原生 <dialog> 微信二维码弹窗:自带焦点管理与 Esc 关闭 */
export function WechatDialog({ onClose }: WechatDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="rack-dialog"
      aria-labelledby="wechat-title"
      onClose={onClose}
      onClick={(e) => {
        // 点到遮罩(即 dialog 自身)时关闭
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="rack-panel relative p-6 text-center">
        <PanelScrews />
        <p className="silk text-amber">OUTPUT / CONTACT</p>
        <h3 id="wechat-title" className="mt-1 font-heading text-xl font-bold text-white">
          扫码加我微信
        </h3>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-rack-dim">
          Scan QR — WeChat
        </p>

        <div className="crt-glass mx-auto mt-5 aspect-square w-60 p-2 sm:w-64">
          <img
            src={wechatImg}
            alt="DanJuan 的微信二维码"
            width={256}
            height={256}
            decoding="async"
            className="h-full w-full rounded object-contain"
          />
        </div>

        <p className="mt-4 text-xs text-rack-dim">微信扫这个码，加我好友</p>

        <button
          type="button"
          className="btn-metal mt-5 h-10 w-full font-mono text-xs uppercase tracking-[0.25em]"
          onClick={onClose}
        >
          CLOSE · 关闭
        </button>
      </div>
    </dialog>
  );
}
