import { auth, signOut } from "@/lib/auth";
import { ThemeToggle } from "./theme-toggle";

export async function Header() {
  const session = await auth();

  return (
    <header className="flex h-12 items-center justify-between border-b border-neutral-200 px-4 dark:border-neutral-800">
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
          Orchid
        </span>
        <span className="text-xs text-neutral-400 dark:text-neutral-600">
          / Board
        </span>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        {session?.user?.image && (
          <img
            src={session.user.image}
            alt=""
            className="h-6 w-6 rounded-full"
          />
        )}
        <span className="text-xs text-neutral-500 dark:text-neutral-400">
          {session?.user?.name}
        </span>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button
            type="submit"
            className="rounded px-2 py-1 text-xs text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
