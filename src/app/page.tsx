import Link from "next/link";
import { Activity } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 text-white">
      <main className="flex flex-col items-center gap-8 p-8 text-center animate-fade-in">
        <div className="relative">
          <div className="absolute inset-0 bg-cyan-500 blur-3xl opacity-20 rounded-full" />
          <Activity className="w-24 h-24 text-cyan-400 relative z-10 animate-pulse" />
        </div>

        <h1 className="text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 sm:text-7xl">
          CT Diagnosis
        </h1>

        <p className="max-w-md text-lg text-slate-400">
          CT画像を見て、正しい診断を選択してください。
          あなたの診断能力が試されます。
        </p>

        <Link
          href="/game"
          className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-full bg-cyan-600 px-8 font-medium text-white transition-all duration-300 hover:w-40 hover:bg-cyan-500 hover:shadow-[0_0_20px_rgba(6,182,212,0.5)]"
        >
          <span className="mr-2 text-lg font-bold">START</span>
          <Activity className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </main>

      <footer className="absolute bottom-4 text-xs text-slate-600">
        © 2024 CT Diagnosis Game Project
      </footer>
    </div>
  );
}
