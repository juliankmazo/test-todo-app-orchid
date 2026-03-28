import { Header } from "@/components/header";
import { Board } from "@/components/board";

export default function Home() {
  return (
    <div className="flex h-full flex-col">
      <Header />
      <main className="flex-1 overflow-hidden">
        <Board />
      </main>
    </div>
  );
}
