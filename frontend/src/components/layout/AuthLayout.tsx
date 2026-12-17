import { Link, Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <Link
          to="/"
          className="flex items-center gap-2 self-center text-xl font-extrabold hover:text-secondary"
        >
          <span className="size-3.5 rounded-[3px] bg-primary" />
          Sectio
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
