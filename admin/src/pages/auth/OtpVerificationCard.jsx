import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Clipboard, ShieldCheck } from "lucide-react";
import api from "../../api/axios";

const OTP_LENGTH = 6;
const MAX_ATTEMPTS = 3;
const RESEND_SECONDS = 60;
const MERGE_PHASES = ["merge", "success_bend", "success_fold", "success_fill"];

const sanitizeOtp = (value) =>
  String(value || "").replace(/\D/g, "").slice(0, OTP_LENGTH);

const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
};

function CheckMark({ color }) {
  return (
    <svg
      width="60"
      height="60"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 12.5l5 5L20 6.5" />
    </svg>
  );
}

export default function OtpVerificationCard({
  email,
  onContinue,
  onVerified,
}) {
  const [digits, setDigits] = useState("");
  const [phase, setPhase] = useState("idle");
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [resendSeconds, setResendSeconds] = useState(RESEND_SECONDS);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const inputRef = useRef(null);
  const busyRef = useRef(false);
  const timerRef = useRef([]);

  const schedule = useCallback((callback, delay) => {
    const timer = window.setTimeout(() => {
      timerRef.current = timerRef.current.filter((item) => item !== timer);
      callback();
    }, delay);

    timerRef.current.push(timer);
  }, []);

  const clearTimers = useCallback(() => {
    timerRef.current.forEach((timer) => window.clearTimeout(timer));
    timerRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    if (resendSeconds <= 0 || phase === "verified") return;

    const timer = window.setInterval(() => {
      setResendSeconds((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [resendSeconds, phase]);

  const runVerification = useCallback(
    async (value) => {
      const clean = sanitizeOtp(value);

      if (
        clean.length !== OTP_LENGTH ||
        busyRef.current ||
        phase !== "idle"
      ) {
        return;
      }

      busyRef.current = true;
      setDigits(clean);
      setErrorMessage("");
      setPhase("checking");

      try {
        const response = await api.post("/registration/verify-otp", {
          email: email.trim().toLowerCase(),
          otp: clean,
        });

        if (!response.data?.success) {
          throw new Error(
            response.data?.message || "OTP verification failed."
          );
        }

        setPhase("merge");

        schedule(() => setPhase("success_bend"), 650);
        schedule(() => setPhase("success_fold"), 1000);
        schedule(() => setPhase("success_fill"), 1250);

        schedule(() => {
          setPhase("verified");
          busyRef.current = false;
          onVerified?.(clean);
        }, 1650);
      } catch (error) {
        const message =
          error.response?.data?.message ||
          error.message ||
          "Unable to verify OTP. Please try again.";

        setErrorMessage(message);
        setAttemptsLeft((previous) => Math.max(0, previous - 1));
        setPhase("error");

        schedule(() => {
          setDigits("");
          setPhase("idle");
          busyRef.current = false;
          inputRef.current?.focus();
        }, 1300);
      }
    },
    [email, onVerified, phase, schedule]
  );

  const handleInputChange = (event) => {
    if (phase !== "idle") return;

    const clean = sanitizeOtp(event.target.value);
    setDigits(clean);
    setErrorMessage("");

    if (clean.length === OTP_LENGTH) {
      runVerification(clean);
    }
  };

  const handlePaste = (event) => {
    if (phase !== "idle") return;

    event.preventDefault();

    const pasted = sanitizeOtp(event.clipboardData.getData("text"));

    if (!pasted) return;

    setDigits(pasted);

    if (pasted.length === OTP_LENGTH) {
      runVerification(pasted);
    }
  };

  const handlePasteButton = async () => {
    if (phase !== "idle") return;

    try {
      if (!navigator.clipboard?.readText) {
        setErrorMessage(
          "Clipboard access is unavailable. Please enter OTP manually."
        );
        inputRef.current?.focus();
        return;
      }

      const pasted = sanitizeOtp(await navigator.clipboard.readText());

      if (!pasted) {
        setErrorMessage("No OTP found in clipboard.");
        return;
      }

      setDigits(pasted);

      if (pasted.length === OTP_LENGTH) {
        runVerification(pasted);
      } else {
        inputRef.current?.focus();
      }
    } catch {
      setErrorMessage(
        "Clipboard permission denied. Please enter OTP manually."
      );
      inputRef.current?.focus();
    }
  };

  const handleResend = async () => {
    if (resendSeconds > 0 || resending || phase !== "idle") {
      return;
    }

    try {
      setResending(true);
      setErrorMessage("");

      const response = await api.post("/registration/resend-otp", {
        email: email.trim().toLowerCase(),
      });

      if (!response.data?.success) {
        throw new Error(response.data?.message || "Unable to resend OTP.");
      }

      clearTimers();
      setDigits("");
      setAttemptsLeft(MAX_ATTEMPTS);
      setPhase("idle");
      setResendSeconds(RESEND_SECONDS);
      busyRef.current = false;

      setErrorMessage(
        response.data.message || "A new OTP has been sent to your email."
      );

      inputRef.current?.focus();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to resend OTP. Please try again."
      );
    } finally {
      setResending(false);
    }
  };

  const verified = phase === "verified";
  const merging = MERGE_PHASES.includes(phase);
  const showBlackCheck = phase === "success_fold" || phase === "success_fill";
  const checking = phase === "checking";
  const hasError = phase === "error";
  const disabled = phase !== "idle";

  const groupFilled = (start) => digits.length > start;

  const groupClass = (start) => {
    if (hasError) return "bg-red-50 ring-1 ring-red-200";
    if (merging || groupFilled(start)) return "bg-[#0B0B0C] shadow-lg";
    return "bg-[#F1F1F4]";
  };

  return (
    <section className="w-full max-w-[400px] rounded-[32px] bg-white px-7 py-8 shadow-[0_20px_60px_rgba(0,0,0,0.08)] sm:px-9 sm:py-9">
      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B0B0C] text-white">
        <ShieldCheck size={20} />
      </div>

      <div className="mt-6 min-h-[104px] text-center">
        <h2 className="text-2xl font-bold tracking-tight text-[#0B0B0C]">
          {verified ? "Verified" : "Enter verification code"}
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#6B6B73]">
          {verified
            ? "Your email has been successfully verified."
            : "Enter the 6-digit code we sent to"}
        </p>

        {!verified && (
          <p className="mt-1 break-all text-sm font-semibold text-[#0B0B0C]">
            {email}
          </p>
        )}
      </div>

      <div
        className="relative mt-8 flex h-[72px] items-center justify-center"
        onClick={() => !disabled && inputRef.current?.focus()}
      >
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={OTP_LENGTH}
          value={digits}
          onChange={handleInputChange}
          onPaste={handlePaste}
          disabled={disabled}
          aria-label="Enter six digit OTP"
          className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        />

        {verified ? (
          <CheckMark color="#22C55E" />
        ) : showBlackCheck ? (
          <CheckMark color="#0B0B0C" />
        ) : (
          <div className="flex items-center gap-2">
            {[0, 3].map((start, groupIndex) => (
              <React.Fragment key={start}>
                {groupIndex === 1 && (
                  <span
                    className={`text-lg text-[#B4B4BB] transition-opacity duration-300 ${
                      merging ? "opacity-0" : "opacity-100"
                    }`}
                  >
                    –
                  </span>
                )}

                <div
                  className={`flex items-center gap-1 rounded-full px-2 py-2 transition-all duration-300 ${groupClass(
                    start
                  )}`}
                >
                  {[0, 1, 2].map((offset) => {
                    const index = start + offset;
                    const char = digits[index] || "";
                    const active = index === digits.length && !disabled;
                    const filled = groupFilled(start) || merging;

                    return (
                      <div
                        key={index}
                        className="flex h-10 w-10 items-center justify-center"
                      >
                        {active ? (
                          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-sm">
                            <span className="h-4 w-px animate-pulse bg-[#0B0B0C]" />
                          </span>
                        ) : char ? (
                          <span
                            className={`text-lg font-semibold ${
                              hasError ? "text-red-500" : "text-white"
                            }`}
                          >
                            {char}
                          </span>
                        ) : (
                          <span
                            className={`h-1 w-1 rounded-full ${
                              filled ? "bg-white/40" : "bg-[#B4B4BB]"
                            }`}
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </React.Fragment>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex min-h-[24px] items-center justify-center text-center">
        {checking && (
          <p className="animate-pulse text-sm text-[#8A8A93]">Checking...</p>
        )}

        {hasError && (
          <p role="alert" className="text-sm font-medium text-red-500">
            Verification failed. Please try again.
          </p>
        )}

        {errorMessage && phase === "idle" && (
          <p role="alert" className="text-xs font-medium text-red-500">
            {errorMessage}
          </p>
        )}
      </div>

      {!verified && (
        <div className="mt-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handlePasteButton}
              disabled={disabled}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#0B0B0C] transition hover:opacity-70 disabled:opacity-40"
            >
              <Clipboard size={16} />
              Paste code
            </button>

            {resendSeconds > 0 ? (
              <p className="text-sm text-[#8A8A93]">
                Resend in{" "}
                <span className="tabular-nums text-[#0B0B0C]">
                  {formatTimer(resendSeconds)}
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                disabled={resending || disabled}
                className="text-sm font-semibold text-[#0B0B0C] transition hover:underline disabled:opacity-50"
              >
                {resending ? "Sending..." : "Resend code"}
              </button>
            )}
          </div>

          {attemptsLeft < MAX_ATTEMPTS && (
            <p className="mt-3 text-center text-xs text-[#8A8A93]">
              {attemptsLeft} {attemptsLeft === 1 ? "attempt" : "attempts"} left
            </p>
          )}
        </div>
      )}

      {verified && (
        <button
          type="button"
          onClick={onContinue}
          className="mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0B0B0C] text-sm font-semibold text-white transition hover:bg-[#262626] active:scale-[0.99]"
        >
          Continue
          <ArrowRight size={18} />
        </button>
      )}
    </section>
  );
}