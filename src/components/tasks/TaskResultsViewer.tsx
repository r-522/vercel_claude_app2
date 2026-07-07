import type { TaskRunResult } from "@/lib/tasks/types";

interface TaskResultsViewerProps {
  results: TaskRunResult[];
}

export default function TaskResultsViewer({ results }: TaskResultsViewerProps) {
  if (results.length === 0) {
    return <p className="text-sm text-[var(--muted)]">実行結果はまだありません。</p>;
  }

  return (
    <ul className="space-y-2">
      {results.map((result, index) => (
        <li
          key={`${result.taskId}_${result.startedAt}_${index}`}
          className="rounded border border-[var(--border)] p-3 text-sm"
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="font-medium">{result.taskName}</span>
            <span className={result.success ? "text-green-600 dark:text-green-400" : "text-red-500"}>
              {result.success ? "成功" : "失敗"}
            </span>
          </div>
          <p className="text-xs text-[var(--muted)]">
            {result.startedAt} 〜 {result.finishedAt}
          </p>
          {result.error && <p className="mt-1 text-xs text-red-500">{result.error}</p>}
          {result.output && (
            <pre className="mt-2 max-h-40 overflow-auto rounded bg-black/5 p-2 text-xs whitespace-pre-wrap dark:bg-white/10">
              {result.output}
            </pre>
          )}
        </li>
      ))}
    </ul>
  );
}
