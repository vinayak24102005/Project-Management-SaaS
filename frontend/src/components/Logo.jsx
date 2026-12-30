function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-bold">
      <span className="flex items-end gap-0.5" aria-hidden="true">
        <span className="h-2 w-1.5 rounded-sm bg-todo" />
        <span className="h-3 w-1.5 rounded-sm bg-progress" />
        <span className="h-4 w-1.5 rounded-sm bg-review" />
        <span className="h-5 w-1.5 rounded-sm bg-done" />
      </span>
      ProjectFlow
    </span>
  );
}

export default Logo;
