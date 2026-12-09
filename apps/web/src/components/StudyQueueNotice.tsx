"use client";

import { AlertCircle, ArrowRight, Clock3, LoaderCircle, RotateCw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { STUDY_READ_SLOW_MS } from "../lib/study-read-deadline";

export function StudyQueueNotice({
  title,
  status,
  message,
  alternate,
  onRetry,
}: {
  readonly title: string;
  readonly status: "loading" | "checking" | "error";
  readonly message: string;
  readonly alternate: { readonly href: string; readonly label: string };
  readonly onRetry: () => void;
}) {
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setTimeout(() => setSlow(true), STUDY_READ_SLOW_MS);
    return () => window.clearTimeout(timer);
  }, [status, attempt]);
  const error = status === "error";
  const Icon = error ? AlertCircle : slow ? Clock3 : LoaderCircle;
  const canNavigate = status !== "checking";
  return (
    <section className="page-stack">
      <div className="page-heading">
        <h1>{title}</h1>
      </div>
      <div className="study-queue-notice">
        <p className="study-queue-status" data-state={status} role={error ? "alert" : "status"}>
          <Icon
            size={18}
            className={!slow && !error ? "connection-pending" : undefined}
            aria-hidden="true"
          />
          {error || !slow ? message : "Сервер отвечает дольше обычного."}
        </p>
        {canNavigate ? (
          <div className="action-row">
            {slow || error ? (
              <button
                type="button"
                className="secondary-action"
                onClick={() => {
                  setSlow(false);
                  setAttempt((value) => value + 1);
                  onRetry();
                }}
              >
                <RotateCw size={16} aria-hidden="true" />
                Повторить загрузку
              </button>
            ) : null}
            <Link className="secondary-action" href={alternate.href}>
              {alternate.label}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}
