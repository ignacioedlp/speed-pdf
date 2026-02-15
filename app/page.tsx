"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Layers,
  Eye,
  Code2,
  Zap,
  ArrowRight,
  FileCode2,
  GripVertical,
  MonitorSmartphone,
} from "lucide-react";

/* ── Shared easing curve ── */
const smoothEase = [0.22, 1, 0.36, 1] as const;

/* ── Animation variants ── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: smoothEase },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.12, duration: 0.5, ease: smoothEase },
  }),
};

/* ── Feature data ── */
const features = [
  {
    icon: Layers,
    title: "Visual Builder",
    description:
      "Drag and drop smart blocks: text, tables, lists, images, QR and more. Nest containers without limits.",
    accent: "from-cyan-400 to-cyan-600",
    glow: "rgba(34, 211, 238, 0.1)",
  },
  {
    icon: Eye,
    title: "Live Preview",
    description:
      "Visualize your PDF in real time with @react-pdf/renderer. Switch between Canvas, Preview and Split view.",
    accent: "from-violet-400 to-violet-600",
    glow: "rgba(167, 139, 250, 0.1)",
  },
  {
    icon: Code2,
    title: "Code Export",
    description:
      "Export Template.tsx and template.json ready for production. Clean code with StyleSheet.create.",
    accent: "from-pink-400 to-pink-600",
    glow: "rgba(244, 114, 182, 0.1)",
  },
];

/* ── Workflow steps ── */
const steps = [
  {
    number: "01",
    title: "Drag blocks",
    description: "Choose from 14 node types and drag them onto the canvas. Nest containers to create complex layouts.",
    icon: GripVertical,
  },
  {
    number: "02",
    title: "Customize live",
    description: "Edit properties and styles from the Inspector. See changes reflected instantly in the Preview.",
    icon: MonitorSmartphone,
  },
  {
    number: "03",
    title: "Export code",
    description: "Download your template as typed TSX and structured JSON. Integrate directly into your Next.js or Node stack.",
    icon: FileCode2,
  },
];

export default function LandingPage() {
  return (
    <main className="noise-bg relative min-h-screen overflow-hidden bg-[#06070a] text-slate-100">
      {/* ── Ambient gradient blobs ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[120px] animate-pulse-glow" />
        <div className="absolute right-0 top-0 h-[400px] w-[400px] rounded-full bg-violet-500/8 blur-[100px] animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
        <div className="absolute bottom-0 left-1/3 h-[350px] w-[350px] rounded-full bg-pink-500/6 blur-[100px] animate-pulse-glow" style={{ animationDelay: "3s" }} />
      </div>

      {/* ── Dot grid ── */}
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />

      {/* ════════════ NAVIGATION ════════════ */}
      <motion.nav
        className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-2.5">
          <span className="font-display text-xl font-bold tracking-tight text-white">
            Speed PDF
          </span>
        </div>

        <Link
          href="/builder"
          className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-all hover:border-cyan-400/30 hover:bg-white/10"
        >
          Open Builder
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </motion.nav>

      {/* ════════════ HERO ════════════ */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 pt-16 md:px-10 md:pt-24">
        <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left — Text content */}
          <div className="space-y-8">
            <motion.div
              className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/5 px-4 py-1.5"
              custom={0}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-medium tracking-wide text-cyan-300">
                React-PDF Visual Builder
              </span>
            </motion.div>

            <motion.h1
              className="font-display text-5xl font-extrabold leading-[1.08] tracking-tight text-white md:text-7xl"
              custom={1}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              Design PDFs.{" "}
              <br />
              <span className="gradient-text">Export code.</span>
            </motion.h1>

            <motion.p
              className="max-w-lg text-lg leading-relaxed text-slate-400"
              custom={2}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              Speed PDF transforms visual blocks into typed React-PDF templates.
              Drag & drop, live preview and production-ready code export.
            </motion.p>

            <motion.div
              className="flex flex-wrap gap-4"
              custom={3}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              <Link
                href="/builder"
                className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-linear-to-r from-cyan-400 to-violet-500 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all hover:shadow-cyan-500/30 hover:brightness-110"
              >
                <Zap className="h-4 w-4" />
                Get started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/builder"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-7 py-3 text-sm font-medium text-slate-300 backdrop-blur-sm transition-all hover:border-white/20 hover:bg-white/8 hover:text-white"
              >
                View interactive demo
              </Link>
            </motion.div>
          </div>

          {/* Right — Floating builder preview mockup */}
          <motion.div
            className="relative hidden lg:block"
            custom={2}
            initial="hidden"
            animate="visible"
            variants={scaleIn}
          >
            {/* Glow behind the card */}
            <div className="absolute -inset-8 rounded-3xl bg-linear-to-br from-cyan-500/10 via-transparent to-violet-500/10 blur-2xl" />

            {/* Main mockup card */}
            <div className="relative rounded-2xl border border-white/8 bg-[#0d0f18]/90 p-1 shadow-2xl backdrop-blur-sm">
              {/* Title bar */}
              <div className="flex items-center gap-2 rounded-t-xl bg-white/3 px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-red-400/60" />
                  <div className="h-2.5 w-2.5 rounded-full bg-yellow-400/60" />
                  <div className="h-2.5 w-2.5 rounded-full bg-green-400/60" />
                </div>
                <div className="ml-3 flex-1 rounded-md bg-white/5 px-3 py-1">
                  <p className="text-[10px] text-slate-500">speed-pdf.app/builder</p>
                </div>
              </div>

              {/* Builder preview */}
              <div className="grid grid-cols-[100px_1fr_120px] gap-2 p-3">
                {/* Mini palette */}
                <div className="space-y-1.5">
                  {["Header", "Text", "Table", "Image", "QR"].map((item) => (
                    <div
                      key={item}
                      className="rounded-md border border-white/6 bg-white/3 px-2 py-1.5 text-[9px] text-slate-500"
                    >
                      {item}
                    </div>
                  ))}
                </div>

                {/* Mini canvas */}
                <div className="rounded-lg border border-white/6 bg-white/2 p-3">
                  <div className="space-y-2">
                    <div className="h-4 w-3/4 rounded bg-linear-to-r from-cyan-400/20 to-cyan-400/5" />
                    <div className="h-2.5 w-full rounded bg-white/5" />
                    <div className="h-2.5 w-5/6 rounded bg-white/5" />
                    <div className="mt-3 grid grid-cols-3 gap-1">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="h-3 rounded bg-white/4" />
                      ))}
                    </div>
                    <div className="mt-2 h-10 w-10 rounded bg-violet-400/10" />
                  </div>
                </div>

                {/* Mini inspector */}
                <div className="space-y-1.5">
                  <div className="h-2 w-full rounded bg-white/8" />
                  <div className="h-5 w-full rounded bg-white/4" />
                  <div className="h-2 w-3/4 rounded bg-white/8" />
                  <div className="h-5 w-full rounded bg-white/4" />
                  <div className="h-2 w-2/3 rounded bg-white/8" />
                  <div className="h-5 w-full rounded bg-cyan-400/10" />
                </div>
              </div>
            </div>

            {/* Floating accent elements */}
            <div className="absolute -right-6 -top-6 h-14 w-14 animate-float rounded-xl border border-cyan-400/20 bg-[#0d0f18] p-3 shadow-lg">
              <Layers className="h-full w-full text-cyan-400" />
            </div>
            <div className="absolute -bottom-4 -left-4 h-12 w-12 animate-float-delayed rounded-xl border border-violet-400/20 bg-[#0d0f18] p-2.5 shadow-lg">
              <Code2 className="h-full w-full text-violet-400" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════ FEATURES ════════════ */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 md:px-10">
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Features
          </p>
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
            Everything you need to create PDFs
          </h2>
        </motion.div>

        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature, index) => (
            <motion.article
              key={feature.title}
              className="group relative overflow-hidden rounded-2xl border border-white/6 bg-[#0d0f18]/80 p-7 backdrop-blur-sm transition-all duration-300 hover:border-white/12"
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={scaleIn}
              whileHover={{ y: -4 }}
            >
              {/* Hover glow */}
              <div
                className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(300px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${feature.glow}, transparent 60%)`,
                }}
              />

              <div
                className={`mb-5 inline-flex rounded-xl bg-linear-to-br ${feature.accent} p-3 shadow-lg`}
              >
                <feature.icon className="h-6 w-6 text-white" />
              </div>

              <h3 className="mb-3 font-display text-xl font-bold text-white">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-400">
                {feature.description}
              </p>
            </motion.article>
          ))}
        </div>
      </section>

      {/* ════════════ HOW IT WORKS ════════════ */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24 md:px-10">
        <motion.div
          className="mb-14 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
            Workflow
          </p>
          <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
            Three steps. Zero friction.
          </h2>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              className="relative"
              custom={index}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={fadeUp}
            >
              {/* Connecting line (not on last item) */}
              {index < steps.length - 1 && (
                <div className="absolute right-0 top-12 hidden h-px w-full translate-x-1/2 bg-linear-to-r from-white/10 to-transparent md:block" />
              )}

              <div className="relative rounded-2xl border border-white/6 bg-[#0d0f18]/60 p-7">
                <div className="mb-5 flex items-center gap-4">
                  <span className="font-display text-4xl font-extrabold text-white/8">
                    {step.number}
                  </span>
                  <div className="rounded-lg border border-white/8 bg-white/3 p-2">
                    <step.icon className="h-5 w-5 text-slate-400" />
                  </div>
                </div>

                <h3 className="mb-2 font-display text-lg font-bold text-white">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-slate-500">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ════════════ BOTTOM CTA ════════════ */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-20 md:px-10">
        <motion.div
          className="relative overflow-hidden rounded-3xl border border-white/8 bg-[#0d0f18]/80 p-12 text-center md:p-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
        >
          {/* CTA background glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/4 top-0 h-[200px] w-[300px] rounded-full bg-cyan-500/10 blur-[80px]" />
            <div className="absolute bottom-0 right-1/4 h-[200px] w-[300px] rounded-full bg-violet-500/10 blur-[80px]" />
          </div>

          <div className="relative z-10">
            <h2 className="mb-4 font-display text-3xl font-bold text-white md:text-5xl">
              Start designing <span className="gradient-text">now</span>
            </h2>
            <p className="mx-auto mb-8 max-w-md text-slate-400">
              Create your first PDF in under a minute. No sign-up, no setup.
            </p>
            <Link
              href="/builder"
              className="group inline-flex items-center gap-2 rounded-full bg-linear-to-r from-cyan-400 to-violet-500 px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition-all hover:shadow-cyan-500/30 hover:brightness-110"
            >
              <Zap className="h-4 w-4" />
              Open Builder
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ════════════ FOOTER ════════════ */}
      <footer className="relative z-10 border-t border-white/5 px-6 py-8 md:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-linear-to-br from-cyan-400 to-violet-500">
              <Zap className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="font-display text-sm font-bold text-white/60">
              Speed PDF
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Built with Next.js · React-PDF · Tailwind
          </p>
        </div>
      </footer>
    </main>
  );
}
