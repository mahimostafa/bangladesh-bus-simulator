interface ErrorFallbackProps {
  title: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorFallback({ title, message, onRetry }: ErrorFallbackProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e1314] p-6 text-[#f4f1ea]">
      <div className="w-full max-w-md border border-white/12 bg-[#141b1c] p-8 rounded-sm">
        <h1 className="bbs-font-display text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm text-[#b4bbb8] leading-relaxed">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-6 min-h-[42px] px-6 bg-[#d97706] hover:bg-[#e38616] text-[#0e1314] text-sm font-semibold rounded-sm transition-colors cursor-pointer"
          >
            Reload Viewport
          </button>
        )}
      </div>
    </div>
  );
}
