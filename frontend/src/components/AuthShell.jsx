import { STAGES } from "../constants";
import Logo from "./Logo";

const examples = ["Write the API docs", "Design the login page", "Review sign-up flow", "Set up database"];
const offsets = ["mt-0", "mt-6", "mt-12", "mt-18"];

// Left: what the app does. Right: the login or register form.
function AuthShell({ title, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <Logo />
        <div>
          <h2 className="max-w-md text-4xl font-bold leading-tight">
            See every task move from to do to done.
          </h2>
          <div className="mt-10 grid grid-cols-4 gap-3" aria-hidden="true">
            {STAGES.map((s, i) => (
              <div key={s.id} className={offsets[i]}>
                <div className={`h-1.5 rounded-full ${s.color}`} />
                <p className="mt-2 text-xs text-slate-300">{s.label}</p>
                <div className="mt-2 rounded-lg bg-white p-3 text-xs font-medium text-ink">
                  {examples[i]}
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-slate-400">Workspaces, projects, tasks and comments for your team.</p>
      </section>

      <main className="flex flex-col justify-center bg-white px-6 py-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <h1 className="mb-6 text-3xl font-bold">{title}</h1>
          {children}
        </div>
      </main>
    </div>
  );
}

export default AuthShell;
