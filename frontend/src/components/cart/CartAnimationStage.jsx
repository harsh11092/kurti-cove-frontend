
"use client";

import { useEffect, useRef, useState } from "react";
import { ClothsBagBack, ClothsBagFront } from "./CartBag";
import ParticleCanvas from "./ParticleCanvas";

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

const easeInOutCubic = (t) =>
  t < 0.5
    ? 4 * t * t * t
    : 1 - Math.pow(-2 * t + 2, 3) / 2;

const easeInQuad = (t) => t * t;

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const springImpulse = (t, freq = 13, damping = 4.6) =>
  t <= 0 ? 0 : Math.exp(-damping * t) * Math.sin(freq * t);

const INITIAL_FRAME = {
  overlayOpacity: 0,
  bagX: 160,
  bagY: 36,
  bagScaleX: 0.92,
  bagScaleY: 0.92,
  bagRotate: 0,
  handleAngle: 0,
  shadowScale: 0.9,
  garmentX: -280,
  garmentY: -35,
  garmentScale: 1,
  garmentRotate: -7,
  garmentOpacity: 0,
  garmentBlur: 0,
  garmentVisible: false,
  insideClip: false,
  copyOpacity: 0,
  copyY: 22,
};

export default function CartAnimationStage({
  mode = "add",
  product,
  speed = 1,
  onSpeedChange,
  onClose,
  onViewBag,
  onUndoRemove,
}) {
  const particleRef = useRef(null);
  const bagStageRef = useRef(null);
  const rafRef = useRef(null);

  // Auto-close timer references
  const closeTimeoutRef = useRef(null);
  const onCloseRef = useRef(onClose);

  onCloseRef.current = onClose;

  const [frame, setFrame] = useState(INITIAL_FRAME);
  const [replayTick, setReplayTick] = useState(0);

  useEffect(() => {
    if (!product) {
      particleRef.current?.clear();
      return;
    }

    particleRef.current?.clear();

    // Auto-close after animation + 1.5 seconds
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }

    closeTimeoutRef.current = setTimeout(() => {
      onCloseRef.current?.();
    }, (2250 / speed) + 1500);

    const fired = {
      addBurst: false,
      removeLaunch: false,
      dissolve: false,
      lastTrailAt: 0,
    };

    const startTime = performance.now();
    const isAdd = mode === "add";

    const colors = product.particleColors || [
      "#221C19",
      "#C8A97E",
      "#E8DDD5",
    ];

    const getBagMouthCoords = () => {
      const rect = bagStageRef.current?.getBoundingClientRect();

      if (!rect) {
        return {
          x: window.innerWidth * 0.62,
          y: window.innerHeight * 0.42,
        };
      }

      return {
        x: rect.left + rect.width * 0.48,
        y: rect.top + rect.height * 0.34,
      };
    };

    const tick = (now) => {
      const elapsedSec = ((now - startTime) / 1000) * speed;

      const isCompact = window.innerWidth < 640;

      const startLeftX = isCompact ? -135 : -310;
      const dropTopY = isCompact ? -168 : -198;

      if (isAdd) {
        const overlayT = easeOutCubic(clamp01(elapsedSec / 0.24));
        const bagEnterT = easeOutCubic(clamp01(elapsedSec / 0.52));

        const arcT = easeInOutCubic(
          clamp01((elapsedSec - 0.14) / 0.62)
        );

        const dropT = easeInQuad(
          clamp01((elapsedSec - 0.74) / 0.3)
        );

        const impactTime = elapsedSec - 0.88;

        const recoil = springImpulse(impactTime, 15.5, 4.9);

        const copyT = easeOutCubic(
          clamp01((elapsedSec - 1.12) / 0.48)
        );

        let gX = 0;
        let gY = 0;
        let gScale = 1;
        let gRot = 0;
        let gOpacity = 1;

        let gVisible = true;
        let insideClip = false;

        if (elapsedSec < 0.74) {
          gX = startLeftX * (1 - arcT);

          gY =
            -36 +
            (dropTopY + 36) * arcT +
            Math.sin(arcT * Math.PI) * -58;

          gScale = 1.06 - 0.28 * arcT;

          gRot =
            -11 * (1 - arcT) +
            Math.sin(arcT * Math.PI) * 7.5;

          gOpacity = clamp01((elapsedSec - 0.05) / 0.18);
        } else {
          gY = dropTopY + (115 - dropTopY) * dropT;

          gScale = 0.78 - 0.22 * dropT;

          gRot = 3 * (1 - dropT);

          insideClip = elapsedSec >= 0.84;

          gOpacity = elapsedSec < 1.06 ? 1 : 0;

          gVisible = elapsedSec < 1.08;
        }

        if (
          elapsedSec > 0.2 &&
          elapsedSec < 0.84 &&
          now - fired.lastTrailAt > 48
        ) {
          fired.lastTrailAt = now;

          const mouth = getBagMouthCoords();

          particleRef.current?.emitTrail(
            mouth.x + gX,
            mouth.y + gY + 12,
            colors,
            2
          );
        }

        if (!fired.addBurst && elapsedSec >= 0.89) {
          fired.addBurst = true;

          const mouth = getBagMouthCoords();

          particleRef.current?.emitAddBurst(
            mouth.x,
            mouth.y,
            colors
          );
        }

        setFrame({
          overlayOpacity: overlayT,

          bagX: (1 - bagEnterT) * 140,

          bagY: (1 - bagEnterT) * 28 + recoil * 18,

          bagScaleX:
            0.94 + 0.06 * bagEnterT + recoil * 0.068,

          bagScaleY:
            0.94 + 0.06 * bagEnterT - recoil * 0.088,

          bagRotate:
            (1 - bagEnterT) * 4 + recoil * 2.4,

          handleAngle:
            (1 - bagEnterT) * -10 +
            springImpulse(impactTime - 0.04, 11.5, 3.6) * 14,

          shadowScale:
            0.92 + 0.08 * bagEnterT + recoil * 0.09,

          garmentX: gX,
          garmentY: gY,
          garmentScale: gScale,
          garmentRotate: gRot,
          garmentOpacity: gOpacity,
          garmentBlur: 0,
          garmentVisible: gVisible,
          insideClip,

          copyOpacity: copyT,
          copyY: (1 - copyT) * 24,
        });
      } else {
        const overlayT = easeOutCubic(
          clamp01(elapsedSec / 0.22)
        );

        const bagEnterT = easeOutCubic(
          clamp01(elapsedSec / 0.42)
        );

        const anticDip = Math.sin(
          clamp01((elapsedSec - 0.2) / 0.22) * Math.PI
        );

        const launchT = easeOutCubic(
          clamp01((elapsedSec - 0.4) / 0.34)
        );

        const exitT = easeInOutCubic(
          clamp01((elapsedSec - 0.68) / 0.54)
        );

        const recoil = springImpulse(
          elapsedSec - 0.42,
          14,
          4.4
        );

        const copyT = easeOutCubic(
          clamp01((elapsedSec - 1.06) / 0.46)
        );

        let gX = 0;
        let gY = 100;
        let gScale = 0.55;
        let gRot = 0;
        let gOpacity = 0;
        let gBlur = 0;

        let gVisible = false;
        let insideClip = true;

        if (elapsedSec >= 0.38 && elapsedSec < 0.72) {
          gVisible = true;

          gOpacity = clamp01(
            (elapsedSec - 0.38) / 0.08
          );

          gY = 105 + (dropTopY - 105) * launchT;

          gScale = 0.56 + 0.28 * launchT;

          gRot = -5 * launchT;

          insideClip = elapsedSec < 0.58;
        } else if (
          elapsedSec >= 0.72 &&
          elapsedSec < 1.26
        ) {
          gVisible = true;
          insideClip = false;

          gX = startLeftX * 0.92 * exitT;

          gY =
            dropTopY +
            120 * exitT +
            Math.sin(exitT * Math.PI) * -46;

          gScale = 0.84 * (1 - 0.72 * easeInQuad(exitT));

          gRot = -5 - 24 * exitT;

          gOpacity = 1 - Math.pow(exitT, 1.8);

          gBlur = exitT * 4.5;
        }

        if (!fired.removeLaunch && elapsedSec >= 0.44) {
          fired.removeLaunch = true;

          const mouth = getBagMouthCoords();

          particleRef.current?.emitRemoveLaunch(
            mouth.x,
            mouth.y,
            colors
          );
        }

        if (
          elapsedSec > 0.5 &&
          elapsedSec < 1.16 &&
          now - fired.lastTrailAt > 36
        ) {
          fired.lastTrailAt = now;

          const mouth = getBagMouthCoords();

          particleRef.current?.emitTrail(
            mouth.x + gX,
            mouth.y + gY,
            colors,
            3
          );
        }

        if (!fired.dissolve && elapsedSec >= 1.16) {
          fired.dissolve = true;

          const mouth = getBagMouthCoords();

          particleRef.current?.emitDissolveBurst(
            mouth.x + startLeftX * 0.88,
            mouth.y + dropTopY + 108,
            colors
          );
        }

        setFrame({
          overlayOpacity: overlayT,

          bagX: (1 - bagEnterT) * 110,

          bagY:
            (1 - bagEnterT) * 20 +
            anticDip * 14 -
            recoil * 14,

          bagScaleX:
            0.95 + 0.05 * bagEnterT +
            anticDip * 0.055 -
            recoil * 0.05,

          bagScaleY:
            0.95 + 0.05 * bagEnterT -
            anticDip * 0.075 +
            recoil * 0.068,

          bagRotate:
            -recoil * 2.1 + anticDip * -1.4,

          handleAngle:
            springImpulse(elapsedSec - 0.44, 11.5, 3.5) * -15,

          shadowScale:
            0.94 + 0.06 * bagEnterT + anticDip * 0.06,

          garmentX: gX,
          garmentY: gY,
          garmentScale: gScale,
          garmentRotate: gRot,
          garmentOpacity: gOpacity,
          garmentBlur: gBlur,
          garmentVisible: gVisible,
          insideClip,

          copyOpacity: copyT,
          copyY: (1 - copyT) * 24,
        });
      }

      if (elapsedSec < 2.25) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }

      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
        closeTimeoutRef.current = null;
      }
    };
  }, [mode, product, speed, replayTick]);

  if (!product) {
    return <ParticleCanvas ref={particleRef} />;
  }

  const isAdd = mode === "add";

  const qty = product.quantity || 1;

  const totalPrice = (
    product.price * qty
  ).toLocaleString("en-IN");

  return (
    <>
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-[60] flex flex-col justify-between overflow-hidden"
        style={{
          opacity: frame.overlayOpacity,
          background:
            "radial-gradient(circle at 68% 52%, #F5EAE4 0%, #EFE2DC 48%, #E6D8D2 100%)",
        }}
      >
        {/* Top Controls */}
        <div className="relative z-20 flex items-center justify-between px-6 sm:px-10 pt-6">
          <button
            type="button"
            onClick={() => setReplayTick((t) => t + 1)}
            className="text-xs font-medium tracking-[0.14em] uppercase text-[#5E524C] hover:text-[#221C19]"
          >
            ↻ Replay
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-10 h-10 rounded-full text-lg text-[#221C19] hover:bg-black/5"
          >
            ×
          </button>
        </div>

        {/* Center Stage */}
        <div className="relative z-10 flex-1 flex flex-col-reverse md:flex-row items-center justify-center gap-6 md:gap-12 lg:gap-24 px-6 sm:px-12 pb-8">

          {/* Editorial Copy */}
          <div
            className="w-full max-w-md text-center md:text-left"
            style={{
              opacity: frame.copyOpacity,
              transform: `translateY(${frame.copyY}px)`,
            }}
          >
            <p className="text-xs tracking-[0.22em] uppercase text-[#7B6960] mb-3">
              {product.name} · Size {product.size || "S"}
              {qty > 1 ? ` · Qty ${qty}` : ""}
            </p>

            <h2 className="font-serif text-[clamp(2.4rem,4.8vw,4rem)] leading-[0.98] font-medium tracking-[0.04em] text-[#221C19] mb-4">
              {isAdd
                ? "ADDED TO YOUR BAG!"
                : "REMOVED FROM YOUR BAG"}
            </h2>

            <p className="text-sm sm:text-base text-[#5E524C] mb-7 tabular-nums">
              {isAdd
                ? `Carefully tucked inside your CLOTHS bag · ₹${totalPrice}`
                : `Returned to the rack from your CLOTHS bag · ₹${totalPrice}`}
            </p>

            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              {isAdd ? (
                <>
                  <button
                    type="button"
                    onClick={onViewBag}
                    className="px-6 py-3 bg-[#221C19] text-[#FAF6F3] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3A302B]"
                  >
                    View Bag →
                  </button>

                  <button
                    type="button"
                    onClick={onClose}
                    className="px-6 py-3 border border-[#221C19]/25 text-[#221C19] text-xs font-medium tracking-[0.14em] uppercase hover:border-[#221C19]"
                  >
                    Keep Browsing
                  </button>
                </>
              ) : (
                <>
                  {onUndoRemove && (
                    <button
                      type="button"
                      onClick={onUndoRemove}
                      className="px-6 py-3 bg-[#221C19] text-[#FAF6F3] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#3A302B]"
                    >
                      Undo Remove
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={onViewBag}
                    className="px-6 py-3 border border-[#221C19]/25 text-[#221C19] text-xs font-medium tracking-[0.14em] uppercase hover:border-[#221C19]"
                  >
                    Back to Bag
                  </button>
                </>
              )}
            </div>
          </div>

          {/* CLOTHS Shopping Bag */}
          <div
            ref={bagStageRef}
            className="relative w-[240px] h-[270px] sm:w-[310px] sm:h-[346px] lg:w-[360px] lg:h-[400px] shrink-0"
            style={{
              transform: `translate3d(${frame.bagX}px, ${frame.bagY}px, 0) scale(${frame.bagScaleX}, ${frame.bagScaleY}) rotate(${frame.bagRotate}deg)`,
              transformOrigin: "50% 92%",
            }}
          >
            {/* Layer 1: Back Wall */}
            <div className="absolute inset-0 z-10">
              <ClothsBagBack
                handleAngle={frame.handleAngle}
                shadowScale={frame.shadowScale}
              />
            </div>

            {/* Layer 2: Garment */}
            <div
              className="absolute inset-0 z-20 pointer-events-none"
              style={
                frame.insideClip
                  ? { clipPath: "inset(-120% 12% 8% 12%)" }
                  : undefined
              }
            >
              {frame.garmentVisible && (
                <div
                  className="absolute left-[14%] top-[2%] w-[70%] aspect-[3/4] flex items-center justify-center"
                  style={{
                    opacity: frame.garmentOpacity,

                    filter:
                      frame.garmentBlur > 0.1
                        ? `blur(${frame.garmentBlur}px)`
                        : undefined,

                    transform: `translate3d(${frame.garmentX}px, ${frame.garmentY}px, 0) scale(${frame.garmentScale}) rotate(${frame.garmentRotate}deg)`,
                  }}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-contain mix-blend-multiply drop-shadow-[0_14px_20px_rgba(34,28,25,0.18)]"
                  />
                </div>
              )}
            </div>

            {/* Layer 3: Front Wall */}
            <div className="absolute inset-0 z-30">
              <ClothsBagFront handleAngle={frame.handleAngle} />
            </div>
          </div>
        </div>

        {/* Speed Selector */}
        {onSpeedChange && (
          <div className="relative z-20 flex items-center justify-center gap-4 pb-6 text-xs text-[#6C615B]">
            <span>Motion speed</span>

            <div className="inline-flex border border-[#D7C8BF] bg-[#FAF6F3]/60">
              {[0.5, 1, 1.4].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    onSpeedChange(val);
                    setReplayTick((t) => t + 1);
                  }}
                  className={`px-3 py-1.5 tabular-nums ${
                    speed === val
                      ? "bg-[#221C19] text-[#FAF6F3]"
                      : "text-[#5E524C] hover:text-[#221C19]"
                  }`}
                >
                  {val}x
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <ParticleCanvas ref={particleRef} />
    </>
  );
}
